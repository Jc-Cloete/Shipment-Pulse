export type SafeProjectStateSnapshot = {
  readonly archived: boolean;
  readonly descriptionLength?: number | undefined;
  readonly nameLength: number;
  readonly projectId: string;
};

export type SafeStateSnapshot = SafeProjectStateSnapshot;

export function createProjectStateSnapshot(
  input: SafeProjectStateSnapshot,
): SafeProjectStateSnapshot {
  return Object.freeze({ ...input });
}
