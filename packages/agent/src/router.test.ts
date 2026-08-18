import { describe, expect, test } from "bun:test";
import { ADEModelRouter, type ProviderConfig } from "./router";

const mockProviders: ProviderConfig[] = [
	{
		id: "local_qwen32b",
		name: "Qwen 2.5 Coder 32B (Local)",
		kind: "local",
		modelId: "qwen2.5-coder-32b",
		enabled: true,
		capabilities: ["code-editing", "linting", "formatting"],
		dailyBudgetUsd: 0.00,
		estimatedCostPerJobUsd: 0.00,
		maxLatencyMs: 5000,
		circuitState: "CLOSED"
	},
	{
		id: "perplexity_api",
		name: "Perplexity Sonar Search",
		kind: "specialized-api",
		modelId: "sonar-pro",
		enabled: true,
		capabilities: ["web-search", "grounded-research"],
		dailyBudgetUsd: 5.00,
		estimatedCostPerJobUsd: 0.02,
		maxLatencyMs: 10000,
		circuitState: "CLOSED"
	},
	{
		id: "claude_sonnet",
		name: "Claude 3.5 Sonnet",
		kind: "premium-cloud",
		modelId: "claude-3-5-sonnet-20241022",
		enabled: true,
		capabilities: ["complex-architecture", "code-editing", "reasoning"],
		dailyBudgetUsd: 20.00,
		estimatedCostPerJobUsd: 0.15,
		maxLatencyMs: 15000,
		circuitState: "CLOSED"
	}
];

describe("ADEModelRouter", () => {
	test("dispatches Level 0 task to low cost matching provider", () => {
		const router = new ADEModelRouter(mockProviders);
		const result = router.dispatch({
			id: "job_1",
			taskType: "linting",
			sensitivityLevel: 0,
			requiredCapabilities: ["linting"]
		});

		expect(result.action).toBe("dispatch");
		expect(result.provider?.id).toBe("local_qwen32b");
		expect(result.provenance?.sensitivityLevel).toBe(0);
	});

	test("restricts Level 2 task to local providers ONLY", () => {
		const router = new ADEModelRouter(mockProviders);
		const result = router.dispatch({
			id: "job_2",
			taskType: "architecture-review",
			sensitivityLevel: 2,
			requiredCapabilities: ["complex-architecture"]
		});

		// Local Qwen 32B does not have "complex-architecture" cap in mock, cloud does, but cloud is prohibited
		expect(result.action).toBe("hold");
		expect(result.reason).toContain("Level 2 data");
	});

	test("strictly rejects Level 3 Secrets/PII data tasks", () => {
		const router = new ADEModelRouter(mockProviders);
		const result = router.dispatch({
			id: "job_3",
			taskType: "secret-rotation",
			sensitivityLevel: 3
		});

		expect(result.action).toBe("reject");
		expect(result.reason).toContain("Level 3 data sensitivity restricted");
	});

	test("bypasses provider with OPEN circuit breaker", () => {
		const providersWithTripped: ProviderConfig[] = mockProviders.map(p => 
			p.id === "local_qwen32b" ? { ...p, circuitState: "OPEN" as const } : p
		);
		const router = new ADEModelRouter(providersWithTripped);
		const result = router.dispatch({
			id: "job_4",
			taskType: "code-editing",
			sensitivityLevel: 0,
			requiredCapabilities: ["code-editing"]
		});

		expect(result.action).toBe("dispatch");
		expect(result.provider?.id).toBe("claude_sonnet");
	});
});
