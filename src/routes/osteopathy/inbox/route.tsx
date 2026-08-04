import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/osteopathy/inbox")({
	component: () => <Outlet />,
});
