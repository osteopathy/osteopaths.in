import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// Run every test in a time zone far from where providers are (UTC+14). The app
// runs on a server in UTC, and a developer's laptop is often in the provider's
// own zone, which hides code that reads a date or time in the wrong zone. Tests
// that need a specific zone name it explicitly.
process.env.TZ = "Pacific/Kiritimati";

export default defineConfig({
	plugins: [tsconfigPaths({ projects: ["./tsconfig.json"] })],
	test: {
		environment: "node",
		include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
	},
});
