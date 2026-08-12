import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/$username/articles")({
	component: () => <Outlet />,
});
