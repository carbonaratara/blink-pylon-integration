# Blink + Pylon Onboarding Agent

A [Blink](https://blink.coder.com) agent that integrates with [Pylon](https://usepylon.com) to proactively guide new Coder customers through a 90-day onboarding journey.

## Architecture

```
┌─────────────┐     webhook      ┌──────────────────┐     Pylon API     ┌─────────┐
│    Pylon     │ ──────────────→ │   Blink Agent     │ ────────────────→ │  Pylon  │
│  (customer   │                 │                   │                   │  Issues │
│   messages)  │ ←────────────── │  - Chat handler   │ ←──────────────── │  + Msgs │
└─────────────┘   issue/message  │  - Pylon tools    │                   └─────────┘
                                 │  - Drip scheduler │
                                 └──────────────────┘
                                         │
                                    Blink Server
                                   (chat storage,
                                    agent deploy)
```

## Drip Schedule

| Day | Message | Purpose |
|-----|---------|---------|
| 7   | Onboarding Check-in | Confirm install, template, workspace, SSO basics |
| 21  | Common Stumbling Blocks | Persistence, external auth, networking, v1→v2 |
| 30  | Foundation Complete | Setup checklist, preview of hardening phase |
| 31  | Hardening Kickoff | Strategic questions, pilot intro, technical checklist |
| 45  | Pilot Cohort Formation | Team selection, golden template, onboarding kit |
| 60  | Pilot Launch | Success metrics baseline, measurement stack setup |
| 75  | Mid-Pilot Health Check | Metrics review, feedback survey, triage framework |
| 90  | Pilot Results & GA Readiness | Exit criteria scorecard, rollout or remediation plan |

## Data Flow

### Proactive (scheduled drips)
1. Scheduler polls Pylon accounts every hour
2. Checks `contract_start_date` custom field → computes days since start
3. If a drip is due: creates Pylon issue + Blink chat
4. Customer sees the message in Pylon (Slack channel, chat widget, or email)

### Reactive (customer replies)
1. Customer replies on the Pylon issue
2. Pylon fires webhook → `POST /pylon/webhook`
3. Agent upserts a Blink chat keyed to the issue
4. Chat handler responds using the onboarding system prompt + Pylon tools
5. Agent can look up account context, create follow-up issues, or send messages

## Files

```
src/
├── agent.ts          # Main entry point — Blink agent with handlers
├── drip-content.ts   # All 8 drip messages with day triggers
├── pylon-client.ts   # Typed Pylon REST API client
├── pylon-tools.ts    # AI SDK tools for the agent to call Pylon
└── scheduler.ts      # Polling loop that fires drips based on contract dates
```

## Setup

### Prerequisites
- Node.js 22+ or Bun
- A running [Blink server](https://blink.coder.com/docs)
- A Pylon account with API access (Admin role)

### 1. Configure environment

```sh
cp .env.example .env
# Edit .env with your Pylon API token
```

### 2. Set up the Pylon custom field

Add a `contract_start_date` custom field to your Pylon accounts (ISO 8601 format, e.g., `2026-01-15`). The scheduler uses this to compute which drip is due.

### 3. Configure the Pylon webhook

In Pylon → Settings → Webhooks, create a webhook pointing to:
```
https://your-blink-agent-url/pylon/webhook
```

Subscribe to `message.created` events.

### 4. Run the agent

```sh
# With Bun
bun run dev

# Or with Node
npm run dev
```

### 5. Deploy to Blink

```sh
blink deploy
```

## Customization

### Modify drip content
Edit `src/drip-content.ts`. Each drip has:
- `day` — when to fire (days since contract start)
- `label` — human-readable name
- `body` — markdown message sent to the customer
- `tags` — Pylon issue tags

### Add new drip days
Add entries to the `drips` array. The scheduler picks them up automatically.

### Change the schedule interval
Set `SCHEDULER_INTERVAL_MS` in `.env`. Default is 1 hour (3600000ms).

### Extend with Slack
The agent's `on("request")` handler can be extended to also handle Slack webhooks using `@blink-sdk/slack`, enabling the same drip content to flow through Slack channels.

## License

MIT
