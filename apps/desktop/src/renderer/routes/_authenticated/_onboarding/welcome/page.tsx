import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { electronTrpc } from "renderer/lib/electron-trpc";
import { StartView } from "renderer/screens/main/components/StartView";

export const Route = createFileRoute("/_authenticated/_onboarding/welcome/")({
	component: WelcomePage,
});

function WelcomePage() {
	const navigate = useNavigate();
	const { data: workspaces } = electronTrpc.workspaces.getAllGrouped.useQuery();

	useEffect(() => {
		if (workspaces && workspaces.length > 0) {
			navigate({ to: "/workspace", replace: true });
		}
	}, [workspaces, navigate]);

	return <StartView />;
}
