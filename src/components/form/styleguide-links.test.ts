import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const styleguidePath = resolve(repoRoot, "docs/styleguide.md");
const styleguideDir = dirname(styleguidePath);
const doc = readFileSync(styleguidePath, "utf8");

const packageImports = JSON.parse(
	readFileSync(resolve(repoRoot, "package.json"), "utf8"),
).imports as Record<string, string>;

/** Applies the `imports` field of package.json, e.g. `#/*` -> `./src/*`. */
function applyImportsField(specifier: string): string | null {
	for (const [pattern, target] of Object.entries(packageImports)) {
		if (!pattern.endsWith("/*") || !target.endsWith("/*")) continue;
		const prefix = pattern.slice(0, -1);
		if (!specifier.startsWith(prefix)) continue;
		return target.slice(0, -1) + specifier.slice(prefix.length);
	}
	return null;
}

const moduleExtensions = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

/** Resolves a repo-relative module path to an existing file, or null. */
function resolveModuleFile(repoRelative: string): string | null {
	for (const extension of moduleExtensions) {
		const candidate = resolve(repoRoot, repoRelative + extension);
		if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
	}
	return null;
}

type ClaimedImport = {
	specifier: string;
	repoRelative: string;
	symbols: string[];
	typeOnly: boolean;
	section: string;
};

/** Fenced code blocks under an `**Import path**` or `**Where it lives**` heading. */
function parseImportSections(): ClaimedImport[] {
	const claims: ClaimedImport[] = [];
	const sectionPattern =
		/\*\*(Import path|Where it lives)\*\*\s*\n+((?:```[a-z]*\n[\s\S]*?```\s*\n*)+)/g;

	for (const section of doc.matchAll(sectionPattern)) {
		const heading = section[1] as string;
		const importPattern =
			/import\s+(type\s+)?([\s\S]*?)\s+from\s+["']([^"']+)["']/g;

		for (const line of (section[2] as string).matchAll(importPattern)) {
			const typeOnly = Boolean(line[1]);
			const bindings = line[2] as string;
			const specifier = line[3] as string;
			const repoRelative = applyImportsField(specifier);
			if (!repoRelative) continue; // bare packages and illustrative `<slice>/` paths

			const named = bindings.match(/\{([\s\S]*)\}/);
			const symbols = named
				? (named[1] as string)
						.split(",")
						.map((entry) => entry.trim().split(/\s+as\s+/).pop()?.trim() ?? "")
						.filter(Boolean)
				: ["default"]; // `import Form from "..."` claims a default export

			claims.push({ specifier, repoRelative, symbols, typeOnly, section: heading });
		}
	}
	return claims;
}

/** Backtick-quoted repo-relative paths on `**Real caller**` lines. */
function parseRealCallerPaths(): string[] {
	const paths: string[] = [];
	for (const line of doc.matchAll(/\*\*Real caller\*\*[^\n]*/g)) {
		for (const quoted of (line[0] as string).matchAll(/`([^`]+)`/g)) {
			paths.push(quoted[1] as string);
		}
	}
	return paths;
}

/** Backtick-quoted repo-relative paths in the numbered walkthrough steps. */
function parseWalkthroughSteps(): { step: string; paths: string[] }[] {
	const section = doc.slice(doc.indexOf("\n## One workflow end to end"));
	const steps: { step: string; paths: string[] }[] = [];
	const stepPattern = /^\d+\.\s[\s\S]*?(?=^\d+\.\s|$(?![\s\S]))/gm;
	for (const match of section.matchAll(stepPattern)) {
		const body = match[0] as string;
		const paths = [...body.matchAll(/`([^`]+)`/g)]
			.map((quoted) => quoted[1] as string)
			.filter((candidate) => candidate.startsWith("src/"));
		steps.push({ step: body.split("\n")[0] as string, paths });
	}
	return steps;
}

/** Every markdown link target that is not an external URL or a bare anchor. */
function parseRelativeLinks(): string[] {
	const links: string[] = [];
	for (const match of doc.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
		const target = (match[1] as string).split("#")[0] as string;
		if (target === "") continue; // in-page anchor
		if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue; // external URL
		links.push(target);
	}
	return [...new Set(links)];
}

const claimedImports = parseImportSections();
const realCallerPaths = parseRealCallerPaths();
const walkthroughSteps = parseWalkthroughSteps();
const relativeLinks = parseRelativeLinks();

describe("docs/styleguide.md import paths", () => {
	it("finds import claims to check", () => {
		expect(claimedImports.length).toBeGreaterThan(0);
	});

	it.each(claimedImports.map((claim) => [claim.specifier, claim] as const))(
		"%s resolves to an existing file",
		(_specifier, claim) => {
			expect(resolveModuleFile(claim.repoRelative), claim.specifier).not.toBeNull();
		},
	);
});

describe("docs/styleguide.md exported symbols", () => {
	const valueClaims = claimedImports.filter((claim) => !claim.typeOnly);
	const typeClaims = claimedImports.filter((claim) => claim.typeOnly);

	it.each(valueClaims.map((claim) => [claim.specifier, claim] as const))(
		"%s really exports its claimed value symbols",
		async (_specifier, claim) => {
			const file = resolveModuleFile(claim.repoRelative);
			expect(file, claim.specifier).not.toBeNull();
			const module = (await import(
				/* @vite-ignore */ pathToFileURL(file as string).href
			)) as Record<string, unknown>;
			for (const symbol of claim.symbols) {
				expect(Object.keys(module), `${claim.specifier} -> ${symbol}`).toContain(symbol);
			}
		},
		// This dynamically imports and transforms real, sometimes-heavy modules
		// (e.g. `#/components/form`'s own dependency tree) rather than mocking
		// anything. Under vitest's default parallel worker pool, several test
		// files transforming modules at once can push a single import well past
		// the 5000ms default test timeout even though nothing is actually
		// wrong — it's contention, not a hang. A generous fixed timeout avoids
		// flaking under full-suite load without weakening what the test checks.
		20_000,
	);

	it.each(typeClaims.map((claim) => [claim.specifier, claim] as const))(
		"%s really exports its claimed type symbols",
		(_specifier, claim) => {
			const file = resolveModuleFile(claim.repoRelative);
			expect(file, claim.specifier).not.toBeNull();
			const source = readFileSync(file as string, "utf8");
			for (const symbol of claim.symbols) {
				const declared = new RegExp(
					`export\\s+(declare\\s+)?(type|interface)\\s+${symbol}\\b`,
				).test(source);
				const reExported = new RegExp(
					`export\\s+(type\\s+)?\\{[^}]*\\b${symbol}\\b[^}]*\\}`,
				).test(source);
				expect(declared || reExported, `${claim.specifier} -> ${symbol}`).toBe(true);
			}
		},
	);
});

describe("docs/styleguide.md caller and walkthrough paths", () => {
	it("finds real caller paths to check", () => {
		expect(realCallerPaths.length).toBeGreaterThan(0);
	});

	it.each(realCallerPaths)("real caller %s exists", (callerPath) => {
		expect(existsSync(resolve(repoRoot, callerPath)), callerPath).toBe(true);
	});

	it("has five walkthrough steps", () => {
		expect(walkthroughSteps).toHaveLength(5);
	});

	it.each(walkthroughSteps.map((entry, index) => [index + 1, entry] as const))(
		"walkthrough step %i names existing files",
		(_index, entry) => {
			expect(entry.paths.length, entry.step).toBeGreaterThan(0);
			for (const stepPath of entry.paths) {
				expect(existsSync(resolve(repoRoot, stepPath)), stepPath).toBe(true);
			}
		},
	);
});

describe("docs/styleguide.md markdown links", () => {
	it("finds relative links to check", () => {
		expect(relativeLinks.length).toBeGreaterThan(0);
	});

	it.each(relativeLinks)("relative link %s resolves", (link) => {
		expect(existsSync(resolve(styleguideDir, link)), link).toBe(true);
	});
});

describe("src/components/form/PATTERN.md is gone", () => {
	it("does not exist", () => {
		expect(existsSync(resolve(repoRoot, "src/components/form/PATTERN.md"))).toBe(false);
	});

	it("is not linked from any doc outside .plan/", async () => {
		const { execFileSync } = await import("node:child_process");
		const tracked = execFileSync("git", ["ls-files", "*.md"], {
			cwd: repoRoot,
			encoding: "utf8",
		})
			.split("\n")
			.filter(Boolean)
			.filter((file) => !file.startsWith(".plan/"))
			.filter((file) => existsSync(resolve(repoRoot, file)));

		const offenders = tracked.filter((file) =>
			readFileSync(resolve(repoRoot, file), "utf8").includes("PATTERN.md"),
		);
		expect(offenders).toEqual([]);
	});
});
