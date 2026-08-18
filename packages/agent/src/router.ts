/**
 * ADE Provider-Agnostic Model Router
 * Dispatches agent execution by capability, data sensitivity, cost, availability, and latency.
 */

export type DataSensitivityLevel = 0 | 1 | 2 | 3;
export type ProviderKind = 'local' | 'low-cost-cloud' | 'specialized-api' | 'premium-cloud';
export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface ProviderConfig {
	id: string;
	name: string;
	kind: ProviderKind;
	modelId: string;
	enabled: boolean;
	capabilities: string[];
	dailyBudgetUsd: number;
	estimatedCostPerJobUsd: number;
	maxLatencyMs: number;
	circuitState: CircuitState;
	lastFailureTimeMs?: number;
}

export interface DispatchTask {
	id: string;
	taskType: string;
	requiredCapabilities?: string[];
	sensitivityLevel: DataSensitivityLevel;
	maxBudgetUsd?: number;
	maxLatencyMs?: number;
	preferLocal?: boolean;
}

export interface RouterDispatchResult {
	action: 'dispatch' | 'hold' | 'reject';
	provider?: ProviderConfig;
	reason: string;
	provenance?: ProvenanceBlock;
}

export interface ProvenanceBlock {
	jobId: string;
	modelId: string;
	providerId: string;
	providerKind: ProviderKind;
	routerVersion: string;
	sensitivityLevel: DataSensitivityLevel;
	timestamp: string;
	estimatedCostUsd: number;
}

export class ADEModelRouter {
	private providers: Map<string, ProviderConfig> = new Map();
	private dailyUsageUsd: Map<string, number> = new Map();

	constructor(providers: ProviderConfig[] = []) {
		for (const provider of providers) {
			this.registerProvider(provider);
		}
	}

	public registerProvider(provider: ProviderConfig): void {
		this.providers.set(provider.id, provider);
	}

	public updateUsage(providerId: string, costUsd: number): void {
		const current = this.dailyUsageUsd.get(providerId) ?? 0;
		this.dailyUsageUsd.set(providerId, current + costUsd);
	}

	public dispatch(task: DispatchTask): RouterDispatchResult {
		// Rule 1: Level 3 Restricted Data (Secrets/PII) -> Strict rejection from LLM routing
		if (task.sensitivityLevel === 3) {
			return {
				action: 'reject',
				reason: 'Level 3 data sensitivity restricted from all LLM providers. Deterministic execution required.'
			};
		}

		// Rule 2: Determine allowed provider kinds
		// Level 2 (Sensitive Commercial IP) or explicit local preference -> Local models ONLY
		const allowedKinds: ProviderKind[] = (task.sensitivityLevel === 2 || task.preferLocal)
			? ['local']
			: ['local', 'low-cost-cloud', 'specialized-api', 'premium-cloud'];

		// Rule 3: Filter candidates
		const candidates: ProviderConfig[] = Array.from(this.providers.values())
			.filter(p => p.enabled)
			.filter(p => allowedKinds.includes(p.kind))
			.filter(p => p.circuitState !== 'OPEN')
			.filter(p => this.hasCapabilities(p, task.requiredCapabilities))
			.filter(p => {
				const currentUsage = this.dailyUsageUsd.get(p.id) ?? 0;
				return (currentUsage + p.estimatedCostPerJobUsd) <= p.dailyBudgetUsd;
			})
			.filter(p => !task.maxLatencyMs || p.maxLatencyMs <= task.maxLatencyMs)
			.sort((a, b) => a.estimatedCostPerJobUsd - b.estimatedCostPerJobUsd);

		if (candidates.length === 0) {
			return {
				action: 'hold',
				reason: task.sensitivityLevel === 2
					? 'No local model provider available with budget or required capability for Level 2 data.'
					: 'No enabled provider matched capability, latency, and budget requirements.'
			};
		}

		const selected = candidates[0];
		const provenance: ProvenanceBlock = {
			jobId: task.id,
			modelId: selected.modelId,
			providerId: selected.id,
			providerKind: selected.kind,
			routerVersion: '2.1.0',
			sensitivityLevel: task.sensitivityLevel,
			timestamp: new Date().toISOString(),
			estimatedCostUsd: selected.estimatedCostPerJobUsd
		};

		return {
			action: 'dispatch',
			provider: selected,
			reason: `Dispatched to ${selected.name} (${selected.modelId}) via ${selected.kind} route.`,
			provenance
		};
	}

	private hasCapabilities(provider: ProviderConfig, required?: string[]): boolean {
		if (!required || required.length === 0) return true;
		return required.every(cap => provider.capabilities.includes(cap));
	}
}
