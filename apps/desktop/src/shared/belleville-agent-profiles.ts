export interface BellevilleAgentProfile {
	workspaceId: string;
	name: string;
	runtime: "claude" | "codex" | "gemini";
	reportsTo: string;
	role: string;
}

/**
 * The local ADE roster is deliberately a small subset of the Command Center
 * organization. These are the agents with an ADE workspace on Main-PC; the
 * full roster and authority model remain in Main-PC/agents.md.
 */
export const BELLEVILLE_AGENT_PROFILES: readonly BellevilleAgentProfile[] = [
	{
		workspaceId: "9d8641bc-289d-4781-b582-7e046a0665b1",
		name: "Forge",
		runtime: "codex",
		reportsTo: "Ryan",
		role: "Chief coordinator for Belleville Systems. Own priorities, assignments, integration, acceptance, and accurate reporting to Ryan.",
	},
	{
		workspaceId: "d8b58406-89fa-4781-80fc-5b5840689fa2",
		name: "Fable",
		runtime: "claude",
		reportsTo: "Ryan",
		role: "Engineering and revenue-capture lead. Deliver bounded implementation and revenue-path improvements; coordinate with Forge as a peer.",
	},
	{
		workspaceId: "e59e0b11-89fa-4cb3-bd86-f59e0b11b59e",
		name: "Aster",
		runtime: "claude",
		reportsTo: "Forge",
		role: "Marketing Director. Lead portfolio positioning, audience strategy, acquisition, distribution, measurement, and approval-ready marketing work.",
	},
	{
		workspaceId: "9b5cf611-89fa-4cb3-bd86-f59e0b11b59e",
		name: "Harbor",
		runtime: "claude",
		reportsTo: "Aster",
		role: "Mid-term partnership specialist. Prepare qualified, approval-ready insurance, relocation, and corporate-housing opportunities without autonomous outreach.",
	},
	{
		workspaceId: "e8f498c8-b7fb-4c12-9c1a-283ef3ef3ea2",
		name: "Antigravity",
		runtime: "gemini",
		reportsTo: "Fable",
		role: "Provisional implementation workspace. Produce bounded, reviewable engineering artifacts only; no autonomous production or external actions.",
	},
];

export function getBellevilleAgentProfile(workspaceId: string) {
	return BELLEVILLE_AGENT_PROFILES.find(
		(profile) => profile.workspaceId === workspaceId,
	);
}
