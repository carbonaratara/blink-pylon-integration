// -----------------------------------------------------------
// Drip scheduler — checks which accounts are due for a drip
// and triggers proactive Blink chats via Pylon.
// -----------------------------------------------------------

import type { Agent } from "blink";
import type { UIMessage } from "ai";
import type { PylonClient, PylonAccount } from "./pylon-client";
import { getDripForDay, type DripMessage } from "./drip-content";

export interface SchedulerConfig {
  /** Pylon custom field key that stores the ISO date of contract start */
  contractStartField: string;
  /** How often to check for due drips (ms). Default: 1 hour */
  intervalMs?: number;
  /** Pylon client instance */
  pylon: PylonClient;
  /** Blink agent instance */
  agent: Agent<UIMessage>;
}

/**
 * Starts a polling loop that:
 * 1. Lists all Pylon accounts
 * 2. Computes days-since-contract-start for each
 * 3. If a drip is due today, creates a Pylon issue + triggers a Blink chat
 *
 * In production you'd replace the setInterval with a cron job or
 * Pylon webhook trigger, but this is a self-contained starting point.
 */
export function startScheduler(config: SchedulerConfig): () => void {
  const {
    contractStartField,
    intervalMs = 60 * 60 * 1000, // 1 hour
    pylon,
    agent,
  } = config;

  async function tick() {
    console.log("[scheduler] checking for due drips...");
    try {
      const accounts = await pylon.listAccounts();

      for (const account of accounts) {
        await processAccount(account);
      }
    } catch (err) {
      console.error("[scheduler] error during tick:", err);
    }
  }

  async function processAccount(account: PylonAccount) {
    const startDateStr = account.custom_fields?.[contractStartField];
    if (!startDateStr) {
      return; // no contract start date — skip
    }

    const contractStart = new Date(startDateStr);
    if (isNaN(contractStart.getTime())) {
      console.warn(
        `[scheduler] invalid contract start date for account ${account.id}: ${startDateStr}`
      );
      return;
    }

    const daysSinceStart = Math.floor(
      (Date.now() - contractStart.getTime()) / 86_400_000
    );

    const drip = getDripForDay(daysSinceStart);
    if (!drip) {
      return; // no drip scheduled for today
    }

    // Check if we already sent this drip (idempotency via Blink store)
    const storeKey = `drip:${account.id}:day-${drip.day}`;
    const alreadySent = await agent.store.get(storeKey);
    if (alreadySent) {
      return;
    }

    console.log(
      `[scheduler] sending drip "${drip.label}" to account ${account.name} (${account.id})`
    );

    await sendDrip(account, drip);

    // Mark as sent (TTL: 30 days so we don't re-send)
    await agent.store.set(storeKey, new Date().toISOString(), {
      ttl: 30 * 86_400,
    });
  }

  async function sendDrip(account: PylonAccount, drip: DripMessage) {
    // 1. Create a Pylon issue for this drip
    const issue = await pylon.createIssue({
      title: `[Onboarding] ${drip.label} — ${account.name}`,
      body: drip.body,
      account_id: account.id,
      tags: drip.tags,
    });

    // 2. Create/upsert a Blink chat keyed to this drip + account
    const chat = await agent.chat.upsert([
      "pylon",
      "onboarding",
      account.id,
      `day-${drip.day}`,
    ]);

    // 3. Send the drip content as a message so the agent can
    //    respond to any customer replies in context
    await agent.chat.sendMessages(chat.id, [
      {
        role: "user",
        parts: [
          {
            type: "text",
            text: [
              `[Pylon onboarding drip — ${drip.label}]`,
              `Account: ${account.name} (${account.id})`,
              `Pylon issue: ${issue.id}`,
              ``,
              `The following proactive message was sent to the customer:`,
              ``,
              drip.body,
            ].join("\n"),
          },
        ],
      },
    ]);

    console.log(
      `[scheduler] drip sent — Pylon issue ${issue.id}, Blink chat ${chat.id}`
    );
  }

  // Start the loop
  tick(); // run immediately on startup
  const handle = setInterval(tick, intervalMs);

  // Return a cleanup function
  return () => clearInterval(handle);
}
