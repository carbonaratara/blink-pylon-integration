// -----------------------------------------------------------
// Blink tools that let the agent interact with Pylon
// -----------------------------------------------------------

import { tool } from "ai";
import { z } from "zod";
import type { PylonClient } from "./pylon-client";

/**
 * Creates AI SDK tools that the Blink agent can invoke to
 * read/write Pylon data during a conversation.
 */
export function createPylonTools(pylon: PylonClient) {
  return {
    pylon_list_accounts: tool({
      description: "List all customer accounts in Pylon.",
      parameters: z.object({}),
      execute: async () => {
        const accounts = await pylon.listAccounts();
        return { accounts };
      },
    }),

    pylon_get_account: tool({
      description: "Get details of a specific Pylon customer account.",
      parameters: z.object({
        account_id: z.string().describe("The Pylon account ID"),
      }),
      execute: async ({ account_id }) => {
        const account = await pylon.getAccount(account_id);
        return { account };
      },
    }),

    pylon_create_issue: tool({
      description:
        "Create a new issue in Pylon for a customer account. Use this to log onboarding check-ins, proactive outreach, or support threads.",
      parameters: z.object({
        account_id: z.string().describe("The Pylon account ID"),
        title: z.string().describe("Issue title"),
        body: z.string().describe("Issue body (markdown)"),
        tags: z
          .array(z.string())
          .optional()
          .describe("Tags to attach to the issue"),
      }),
      execute: async ({ account_id, title, body, tags }) => {
        const issue = await pylon.createIssue({
          title,
          body,
          account_id,
          tags,
        });
        return { issue };
      },
    }),

    pylon_list_issues: tool({
      description:
        "List issues in Pylon, optionally filtered by account.",
      parameters: z.object({
        account_id: z
          .string()
          .optional()
          .describe("Filter by Pylon account ID"),
      }),
      execute: async ({ account_id }) => {
        const issues = await pylon.listIssues({ account_id });
        return { issues };
      },
    }),

    pylon_send_message: tool({
      description:
        "Send a message on an existing Pylon issue. Use this to reply to customer threads or send proactive follow-ups.",
      parameters: z.object({
        issue_id: z.string().describe("The Pylon issue ID to reply on"),
        body: z.string().describe("Message body (markdown)"),
      }),
      execute: async ({ issue_id, body }) => {
        const message = await pylon.createMessage({ issue_id, body });
        return { message };
      },
    }),

    pylon_list_messages: tool({
      description: "List messages on a Pylon issue.",
      parameters: z.object({
        issue_id: z.string().describe("The Pylon issue ID"),
      }),
      execute: async ({ issue_id }) => {
        const messages = await pylon.listMessages(issue_id);
        return { messages };
      },
    }),
  };
}
