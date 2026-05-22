// -----------------------------------------------------------
// Blink agent with Pylon integration for proactive onboarding
// -----------------------------------------------------------

import * as blink from "blink";
import { streamText, type UIMessage } from "ai";
import { PylonClient } from "./pylon-client";
import { createPylonTools } from "./pylon-tools";
import { startScheduler } from "./scheduler";
import { drips } from "./drip-content";

// ---- Configuration from environment ----

const PYLON_API_URL = process.env.PYLON_API_URL ?? "https://api.usepylon.com";
const PYLON_API_TOKEN = process.env.PYLON_API_TOKEN;
const CONTRACT_START_FIELD =
  process.env.PYLON_CONTRACT_START_FIELD ?? "contract_start_date";

if (!PYLON_API_TOKEN) {
  throw new Error("PYLON_API_TOKEN is required");
}

// ---- Initialize clients ----

const pylon = new PylonClient({
  apiUrl: PYLON_API_URL,
  apiToken: PYLON_API_TOKEN,
});

const pylonTools = createPylonTools(pylon);

// ---- Build the agent ----

const agent = new blink.Agent<UIMessage>();

// System prompt that gives the agent its onboarding persona
const SYSTEM_PROMPT = `You are a Coder onboarding specialist, powered by Blink and integrated with Pylon.

Your job is to proactively guide new Coder customers through their first 90 days:
- Days 1–30: Initial setup (install, templates, workspaces, SSO, networking, persistence)
- Days 31–60: Hardening (templates-as-code, RBAC, quotas, observability, backups)
- Days 45: Pilot cohort formation (team selection, golden template, onboarding kit)
- Days 60–90: Pilot execution (success metrics, feedback loops, GA readiness)

You have access to Pylon tools to:
- Look up customer accounts and their onboarding status
- Create issues for proactive outreach
- Send messages on existing threads
- Track which drips have been sent

When responding to customers:
- Be specific and actionable — include code snippets, CLI commands, and config examples
- Reference their specific environment when possible
- Ask one focused question at the end to keep the conversation moving
- If they're stuck, offer to diagnose the specific issue rather than linking to generic docs

The drip schedule is:
${drips.map((d) => `- Day ${d.day}: ${d.label}`).join("\n")}
`;

// ---- Handle incoming webhooks from Pylon ----

agent.on("request", async (request) => {
  const url = new URL(request.url);

  // Pylon webhook endpoint
  if (url.pathname.startsWith("/pylon/webhook")) {
    return handlePylonWebhook(request);
  }

  // Health check
  if (url.pathname === "/health") {
    return new Response(JSON.stringify({ status: "ok" }), {
      headers: { "Content-Type": "application/json" },
    });
  }
});

async function handlePylonWebhook(request: Request): Promise<Response> {
  const body = await request.json();

  // Pylon sends webhook events for new messages, issue state changes, etc.
  // We handle new customer messages to route them into Blink chats.
  if (body.event === "message.created" && body.data?.sender_type === "customer") {
    const { issue_id, body: messageBody } = body.data;

    // Upsert a chat keyed to this Pylon issue
    const chat = await agent.chat.upsert(["pylon", "issue", issue_id]);

    // Send the customer's message into the Blink chat
    await agent.chat.sendMessages(chat.id, [
      {
        role: "user",
        parts: [
          {
            type: "text",
            text: `[Customer message on Pylon issue ${issue_id}]\n\n${messageBody}`,
          },
        ],
      },
    ]);

    return new Response(null, { status: 204 });
  }

  // Acknowledge other events without action
  return new Response(null, { status: 204 });
}

// ---- Handle chat events ----

agent.on("chat", async ({ id, messages, abortSignal }) => {
  return streamText({
    model: blink.model(
      process.env.MODEL ?? "anthropic/claude-sonnet-4-20250514"
    ),
    system: SYSTEM_PROMPT,
    messages,
    tools: pylonTools,
    maxSteps: 10, // allow multi-step tool use
    abortSignal,
  });
});

// ---- Start the server and scheduler ----

agent.serve();

const stopScheduler = startScheduler({
  contractStartField: CONTRACT_START_FIELD,
  intervalMs: Number(process.env.SCHEDULER_INTERVAL_MS) || 60 * 60 * 1000,
  pylon,
  agent,
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("[agent] shutting down...");
  stopScheduler();
  process.exit(0);
});

console.log("[agent] Blink + Pylon onboarding agent is running");
console.log(`[agent] Drip schedule: ${drips.length} messages over 90 days`);
console.log(`[agent] Pylon webhook endpoint: POST /pylon/webhook`);
