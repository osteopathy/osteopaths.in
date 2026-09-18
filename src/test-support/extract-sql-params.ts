import { Param } from "drizzle-orm";

/**
 * Walks a drizzle `SQL`/condition tree (as built by `eq`/`inArray`/`and`,
 * etc.) and pulls out every bound parameter value, in left-to-right order.
 * Lets a test assert a query's `.where(...)` call was built with the
 * expected filter values (e.g. a Service-status visibility check) without
 * standing up a real database.
 */
export function extractSqlParamValues(node: unknown): unknown[] {
	const values: unknown[] = [];
	walk(node, values);
	return values;
}

function walk(node: unknown, values: unknown[]): void {
	if (node == null) return;
	if (node instanceof Param) {
		values.push(node.value);
		return;
	}
	if (Array.isArray(node)) {
		for (const child of node) walk(child, values);
		return;
	}
	if (typeof node === "object" && "queryChunks" in node) {
		for (const child of (node as { queryChunks: unknown[] }).queryChunks) {
			walk(child, values);
		}
	}
}
