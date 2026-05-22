// -----------------------------------------------------------
// Onboarding drip content for days 1–90
// -----------------------------------------------------------

export interface DripMessage {
  /** Day after contract start when this drip fires */
  day: number;
  /** Human-readable label for logging / Pylon issue title */
  label: string;
  /** The message body sent to the customer */
  body: string;
  /** Tags attached to the Pylon issue */
  tags: string[];
}

export const drips: DripMessage[] = [
  // -----------------------------------------------------------
  // Day 7 — Onboarding Check-in
  // -----------------------------------------------------------
  {
    day: 7,
    label: "Day 7 — Onboarding Check-in",
    tags: ["onboarding", "day-7", "check-in"],
    body: `Hi there! 👋 You're one week into your Coder deployment — great time for a quick check-in.

By now you've likely worked through the initial setup. Here are the milestones we'd love to confirm you've hit:

1. **Server is running** — \`coder server\` is up (or Helm-deployed on Kubernetes) and you can reach the dashboard.
2. **Admin user created** — you completed the first-user setup flow.
3. **First template pushed** — you picked a starter template (Docker, Kubernetes, AWS EC2, etc.) and pushed it with \`coder templates push\`.
4. **First workspace launched** — a workspace is running and you've connected via web terminal, VS Code, JetBrains Gateway, or \`coder ssh\`.

**Common questions at this stage:**

• *"What's the difference between templates and workspaces?"*
  Templates are Terraform-defined infrastructure blueprints. Workspaces are running instances of those templates — one per developer.

• *"How do I configure SSO / OIDC?"*
  Coder supports Okta, Entra ID, Google, and any OIDC-compliant provider. We'd recommend setting this up early so you don't accumulate local accounts.

• *"My workspace can't reach the Coder server — what's wrong?"*
  This is almost always a wildcard access URL or reverse-proxy configuration issue. Let us know your networking setup and we can diagnose.

**What would be most helpful to cover next?** Reply here and I'll dive in.`,
  },

  // -----------------------------------------------------------
  // Day 21 — Common Stumbling Blocks
  // -----------------------------------------------------------
  {
    day: 21,
    label: "Day 21 — Common Stumbling Blocks",
    tags: ["onboarding", "day-21", "drip"],
    body: `Hi again — you're three weeks in. At this point most teams are customizing templates and onboarding their first few developers. Here are the topics that come up most often right now:

---

**1. Persisting data between workspace rebuilds**
Workspaces are ephemeral by default. To keep home directories, repos, and dotfiles across rebuilds, add a persistent volume to your template:
\`\`\`hcl
resource "docker_volume" "home" {
  name = "coder-\${data.coder_workspace.me.id}-home"
}
\`\`\`
Mount it at \`/home/coder\` in your container. This is the #1 source of "I lost my work" complaints if missed.

**2. External auth for Git**
If developers need to \`git clone\` private repos, configure the external auth integration (GitHub, GitLab, or Bitbucket) so tokens are injected automatically. No more personal access tokens scattered across workspaces.

**3. Coder v1 (Classic) vs. v2 (OSS)**
If you're evaluating a migration: v2 is Terraform-native, open-source, and the actively developed product. v1 used a proprietary config model and is end-of-life. We can help with migration planning if needed.

**4. Networking deep-dive**
If you haven't already, confirm:
- Your wildcard access URL resolves correctly (e.g., \`*.coder.example.com\`)
- TLS termination is set up at the proxy/load-balancer level
- DERP relay connectivity for remote developers

---

**Quick question for you:** Are you planning to manage your templates in Git with CI/CD, or are you still iterating manually via the CLI? This decision has a big impact on your day-30+ workflow — happy to help set up the CI pipeline now.`,
  },

  // -----------------------------------------------------------
  // Day 30 — Foundation Wrap-up & Transition
  // -----------------------------------------------------------
  {
    day: 30,
    label: "Day 30 — Foundation Complete",
    tags: ["onboarding", "day-30", "milestone"],
    body: `You've hit the 30-day mark — the foundation phase. Let's make sure the checklist is solid before we move into hardening and scale-out:

**Setup checklist:**
- [ ] Coder server deployed and accessible
- [ ] SSO/OIDC wired up (no local accounts in production)
- [ ] At least one production-quality template in Git
- [ ] Persistent volumes configured for home directories
- [ ] External auth (GitHub/GitLab) configured for private repos
- [ ] Developers can connect via their preferred IDE (VS Code, JetBrains, SSH)

**What's coming next (Days 31–60):**
Over the next 30 days we'll help you harden the platform for a real pilot:

• **Templates as code** — CI pipeline to push templates via \`coder templates push\` with PR reviews
• **RBAC & resource quotas** — per-group quotas, default TTLs, autostop schedules to control spend
• **Observability** — Prometheus metrics, audit logs to your SIEM, Grafana dashboards
• **Backups & DR** — PostgreSQL backup + restore drill with documented RTO/RPO

**Action item:** If anything on the setup checklist above is incomplete or unclear, reply here and we'll prioritize it before moving forward.`,
  },

  // -----------------------------------------------------------
  // Day 31 — Hardening Kickoff & Pilot Planning
  // -----------------------------------------------------------
  {
    day: 31,
    label: "Day 31 — Hardening Phase & Pilot Intro",
    tags: ["hardening", "day-31", "pilot-planning"],
    body: `Welcome to the hardening phase! Over the next 30 days we're going to prepare the platform for a real pilot cohort.

Before we dive into the technical work, a few strategic questions:

**1. Who are your early adopters?**
The most successful pilots we see pick a single team (5–25 people) with a shared codebase — not scattered volunteers. Think of a squad where you can get clean signal on adoption.

**2. What stacks do they use?**
This determines how many "golden templates" we need. Ideally: one per stack (e.g., one backend, one frontend). Each should have pre-installed tools, dotfiles support, and a tested startup script.

**3. What does "success" look like for your org?**
We'll define formal exit criteria later, but start thinking about:
- How fast should a workspace start? (target: <30 seconds)
- How many support tickets per user/week is acceptable? (target: <2)
- What satisfaction score would justify broader rollout? (target: >8/10)

**Technical work for this phase:**
- [ ] Move templates to Git + CI pipeline
- [ ] SSO group mapping → Coder RBAC roles
- [ ] Resource quotas & autostop schedules
- [ ] Prometheus + Grafana observability stack
- [ ] PostgreSQL backup & restore drill

Reply with your answers to the questions above and we'll tailor the next steps to your environment.`,
  },

  // -----------------------------------------------------------
  // Day 45 — Pilot Cohort Formation
  // -----------------------------------------------------------
  {
    day: 45,
    label: "Day 45 — Pilot Cohort Formation",
    tags: ["pilot", "day-45", "cohort"],
    body: `We're at the halfway point of the hardening phase. Time to formalize the pilot cohort.

**Pilot setup checklist:**

1. **Select the team** — Have you identified your pilot squad? Ideal profile:
   - 10–25 developers
   - Shared codebase (not scattered repos)
   - A champion on the team who will collect feedback
   - Willing to commit to 30 days of daily usage

2. **Golden template** — Is your primary template production-ready?
   - Pre-installed language runtimes, tools, and extensions
   - Dotfiles repo support (\`coder dotfiles\`)
   - Startup script that completes in <30 seconds
   - Persistent home volume across rebuilds

3. **Onboarding kit** — We recommend a 1-page "Day 1" doc for pilot users:
   - How to log in (SSO URL)
   - How to create a workspace
   - How to connect via VS Code / JetBrains / \`coder ssh\`
   - Where to file issues (Slack channel or Pylon)

4. **Feedback infrastructure:**
   - Slack channel (e.g., \`#coder-pilot\`) for real-time questions
   - Weekly 30-min office hours with the champion
   - Shared backlog for "papercut" issues

**Key question:** What's your target start date for the pilot? We'll work backward from that to make sure the golden template, onboarding doc, and success metrics are all locked in before day 1.`,
  },

  // -----------------------------------------------------------
  // Day 60 — Pilot Launch & Success Metrics
  // -----------------------------------------------------------
  {
    day: 60,
    label: "Day 60 — Pilot Launch & Baseline Metrics",
    tags: ["pilot", "day-60", "metrics", "launch"],
    body: `The pilot should be launching now (or very soon). Here are the success metrics to track from day 1 of the pilot:

---

**Core metrics to baseline this week:**

| Metric | Target | How to measure |
|--------|--------|----------------|
| Time to first commit | <1 hour from workspace creation | Git log timestamps |
| Workspace start time (p50) | <30 seconds | Coder metrics / Prometheus |
| Workspace start time (p95) | <60 seconds | Coder metrics / Prometheus |
| Daily active users | >80% of pilot cohort | Coder audit logs |
| Workspace rebuilds/user/week | <3 (lower = more stable templates) | Coder metrics |
| Support tickets/user/week | <2 | Pylon / Slack channel |

**Set up the measurement stack:**
1. Prometheus scraping Coder's \`/api/v2/debug/prometheus\` endpoint
2. Grafana dashboard (use \`coder/coder\` example dashboards as a starting point)
3. Weekly digest of the metrics above — we can help automate this

**For the pilot users — hand them:**
- The \`coder\` CLI + a quickstart gist for their team
- Their dotfiles repo path (huge adoption win — personalized environments)
- Their preferred IDE connection method (VS Code Remote, JetBrains Gateway, or SSH config)

---

**Action items:**
1. Share the pilot cohort roster so we can track activation
2. Confirm the golden template is deployed and tested
3. Schedule the first weekly office hours session

How are things looking? Any blockers before the pilot starts?`,
  },

  // -----------------------------------------------------------
  // Day 75 — Mid-Pilot Health Check
  // -----------------------------------------------------------
  {
    day: 75,
    label: "Day 75 — Mid-Pilot Health Check",
    tags: ["pilot", "day-75", "health-check"],
    body: `We're two weeks into the pilot. Time for a health check.

**Please share your current numbers:**
1. How many of the pilot users are active daily?
2. What's the average workspace start time you're seeing?
3. How many support tickets or questions have come in?
4. Any recurring "papercut" complaints?

**Feedback survey (recommended at day 75):**
Send a quick 5-question survey to the pilot cohort:
1. How easy is it to create and start a workspace? (1–10)
2. How does Coder compare to your previous dev environment? (better / same / worse)
3. What's the most frustrating part of the experience?
4. What's the best part?
5. Would you recommend Coder to another team? (1–10, this is your NPS proxy)

**Triage the feedback into:**
- **Template fixes** — missing tools, slow startup, broken persistence
- **Platform fixes** — networking issues, SSO problems, performance
- **Docs gaps** — unclear setup steps, missing troubleshooting guides

We'll use this to prepare the GA exit criteria report at day 90.`,
  },

  // -----------------------------------------------------------
  // Day 90 — Pilot Wrap-up & GA Decision
  // -----------------------------------------------------------
  {
    day: 90,
    label: "Day 90 — Pilot Results & GA Readiness",
    tags: ["pilot", "day-90", "ga-readiness", "milestone"],
    body: `You've reached the end of the 90-day onboarding journey. Let's review.

**Exit criteria for GA — did you hit these?**

| Criteria | Target | Your result |
|----------|--------|-------------|
| Workspace start time (p50) | <30 seconds | _fill in_ |
| Support tickets/user/week | <2 | _fill in_ |
| User satisfaction (survey) | >8/10 | _fill in_ |
| Daily active rate | >80% of cohort | _fill in_ |
| Template stability (rebuilds/user/week) | <3 | _fill in_ |

**If you hit the targets:**
You're ready for broader rollout. The playbook:
1. Replicate the golden template for additional stacks
2. Scale the Coder deployment (add provisioner nodes if needed)
3. Roll out team-by-team with the same onboarding kit
4. Graduate from #coder-pilot to org-wide support channel

**If some targets were missed:**
That's normal — let's identify the gaps:
- Start time too slow? → Optimize template (pre-pull images, reduce startup script)
- Too many support tickets? → Improve docs, add template validation
- Low satisfaction? → Review the survey feedback and prioritize the top 3 papercuts

**Please fill in the "Your result" column above and share it here.** We'll review together and build the GA rollout plan.

Congratulations on completing the pilot — this is a major milestone! 🎉`,
  },
];

/**
 * Returns the drip message for a given day-since-contract-start,
 * or undefined if no drip is scheduled for that day.
 */
export function getDripForDay(day: number): DripMessage | undefined {
  return drips.find((d) => d.day === day);
}

/**
 * Returns all drips that should have fired between two dates
 * (inclusive), useful for catch-up if the scheduler was down.
 */
export function getDripsInRange(
  contractStart: Date,
  from: Date,
  to: Date
): DripMessage[] {
  const startMs = contractStart.getTime();
  const fromDay = Math.floor((from.getTime() - startMs) / 86_400_000);
  const toDay = Math.floor((to.getTime() - startMs) / 86_400_000);
  return drips.filter((d) => d.day >= fromDay && d.day <= toDay);
}
