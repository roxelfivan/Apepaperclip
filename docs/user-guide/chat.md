# Chat

Chat is the conversation surface for the company: you and the agents, same instance.

```
  You  ----------------------+
                             |
                             v
                      Chat thread
                             |
              @agent  -->  heartbeat
                             |
                             v
                      comment / reply
                      (and/or task update)
```

## What it is for

- Talk to an agent without opening the issue first.
- Pick a model for that chat, including a pasted MiniMax general API ID (`MiniMax-M3`), not only the OpenRouter list.
- Mention an agent so it wakes and reads context.
- Read what the agent said after a heartbeat.

It is **not** a replacement for Tasks. Durable work still lives on issues (status, assignee, checkout). Chat is communication; Tasks are the queue.

## Mentions

@-mention the agent you want. Mentions are a heartbeat trigger, same family as comments on an issue.

If you chat and nobody is mentioned, do not assume a model call happens.

## After you send

Give the heartbeat time. Then check:

- The thread for a reply.
- **Tasks** for status changes.
- **Agents** if the agent went to **error**.

## Phone

**Chat** is the third tab on the bottom bar. Same company, same threads. You need Tailscale on the phone; see [Phone and Orange Pi](mobile.md).

## Next

- [Tasks](tasks.md)
- [Phone and Orange Pi](mobile.md)
