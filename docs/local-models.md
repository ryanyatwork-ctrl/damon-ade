# Local models (the `local` runtime)

The model bar's **Local** button spawns a normal Claude Code session pointed at an
inference server on your own machine instead of `api.anthropic.com`. Sessions on
this runtime cost nothing and do not count against your Anthropic usage limits.

ADE bundles no model and no server. It only sets three environment variables on
the session's terminal:

| Variable | Source |
| --- | --- |
| `ANTHROPIC_BASE_URL` | `baseUrl` from the config file |
| `ANTHROPIC_AUTH_TOKEN` | `authToken` from the config file |
| `ANTHROPIC_MODEL` | `model` from the config file |

These are ADE-owned: any values inherited from your shell are stripped before the
terminal is built, so a stray `ANTHROPIC_BASE_URL` in your environment can never
silently redirect a normal Claude session. `ANTHROPIC_API_KEY` is stripped too, so
your real key is never present in a local session.

## 1. Run an Anthropic-compatible endpoint

Claude Code speaks the Anthropic Messages API (`POST /v1/messages`). Ollama and
LM Studio serve the *OpenAI* API, so they need a translating proxy in front. Two
common choices:

- **LiteLLM** — `pip install 'litellm[proxy]'`, then point it at your backend.
  Listens on port 4000 by default, which is what ADE assumes.
- **claude-code-router** — purpose-built for exactly this.

Minimal LiteLLM config against a local Ollama:

```yaml
model_list:
  - model_name: qwen3-coder
    litellm_params:
      model: ollama/qwen3-coder:30b
      api_base: http://localhost:11434
```

```bash
litellm --config litellm.yaml --port 4000
```

## 2. Point ADE at it

Create `~/.ade/local-model.json` (on Windows, `C:\Users\<you>\.ade\local-model.json`):

```json
{
  "baseUrl": "http://localhost:4000",
  "model": "qwen3-coder",
  "authToken": "local"
}
```

Every field is optional and falls back to the values above. A missing or
malformed file is ignored rather than fatal — you get the defaults. The file is
re-read on every session spawn, so edits apply to the next new session without
restarting ADE.

`baseUrl` does not have to be localhost: point it at another box on the LAN or
tailnet to run inference on a machine with a GPU while ADE stays on your desktop.

## 3. Click **Local** in the model bar

Same gating as every other runtime: the `claude` CLI must be installed, since the
local runtime drives it. No API key prompt — there is nothing to authenticate to.

## What to use it for

Local models are meaningfully weaker than Opus/Codex. The realistic split is to
give the local runtime the cheap, high-volume work — commit messages, log
triage, renames, doc formatting, first-pass lint cleanup — and keep the hosted
models for design and hard debugging. That is where the limit savings come from,
not from moving everything local.

Throughput is dominated by hardware. On CPU-only inference a small
mixture-of-experts coder model is usable for background chores but too slow for
interactive work; a discrete GPU is what makes the local runtime feel like a real
session.
