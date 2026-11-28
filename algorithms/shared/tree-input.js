import { randomArray } from "./array-input";

export const TREE_LIMITS = { minLength: 1, maxLength: 12, minValue: -99, maxValue: 999 };

export const treeValuesField = (extra = {}) => ({
  key: "values",
  kind: "int-list",
  label: "Values (inserted left to right)",
  placeholder: "50, 30, 70, 20, 40",
  help: `${TREE_LIMITS.minLength}–${TREE_LIMITS.maxLength} whole numbers from ${TREE_LIMITS.minValue} to ${TREE_LIMITS.maxValue}. Duplicates are ignored.`,
  ...extra,
});

export function validateValues(values) {
  const errors = [];
  if (!Array.isArray(values)) return ["Enter a list of whole numbers."];
  if (values.length < TREE_LIMITS.minLength) errors.push("Enter at least one value.");
  if (values.length > TREE_LIMITS.maxLength) errors.push(`Use at most ${TREE_LIMITS.maxLength} values (you entered ${values.length}).`);
  if (values.some((v) => !Number.isInteger(v) || v < TREE_LIMITS.minValue || v > TREE_LIMITS.maxValue)) {
    errors.push(`Values must be whole numbers from ${TREE_LIMITS.minValue} to ${TREE_LIMITS.maxValue}.`);
  }
  return errors;
}

export const TREE_EXAMPLES = [
  { label: "Random", build: () => ({ values: randomArray(8, 1, 99) }) },
  { label: "Balanced", build: () => ({ values: [50, 30, 70, 20, 40, 60, 80] }) },
  { label: "Sorted (degenerate)", build: () => ({ values: [10, 20, 30, 40, 50, 60] }) },
];

