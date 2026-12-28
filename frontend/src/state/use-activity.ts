import { useCallback, useEffect, useState } from 'react';
import { getStageChanges, type StageChange } from '../api/customers';
import { getInteractions, type Interaction } from '../api/interactions';
import { useCustomers } from './customers-context';

export type ActivityEntry =
  | { kind: 'interaction'; key: string; at: string; interaction: Interaction }
  | { kind: 'stage'; key: string; at: string; change: StageChange };

// Interactions and stage changes of one customer as one list, newest first
export function useActivity(customerId: number) {
  const { revision } = useCustomers();
  const [entries, setEntries] = useState<ActivityEntry[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  const reload = useCallback(
    () =>
      Promise.all([
        getInteractions(customerId),
        getStageChanges(customerId),
      ]).then(
        ([interactions, changes]) => {
          setEntries(merge(interactions, changes));
          setError(null);
        },
        (err: unknown) => setError(err),
      ),
    [customerId],
  );

  // Again after each saved update: it may have been a stage change
  useEffect(() => {
    void reload();
  }, [reload, revision]);

  return { entries, error, reload };
}

function merge(
  interactions: Interaction[],
  changes: StageChange[],
): ActivityEntry[] {
  return [
    ...interactions.map((interaction) => ({
      kind: 'interaction' as const,
      key: `interaction-${interaction.id}`,
      at: interaction.occurredAt,
      interaction,
    })),
    ...changes.map((change) => ({
      kind: 'stage' as const,
      key: `stage-${change.id}`,
      at: change.changedAt,
      change,
    })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}
