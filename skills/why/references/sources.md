# Evidence sources

One investigator per category. Source control always runs. Add another category only when a connected MCP serves it. Read the MCP's own tool schemas for call syntax. A category with no MCP is a gap: one line in Sources consulted, no investigator.

## Source control (always)

Holds commit messages and diffs, PR bodies and review threads, linked issues, code comments, ADRs, CHANGELOGs, and co-changed files.

```bash
git log --follow --oneline -- <file>
git log -S '<exact string>' -- <file>
git log -G '<regex>' -- <file>
git show <sha>
gh pr view <n> --json title,body,comments,reviews,closingIssuesReferences,files
gh issue view <n> --comments
rg -n -C2 '(TODO|FIXME|HACK|NOTE)' <file>
```

Good evidence: a PR body naming the problem, a review thread debating options, a comment stating a constraint, a commit citing a ticket or incident.

Pitfalls: squash merges flatten branch history, so read the PR instead. "Small refactor" can hide a behavior change, so read the diff. A copied pattern points to an earlier origin commit, so trace it. Bot commits from Dependabot or Renovate carry no motive.

## Issue tracker (Linear, Jira, GitHub Issues)

Holds the product or business reason. Fetch ticket ids from the anchor first. Then search by feature name and symbol. Walk to parent issues and project docs. Read labels and milestones.

Pitfalls: scope changed after reopen, boilerplate "why" sections, stale plans, duplicate chains. An issue you cannot open is a gap.

## Long-form docs (Notion, Confluence, Google Docs)

Holds design docs, RFCs and postmortems. Search the feature, the symbol, and error strings. Follow doc links. Check the doc date against the ship date, since a design doc may describe a plan that changed.

## Team chat (Slack, Discord)

Holds deliberation that never reached a doc. Search around the PR dates, in feature and incident channels. Quote with permalinks. A message is one person's view, not a decision.

## Observability and error tracking (Datadog, Sentry, Grafana, Crashlytics)

Holds the runtime signal that motivated defensive code. Look for incidents, monitors, and issues whose first-seen and last-seen window brackets the change, and stack traces through the target. Instrumented does not mean caused. Resolved does not mean fixed. A retention cliff is a gap, not a null.

## Analytics warehouse (BigQuery, Snowflake, Databricks)

Holds the data behind thresholds, flags and experiments. Query read-only. Report the table, the time window and the numbers. Correlation is not causation.
