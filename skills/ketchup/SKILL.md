---
name: ketchup
description: "Catch the user up on what changed in this chat since their last message, in plain words. Lists every call waiting on them with what they need to decide it from the reply alone. Use for /ketchup, 'catch me up on this chat', or 'what needs me'."
disable-model-invocation: true
---

# Ketchup

Catch the user up on what changed in this chat since the last message they wrote. Then lay out every call waiting on them so they can make it from your reply alone. Notifications and subagent results are not their messages. Assume they remember their last message and nothing after it.

Use the voice of `skills/bro/SKILL.md`: plain words, short sentences, no jargon. Say what changed for the user, not how you did it. Leave out hashes, file paths, commands and counts unless the user needs one to act. Call each PR, branch or agent by a name the user would know.

## Gather

Keep this turn read-only. Change no code, start no app or job, post nothing. Collect your own work since that message, the subagent reports, and the current state of each PR, CI run or agent this chat touched. Check each number against the fact it comes from.

An action item is a call or step only the user can take: a product choice, an approval, an irreversible action, access you lack. Include any still waiting, even one raised before their last message. Work you can still do is not an action item. Never invent a call to fill the reply.

## Write

1. Open with one sentence that names what waits on the user, or says nothing does. If nothing happened and nothing waits, say so and stop.
2. Say what happened in under 100 words, one short line per thing the user asked for: what came of it, and whether it is done, still running, failed or not checked. Each line stays true when read alone. Never mark done what still waits on the user. Name any bug found and fixed on the way. Point to the screenshots and recordings the work produced. Never describe a screen you did not capture.
3. Name in one line the work left that you can do yourself.
4. List the action items. For each give the call, your pick, what it changes for users, the evidence behind your pick, and its risk, even when the risk is low. Add the PR or issue link. When items share a call, write the call and your pick once, then one line per item, riskiest first. For a call between options, give every option the work weighed, with what it gets the user and what it costs.

Spend words on the calls, not the story. Give each item about 30 words. The reply grows with the number of items. Never cut or merge items to stay short, and never put a count or a link in place of an item.
