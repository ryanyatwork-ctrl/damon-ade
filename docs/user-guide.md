# ADE User Guide — getting the most out of it (Windows edition)

ADE is an **agentic development environment**: a local-first desktop app where you build a roster of persistent coding agents and work alongside them in real terminals. Every agent is a durable identity — its own name, photo, git repository, runtime CLI, and long-lived memory — not a throwaway chat session. You come back to the same agent tomorrow and it remembers what it learned today.

This guide covers the whole surface: core concepts, the daily workflow, the memory system (the feature that separates ADE from a plain terminal), keyboard-driven use, settings, and power workflows for running many agents in parallel. Windows-specific notes for this build are collected at the end.

---

## 1. The mental model

Four nested ideas explain the entire UI:

| Concept | What it is | Where you see it |
|---|---|---|
| **Team** | A group of agents for one area of work (a name + square photo) | Top level of the left rail |
| **Agent** | A persistent identity: name, circular photo, its own git repo/worktree, a runtime CLI, and memory | Inside a team in the rail |
| **Session** | A real terminal tab running the agent's CLI inside its worktree | Tab strip in the agent's workspace |
| **Memory** | Markdown files the agent reads at session start and writes back as it learns | **Agent Files** panel on the right |

The key inversion vs. a normal terminal: you don't open a shell and *then* start a tool. You open an **agent**, and its session *is* the tool, already running in the right repo with the right memory loaded.

**Runtimes.** ADE orchestrates CLIs you already have installed — it bundles none. Claude Code, OpenAI Codex, and OpenCode are first-class. The model bar can also launch **Kimi K2.7**, **MiniMax M3**, and **GLM 5.2** sessions through one OpenRouter key (they run Claude Code pointed at OpenRouter, so Claude Code powers those too).

Everything is local: your code, your keys, and your agents' memory never leave your machine.

---

## 2. First-run walkthrough

1. **Create a team.** The start screen has one action. Name it after an area of work (`Newsletter`, `Backend`, `Client X`), not a tool. Click the square thumbnail to give it a photo — photos are what make a busy rail readable.
2. **Create an agent.** Hover the team header in the rail → click **+**:
   - **Name** — required. Give it a real name (`Scout`, `Mason`); you'll be addressing it daily.
   - **Role** — optional one-sentence brief ("You refactor and maintain the API service"). This seeds the agent's identity file. Leaving it blank works too — the agent shapes itself as you talk to it.
   - **Runtime** — Claude (default), Codex, or OpenCode.
   - **Repository** — new empty repo, clone a URL, or point at an existing local path.
3. **A session opens itself.** Opening an agent with no sessions auto-spawns one: a live terminal running its CLI in its worktree. Just start typing what you want done.
4. **Give it a face.** Right-click the agent → **Change Photo**.
5. **Watch the right panel.** The **Agent Files** panel starts nearly empty and fills in as the agent learns. That growth is the product working.

---

## 3. Daily driving: sessions, tabs, panes

- **Parallel threads:** open more session tabs on the same agent (`Ctrl+Shift+T`) for independent lines of work in the same worktree. Each tab is a separate CLI conversation.
- **Splits:** split the current pane right (`Ctrl+Shift+D`), down (`Ctrl+Shift+Alt+D`), or automatically along the longer side (`Ctrl+Shift+E`) — e.g. agent on the left, `bun run dev` on the right. Move focus between panes with `Ctrl+Shift+Alt+←/→`.
- **The model bar** sits under the tab strip: a quiet row of model logos (Claude, OpenAI/Codex, Kimi, MiniMax, GLM). Click one to spawn a session **on that model, in this same agent's worktree** — same code, different brain, zero context switch. Classic use: Claude implements, then you click the Codex logo and ask it to review the diff.
- **First open-model click:** Kimi/MiniMax/GLM prompt once for your OpenRouter key ([openrouter.ai/keys](https://openrouter.ai/keys)). It's encrypted with the OS keystore (DPAPI on Windows), injected only into the agent's terminal, and never shown back in the UI.
- **Other tab types:** a **Chat** tab (`Ctrl+Shift+Alt+T`) for conversation-style interaction, and a **Browser** tab (`Ctrl+Shift+Alt+B`) for previewing what the agent built without leaving the app.
- **Terminal niceties:** find in terminal (`Ctrl+Shift+F`), clear (`Ctrl+Shift+K`), scroll to bottom (`Ctrl+Shift+Alt+↓`), reopen a closed tab (`Ctrl+Shift+Alt+R`), rename a tab (`Ctrl+Shift+I`).
- **Sessions survive the app.** Terminals are owned by a background daemon, so an app restart (or update) doesn't kill running agent sessions — you reattach where you left off.

### Git awareness

- **Changes tab** (`Ctrl+Shift+L`): live view of the working-tree diff — review what your agent actually did before you bless it.
- **Open Pull Request** (`Ctrl+Shift+Alt+P`): opens the existing PR for this branch, or creates one on GitHub.
- **Open in App** (`Ctrl+Shift+O`): pops the worktree open in Cursor, VS Code, etc., when you want to hand-edit.
- **Copy path** (`Ctrl+Shift+Alt+C`): worktree path to clipboard.
- **Quick open a file** (`Ctrl+Shift+P`) and **keyword search across the workspace** (`Ctrl+Shift+Alt+F`) — navigate the agent's repo without leaving ADE.

---

## 4. Memory — the feature to actually exploit

Every agent keeps a self-curated memory of plain markdown files (adapted from NousResearch's Hermes agent). The agent reads them at the start of every session and writes back as it learns. They live **outside the git worktree**, so they survive branch churn and are never committed to your code.

```
<agent-home>/
├── worktree/          # the git worktree (CLAUDE.md bridge generated here)
├── memory/
│   ├── AGENT.md       # identity & operating brief — you own this one
│   ├── USER.md        # its profile of YOU: preferences, style, hard rules
│   ├── MEMORY.md      # its own notebook + index into memories/<topic>.md
│   └── memories/      # longer single-topic files
└── skills/            # reusable procedures, one SKILL.md each
```

How to get the most from it:

- **Correct out loud, once.** A stated preference or correction ("always use pnpm", "stop apologizing") is exactly what the write-back protocol tells the agent to save to USER.md. Say it once, and it should stick across sessions. If it didn't stick, say "remember that" — then check USER.md in the Agent Files panel.
- **Let the reflection loop run.** At session end the agent is prompted to review the conversation and update its memory and skills (on Claude Code this is enforced by a native stop hook; on Codex/OpenCode it runs by convention). Don't kill sessions mid-thought if you can avoid it — the reflection is where learning compounds.
- **Audit the files occasionally.** Click any file in the Agent Files panel to open it in a viewer tab. AGENT.md is yours to edit — sharpen the role as it clarifies. If MEMORY.md picked up a wrong "fact", tell the agent to fix it (or fix it yourself).
- **Push procedures into Skills.** When an agent nails a multi-step task you'll want again ("release checklist", "how we write migration files"), tell it: *"save that as a skill."* Skills load only when relevant, so they're free until needed — one-off facts belong in MEMORY.md, repeatable procedures in skills.
- **Memory is per-agent by design.** Two agents on the same repo develop different expertise. Use that: a `Reviewer` agent accumulates review standards, while `Builder` accumulates build lore.
- **Switching runtimes keeps memory.** The canonical files feed every runtime through thin generated bridges (`CLAUDE.md`, `.codex/AGENTS.md`, `opencode.json`) — switch an agent from Claude to Codex and it keeps everything it knows. Never hand-edit the bridge files; they're derived.

Full design doc: [docs/memory.md](memory.md).

---

## 5. Roster design — teams and agents that scale

- **Teams = contexts, agents = roles.** A good starting roster per project: a **Builder** (Claude runtime) that does most implementation, a **Reviewer/Planner** (Codex runtime — reasoning-heavy models plan and review well), and a **Scout** for research/spikes on a throwaway branch.
- **One feature per agent worktree at a time.** Each agent has its own worktree, so agents never trample each other — that's the whole point. Parallelism across agents, focus within one.
- **Name the repo relationship.** Multiple agents can point at the same repository (each gets its own worktree); or give an agent its own repo entirely (a newsletter agent with a content repo).
- **The rail is muscle-memory:** jump straight to agent workspaces 1–9 with `Ctrl+Shift+Alt+1..9`, cycle with `Ctrl+Tab` / `Ctrl+Shift+Tab`. Toggle the rail with `Ctrl+Shift+B`. New agent workspace: `Ctrl+Shift+N` (quick-create: `Ctrl+Shift+Alt+N`).

---

## 6. Presets — one keystroke, whole environments

Settings → **Presets** lets you define saved command sets — e.g. "dev environment" = `bun run dev` + `bun run test --watch` + a log tail. A preset can open as a single pane, one multi-pane tab, or one tab per command, into a new tab or the active one. Fire presets with `Ctrl+1` … `Ctrl+9`.

Use a preset for every project's "get me productive" state; it turns environment setup into a keystroke after every reboot.

---

## 7. Keyboard reference (Windows defaults)

Everything below is rebindable in **Settings → Keyboard** (`Ctrl+,`), with import/export. Pop the in-app cheat sheet anytime with `Ctrl+Shift+/`. App hotkeys always include Ctrl (so they don't collide with terminal input); `Ctrl+C/D/Z/S/Q/\` are reserved for the terminal.

| Action | Keys |
|---|---|
| **Agents / workspaces** | |
| Switch to workspace 1–9 | `Ctrl+Shift+Alt+1..9` |
| Next / previous workspace | `Ctrl+Tab` / `Ctrl+Shift+Tab` |
| New workspace / quick create | `Ctrl+Shift+N` / `Ctrl+Shift+Alt+N` |
| Open project folder | `Ctrl+Shift+Alt+O` |
| **Tabs & panes** | |
| New terminal / new chat / new browser | `Ctrl+Shift+T` / `Ctrl+Shift+Alt+T` / `Ctrl+Shift+Alt+B` |
| Switch to tab 1–9 | `Ctrl+Shift+1..9` |
| Next / previous tab | `Ctrl+Shift+Alt+→` / `Ctrl+Shift+Alt+←` |
| Close pane / close tab / reopen closed tab | `Ctrl+Shift+W` / `Ctrl+Shift+Alt+W` / `Ctrl+Shift+Alt+R` |
| Split right / down / auto | `Ctrl+Shift+D` / `Ctrl+Shift+Alt+D` / `Ctrl+Shift+E` |
| Focus previous / next pane | `Ctrl+Shift+Alt+←` / `Ctrl+Shift+Alt+→` |
| Rename tab | `Ctrl+Shift+I` |
| **Terminal** | |
| Find in terminal | `Ctrl+Shift+F` |
| Clear terminal | `Ctrl+Shift+K` |
| Scroll to bottom | `Ctrl+Shift+Alt+↓` |
| Open preset 1–9 | `Ctrl+1..9` |
| **Navigation & git** | |
| Quick open file | `Ctrl+Shift+P` |
| Keyword search in workspace | `Ctrl+Shift+Alt+F` |
| Toggle Changes (diff) tab | `Ctrl+Shift+L` |
| Open pull request | `Ctrl+Shift+Alt+P` |
| Open in external app (VS Code, Cursor…) | `Ctrl+Shift+O` |
| Copy workspace path | `Ctrl+Shift+Alt+C` |
| Navigate back / forward | `Ctrl+Shift+[` / `Ctrl+Shift+]` |
| **App** | |
| Settings | `Ctrl+,` |
| Keyboard shortcut cheat sheet | `Ctrl+Shift+/` |
| Close window | `Ctrl+Shift+Alt+Q` |

---

## 8. Settings tour

`Ctrl+,` opens Settings:

- **Appearance** — theme and visual options.
- **Behavior** — app behavior defaults.
- **Terminal** — shell and terminal options (on Windows the default shell comes from `COMSPEC`; point it at PowerShell or Git Bash if you prefer).
- **Keyboard** — every hotkey above, rebindable per platform, with export/import to a JSON file.
- **Presets** — the saved command sets from §6.
- **Ringtones** — notification sounds for when an agent finishes or needs input. Pick one you can hear; the whole point of parallel agents is *not* watching them.
- **API Keys** — the OpenRouter key (stored encrypted via the OS keystore).
- **Integrations / Account / Permissions** — third-party hookups and app permissions.
- **Per-project settings** — general and cloud/secrets settings per project.

---

## 9. Running many agents in parallel (the power workflow)

Distilled from the repo's [parallel-agent cookbook](cookbook/README.md) plus how ADE is shaped:

1. **Plan with a reasoning model, build with a coding model.** Start the task in a Codex session (planning/review strength); have it write the plan to a markdown file in the worktree. Then open a Claude session in the same agent (model bar — same worktree!) to implement the plan.
2. **One feature per agent.** More than 2–3 concurrent changes in one working copy is untenable — ADE's per-agent worktrees exist precisely so each feature lives on its own branch. Spin agents up rather than piling features into one.
3. **Review with a different model than the one that wrote the code.** Model-bar switch, then: "review the current diff for bugs." Feed the findings you agree with back to the implementing session.
4. **Let CI and types do the arguing.** Linters, unit tests, and type-safety give agents immediate, impartial feedback — invest in them and every agent gets better.
5. **Merge main into the PR, not the PR into main**, when conflicts appear — and treat conflict resolution as its own planned task for the agent.
6. **Ringtones on, eyes elsewhere.** Kick off 3–4 agents, let notification sounds call you back. The tab/workspace hotkeys (§7) make triage instant.
7. **Aim work at the right agent.** Over weeks, each agent's MEMORY.md and skills make it *actually better* at its beat than a fresh session would be. Route work accordingly — that's the compounding payoff no stateless chat gives you.

---

## 10. Windows notes (this build)

This is a from-source Windows port of an upstream that ships macOS binaries. State of the world:

- **Launch:** from Git Bash — `cd /d/projets/ade/apps/desktop && bunx electron .` (ensure `~/.bun/bin` is on PATH). Rebuild after pulling changes: `bun install` at the repo root, then `bun run compile:app` in `apps/desktop`.
- **Data lives in `C:\Users\<you>\.ade\`** — the local SQLite DB, app state, agent homes, and `daemon.log` (first place to look if terminals misbehave).
- **Terminal daemon** uses a named pipe (`\\.\pipe\.ade-<user>-terminal-host`) instead of a Unix socket — a Windows fix in this fork. Sessions still survive app restarts.
- **PTY layer is solid:** node-pty ships Windows ConPTY binaries, and the default shell falls back to `COMSPEC` (cmd.exe) — change it in Settings → Terminal.
- **Keep Git Bash installed.** The repo's install hooks and the agent hook wrappers ADE writes to `~/.ade` are bash scripts; Git for Windows provides the `bash` they need.
- **Untested corners:** end-to-end agent hook wrappers on Windows (they wrote successfully; deep session flows may surface issues), and NSIS installer packaging (`bun run package`). The OpenRouter key encryption uses Electron `safeStorage`, which maps to Windows DPAPI.
- **Symlinked config dirs** (`.cursor/`, `.codex/` in the repo) check out as plain files without Windows Developer Mode; they're non-essential.

## 11. Troubleshooting

- **Agent session won't start / terminal dead:** check `C:\Users\<you>\.ade\daemon.log`. A stale daemon can be killed (`taskkill /IM electron.exe /F` kills the app too — relaunch after).
- **`bun install` fails on a script:** run from Git Bash, not PowerShell. Worst case: `bun install --ignore-scripts`, then `bun run install:deps` in `apps/desktop`.
- **Open-model session asks for the key again:** the key is stored per-machine via DPAPI; a Windows user-profile change invalidates it — re-enter it.
- **An agent "forgot" something:** open its USER.md / MEMORY.md in the Agent Files panel and check whether it was ever written; if not, state the fact again explicitly and ask it to remember.
- **Runtime CLI not found:** ADE runs the CLIs on your PATH (`claude`, `codex`, `opencode`). Verify the command works in a plain terminal first.

---

*ADE is a modified derivative of Superset (Elastic License 2.0). Memory architecture adapted from NousResearch/hermes-agent (MIT). See [LICENSE.md](../LICENSE.md).*
