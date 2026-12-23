# AI chats

The whole project was built in one long **Claude Code** session in VS Code: research, specification, tests, code, design, deployment, and testing of the live page.

**[conversation.md](conversation.md)** is that session in readable form. It was made by a script from Claude Code's log, and nothing in it was edited by hand. It ends when the chats were exported, after the live page was tested.

## What it shows

- Every message the user typed, and every reply Claude wrote.
- Claude's multiple-choice questions, with the answers the user picked.
- Claude Code's notices, such as the one where a reply was stopped (message 13).
- The context that Claude Code attached to a message, in a collapsed section under it.
- Tool calls, counted but not shown, for example "8 tool calls: Write 4, Edit 2, Bash 2". A tool call is a shell command, a file edit, a web page read or a browser action.

## Why the raw log isn't here

Claude Code also keeps a raw log of the session, a large `.jsonl` file. Besides the conversation, it stores Claude's internal reasoning. When Claude was asked to publish that log, a safeguard stopped the reply, citing Anthropic's terms on duplicating model outputs. So only the readable copy is published, and it leaves the reasoning out.

The same goes for four short helper agents that Claude started to read web pages during research. Their logs aren't here either.

## Two things look odd but are expected

- **The conversation was summarised.** It grew too long for Claude's working memory, so Claude Code summarised the earlier part and carried on. The summary is the message that begins "This session is being continued from a previous conversation". The messages before it are still shown in full.
- **Some user messages contain text the user did not type.** Claude Code and its Chrome extension attach context to messages, such as browser instructions or the name of the file open in the editor. That text is in the collapsed sections.

See [../NOTES.md](../NOTES.md) for the places the AI got something wrong, and how each was caught.
