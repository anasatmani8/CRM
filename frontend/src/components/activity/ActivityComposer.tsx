import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { toast } from 'sonner';
import { getErrorMessage } from '../../api/client';
import {
  createInteraction,
  TYPE_LABELS,
  type InteractionType,
} from '../../api/interactions';
import { cn } from '../../lib/cn';
import { INTERACTION_ICONS } from '../../lib/interaction-types';
import { Button } from '../ui/Button';

interface Props {
  customerId: number;
  notesOnly?: boolean;
  onSaved: () => Promise<void>;
}

const TYPES = Object.keys(TYPE_LABELS) as InteractionType[];

export function ActivityComposer({
  customerId,
  notesOnly = false,
  onSaved,
}: Props) {
  const [type, setType] = useState<InteractionType>('note');
  const [description, setDescription] = useState('');
  const [localTime, setLocalTime] = useState(''); // e.g. "2026-12-22T10:30"
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // stop the browser from reloading the page
    setBusy(true);
    setError(null);

    try {
      await createInteraction(customerId, {
        type,
        description,
        // The input has no time zone: new Date() reads it in the user's own,
        // toISOString() converts it to UTC. Left out, the server uses now.
        occurredAt: localTime ? new Date(localTime).toISOString() : undefined,
      });
      setDescription('');
      setLocalTime('');
      toast.success(`${TYPE_LABELS[type]} saved`);
      await onSaved();
    } catch (err) {
      setError(getErrorMessage(err)); // keep the input so it can be corrected
    } finally {
      setBusy(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      if (!busy) {
        event.currentTarget.form?.requestSubmit(); // includes the validation
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface focus-within:border-accent rounded-lg border shadow-xs transition-colors"
    >
      {!notesOnly && (
        <div
          role="group"
          aria-label="Type of activity"
          className="flex flex-wrap gap-1 border-b p-1.5"
        >
          {TYPES.map((value) => {
            const Icon = INTERACTION_ICONS[value];
            return (
              <button
                key={value}
                type="button"
                aria-pressed={type === value}
                onClick={() => setType(value)}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors',
                  type === value
                    ? 'bg-accent-soft text-accent'
                    : 'text-muted hover:bg-hover hover:text-ink',
                )}
              >
                <Icon className="size-3.5" />
                {TYPE_LABELS[value]}
              </button>
            );
          })}
        </div>
      )}
      <textarea
        aria-label="Description"
        name="description"
        rows={3}
        maxLength={5000}
        required
        placeholder={
          type === 'note' ? 'Write a note…' : 'What was it about, what is next?'
        }
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        onKeyDown={handleKeyDown}
        className="placeholder:text-muted block w-full resize-y bg-transparent px-3 py-2.5 outline-none"
      />
      {error && (
        <p
          role="alert"
          className="bg-danger-soft text-danger mx-3 mb-2 rounded-md px-2.5 py-1.5"
        >
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
        <label className="text-muted flex flex-wrap items-center gap-2 text-xs">
          When
          <input
            type="datetime-local"
            name="occurredAt"
            value={localTime}
            onChange={(event) => setLocalTime(event.target.value)}
            className="field w-auto py-1 text-xs"
          />
          {!localTime && 'Empty means now'}
        </label>
        <Button
          type="submit"
          variant="primary"
          className="ml-auto"
          disabled={busy}
          title="Ctrl + Enter"
        >
          {busy ? 'Saving…' : notesOnly ? 'Add note' : 'Log activity'}
        </Button>
      </div>
    </form>
  );
}
