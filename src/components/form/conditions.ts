export type ComparisonOperator =
  | 'eq'
  | 'ne'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'isEmpty'
  | 'isNotEmpty';

// for future
export type LogicalOp = "and" | "or";

interface NestedQuery extends Array<Condition | NestedQuery | LogicalOp> {
  0: Condition | NestedQuery;
  1: LogicalOp;
  2: Condition | NestedQuery;
}
export type QueryExpression = Condition | NestedQuery;

export type Condition = [string, ComparisonOperator, any];

function tokenizePath(path: string) {
  return path
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean);
}

function getObjectValue(path: string, data: Record<string, unknown>) {
  if (!path) return undefined;

  if (Object.prototype.hasOwnProperty.call(data, path)) {
    return data[path];
  }

  const segments = tokenizePath(path);

  return segments.reduce<unknown>((current, segment) => {
    if (!current || typeof current !== "object") return undefined;
    return (current as Record<string, unknown>)[segment];
  }, data);
}

/**
 * Evaluates a QueryExpression against current form data.
 */
export function evaluateCondition(
  condition: QueryExpression,
  formData: FormData | Record<string, any>
): boolean {
  // Helper to get value from either FormData or a plain object
  const getValue = (path: string) => {
		if (formData instanceof FormData) return formData.get(path);
    return getObjectValue(path, formData);
	};

  // 1. Handle Simple Condition: [field, op, value]
  if (Array.isArray(condition) && typeof condition[0] === 'string' && condition.length === 3) {
    const [field, op, expected] = condition as Condition;
		const actual = getValue(field);
    // Date-aware comparison: convert both sides to timestamps
    const isDate = actual instanceof Date || expected instanceof Date ||
      (typeof expected === 'string' && !isNaN(Date.parse(expected)) && actual instanceof Date);

    if (isDate) {
      const actualTime = actual instanceof Date ? actual.getTime() : new Date(actual).getTime();
      const expectedTime = expected instanceof Date ? expected.getTime() : new Date(expected).getTime();

      if (!isNaN(actualTime) && !isNaN(expectedTime)) {
        // Compare dates at day granularity
        const actualDay = new Date(actualTime).setHours(0, 0, 0, 0);
        const expectedDay = new Date(expectedTime).setHours(0, 0, 0, 0);

        switch (op) {
          case 'eq': return actualDay === expectedDay;
          case 'ne': return actualDay !== expectedDay;
          case 'gt': return actualDay > expectedDay;
          case 'gte': return actualDay >= expectedDay;
          case 'lt': return actualDay < expectedDay;
          case 'lte': return actualDay <= expectedDay;
          case 'isEmpty': return !actual;
          case 'isNotEmpty': return !!actual;
          default: return false;
        }
      }
    }

    switch (op) {
      case 'eq': return actual == expected;
      case 'ne': return actual != expected;
      case 'gt': return Number(actual) > Number(expected);
      case 'gte': return Number(actual) >= Number(expected);
      case 'lt': return Number(actual) < Number(expected);
      case 'lte': return Number(actual) <= Number(expected);
      case 'contains': return String(actual).includes(String(expected));
      case 'startsWith': return String(actual).startsWith(String(expected));
      case 'endsWith': return String(actual).endsWith(String(expected));
      case 'isEmpty': return !actual || actual === "";
      case 'isNotEmpty': return !!actual && actual !== "";
      default: return false;
    }
  }

  // 2. Handle Nested Query: [Left, Op, Right]
  if (Array.isArray(condition) && condition.length === 3) {
    const [left, operator, right] = condition as [any, LogicalOp, any];
    const leftResult = evaluateCondition(left, formData);

    if (operator === "and") {
      // Short-circuit: if left is false, 'and' is false
      return leftResult && evaluateCondition(right, formData);
    }
    if (operator === "or") {
      // Short-circuit: if left is true, 'or' is true
      return leftResult || evaluateCondition(right, formData);
    }
  }

  return true;
}

export function getAvailableOperators(fieldType: string): ComparisonOperator[] {
  switch (fieldType) {
    case 'text':
    case 'textarea':
      return ['eq', 'ne', 'contains', 'startsWith', 'endsWith', 'isEmpty', 'isNotEmpty'];

    case 'number':
    case 'slider':
      return ['eq', 'ne', 'gt', 'gte', 'lt', 'lte'];

    case 'date':
    case 'calendar-date':
      return ['eq', 'ne', 'gt', 'gte', 'lt', 'lte'];

    case 'checkbox':
    case 'switch':
      return ['eq', 'ne'];

    case 'select':
    case 'native-select':
    case 'radio-group':
      return ['eq', 'ne', 'isEmpty', 'isNotEmpty'];

    case 'checkbox-group':
    case 'combobox':
      return ['contains', 'isEmpty', 'isNotEmpty'];

    default:
      return ['eq', 'ne'];
  }
}

export const operatorLabels: Record<ComparisonOperator, string> = {
  eq: 'equals',
  ne: 'not equals',
  gt: 'greater than',
  gte: 'greater than or equal',
  lt: 'less than',
  lte: 'less than or equal',
  contains: 'contains',
  startsWith: 'starts with',
  endsWith: 'ends with',
  isEmpty: 'is empty',
  isNotEmpty: 'is not empty',
};
