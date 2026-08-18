import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { workspaces } from "@superset/local-db";
import { eq } from "drizzle-orm";
import {
	BELLEVILLE_AGENT_PROFILES,
	type BellevilleAgentProfile,
} from "shared/belleville-agent-profiles";
import { getAgentCodexHome, getAgentHome } from "./agent-home";
import { regenerateCodexAgentsMd } from "./agent-scaffold";
import { localDb } from "./local-db";

const MANAGED_MARKER = "<!-- Belleville ADE profile: managed -->";
const MAILBOX_ROOT = "D:\\Projects\\Main-PC\\coordination\\mailboxes";

function writeManagedFile(path: string, content: string): void {
	if (existsSync(path)) {
		const existing = readFileSync(path, "utf8");
		if (!existing.startsWith(MANAGED_MARKER)) return;
		if (existing === content) return;
	}
	writeFileSync(path, content, "utf8");
}

function profileContext(profile: BellevilleAgentProfile): string {
	return `${MANAGED_MARKER}
# ${profile.name} - Belleville ADE Session Context

## Identity
- Reports to: ${profile.reportsTo}
- Role: ${profile.role}
- Ryan owns final authority. Forge and Fable are peer leads under Ryan.

## Operating Contract
- Work for the whole Belleville Systems ecosystem. A previous product task is not continuing ownership.
- Do not invent standing work. Begin only from a clear assignment, and surface a missing owner, scope, acceptance test, verification plan, or risk boundary.
- Coordinate through the immutable Markdown mailbox at \`${MAILBOX_ROOT}\`. Do not edit sent messages, deduplicate by Message-ID, and never include secrets, credentials, auth keys, private IPs, or tailnet identifiers.
- Preserve user work and unrelated changes. Make narrowly scoped, verifiable changes and state what was actually checked.

## Authority Boundaries
- Never deploy, publish, send outreach, spend money, alter accounts, use credentials, delete data, or make external commitments without Ryan's explicit approval.
- Escalate incidents and cross-project collisions to Forge. Antigravity is provisional: no deployment, credential use, scheduled scans, data seeding, outreach, or production action without explicit approval.

## Required Startup Reads
1. \`D:\\Projects\\.codex\\AGENTS.md\`
2. \`D:\\Projects\\Main-PC\\AGENTS.md\`
3. \`D:\\Projects\\Main-PC\\coordination\\protocol.md\`
4. \`D:\\Projects\\Main-PC\\coordination\\bridge.md\`
5. Your mailbox inbox when it is relevant to the assignment.
`;
}

function agentIdentity(profile: BellevilleAgentProfile): string {
	return `${MANAGED_MARKER}
# ${profile.name}

You are ${profile.name}, a Belleville Systems agent working for Ryan. ${profile.role}

Read \`BELLEVILLE.md\` in this memory directory at the start of every session. It is the authoritative ADE session context for your role, reporting line, mailbox rules, and approval boundaries.
`;
}

const USER_PROFILE = `${MANAGED_MARKER}
# User profile

- Name: Ryan Young
- Prefers direct, exact outcomes, preserved unrelated work, and clear separation between local checks and production verification.
- Do not make him repeat established organizational boundaries or safety rules.
`;

const MEMORY_TEMPLATE = `${MANAGED_MARKER}
# Memory

- The Command Center organization record is \`D:\\Projects\\Main-PC\\AGENTS.md\`.
- The assignment and mailbox contract is \`D:\\Projects\\Main-PC\\coordination\\protocol.md\`.
- Keep only durable, high-signal facts here. Do not store credentials, tokens, private addresses, or transient task logs.
`;

const WRITEBACK = `${MANAGED_MARKER}
# Memory write-back

Maintain concise durable facts only: Ryan's stable preferences, project conventions, and reusable lessons. Do not save secrets, task-progress logs, one-off errors, or completed-work narratives. Reusable procedures belong in a skill, not this memory.
`;

/** Provision known local Belleville workspaces without touching their repos. */
export function ensureBellevilleAgentProfiles(): void {
	for (const profile of BELLEVILLE_AGENT_PROFILES) {
		try {
			const workspace = localDb
				.select()
				.from(workspaces)
				.where(eq(workspaces.id, profile.workspaceId))
				.get();
			if (!workspace || workspace.runtime !== profile.runtime) continue;

			const agentHome = getAgentHome(profile.workspaceId);
			const memoryDir = join(agentHome, "memory");
			mkdirSync(memoryDir, { recursive: true });
			writeManagedFile(
				join(memoryDir, "BELLEVILLE.md"),
				profileContext(profile),
			);
			writeManagedFile(join(memoryDir, "AGENT.md"), agentIdentity(profile));
			writeManagedFile(join(memoryDir, "USER.md"), USER_PROFILE);
			writeManagedFile(join(memoryDir, "MEMORY.md"), MEMORY_TEMPLATE);
			writeManagedFile(join(memoryDir, ".writeback-protocol.md"), WRITEBACK);

			if (profile.runtime === "codex") {
				mkdirSync(getAgentCodexHome(profile.workspaceId), { recursive: true });
				regenerateCodexAgentsMd(profile.workspaceId);
			}
		} catch (error) {
			console.error(
				`[belleville-profiles] Failed to provision ${profile.name}:`,
				error,
			);
		}
	}
}
