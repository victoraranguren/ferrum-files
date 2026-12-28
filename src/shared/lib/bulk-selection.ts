export type SelectionState = 'none' | 'some' | 'all';

export function getGroupSelectionState(
  selected: ReadonlySet<string>,
  groupPaths: readonly string[],
): SelectionState {
  if (groupPaths.length === 0) return 'none';
  let matched = 0;
  for (const path of groupPaths) {
    if (selected.has(path)) matched += 1;
  }
  if (matched === 0) return 'none';
  return matched === groupPaths.length ? 'all' : 'some';
}

export function toggleGroupSelection(
  selected: ReadonlySet<string>,
  groupPaths: readonly string[],
): Set<string> {
  const next = new Set(selected);
  if (groupPaths.length === 0) return next;
  const shouldClear = getGroupSelectionState(selected, groupPaths) === 'all';
  for (const path of groupPaths) {
    if (shouldClear) {
      next.delete(path);
    } else {
      next.add(path);
    }
  }
  return next;
}
