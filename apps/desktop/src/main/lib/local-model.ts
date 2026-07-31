import fs from "node:fs";
import { join } from "node:path";
import { getSupersetHomeDir } from "./app-environment";

/**
 * Configuration for the `local` agent runtime.
 *
 * The local runtime is plain Claude Code pointed at an Anthropic-compatible
 * endpoint running on this machine (or on the LAN) instead of api.anthropic.com.
 * Nothing about the model is bundled — ADE only supplies the three environment
 * variables the CLI needs and lets the user's own inference server do the work.
 *
 * The endpoint MUST speak the Anthropic Messages API (`POST /v1/messages`).
 * Raw Ollama and LM Studio speak the OpenAI API, so they need a translating
 * proxy in front — LiteLLM (`litellm --config …`, default port 4000) and
 * claude-code-router are the two common choices. The defaults below assume
 * LiteLLM on its default port.
 *
 * Config lives at <APP_DATA>/local-model.json (i.e. ~/.ade/local-model.json):
 *
 *   { "baseUrl": "http://localhost:4000", "model": "qwen3-coder", "authToken": "local" }
 *
 * Every field is optional; missing fields fall back to LOCAL_MODEL_DEFAULTS.
 * The file is read on each terminal spawn, so edits take effect on the next new
 * session — no app restart.
 */

export interface LocalModelConfig {
	/** Base URL of the local Anthropic-compatible endpoint. */
	baseUrl: string;
	/** Model id as the local endpoint names it. */
	model: string;
	/**
	 * Bearer token the endpoint expects. Local proxies usually ignore it but the
	 * CLI refuses to start without one, hence a non-empty placeholder default.
	 */
	authToken: string;
}

export const LOCAL_MODEL_DEFAULTS: LocalModelConfig = {
	baseUrl: "http://localhost:4000",
	model: "qwen3-coder",
	authToken: "local",
};

/** Absolute path of the local-model config file. */
export function getLocalModelConfigPath(): string {
	return join(getSupersetHomeDir(), "local-model.json");
}

function readString(
	raw: Record<string, unknown>,
	key: keyof LocalModelConfig,
): string | null {
	const value = raw[key];
	if (typeof value !== "string") return null;
	const trimmed = value.trim();
	return trimmed || null;
}

/**
 * Resolved local-model settings: the config file merged over the defaults.
 * Never throws — a missing or malformed file just yields the defaults, so a
 * typo in JSON can't block terminal creation.
 */
export function getLocalModelConfig(): LocalModelConfig {
	try {
		const raw = JSON.parse(
			fs.readFileSync(getLocalModelConfigPath(), "utf8"),
		) as Record<string, unknown>;

		return {
			baseUrl: readString(raw, "baseUrl") ?? LOCAL_MODEL_DEFAULTS.baseUrl,
			model: readString(raw, "model") ?? LOCAL_MODEL_DEFAULTS.model,
			authToken: readString(raw, "authToken") ?? LOCAL_MODEL_DEFAULTS.authToken,
		};
	} catch {
		return { ...LOCAL_MODEL_DEFAULTS };
	}
}
