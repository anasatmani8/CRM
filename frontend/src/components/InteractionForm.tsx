import { useState, type FormEvent } from 'react';
import { getErrorMessage } from '../api/client';
import {
  TYPE_LABELS,
  type InteractionInput,
  type InteractionType,
} from '../api/interactions';

interface Props {
  disabled: boolean;
  onSave: (data: InteractionInput) => Promise<void>;
}

export function InteractionForm({ disabled, onSave }: Props) {
  const [type, setType] = useState<InteractionType>('call');
  const [description, setDescription] = useState('');
  const [localTime, setLocalTime] = useState(''); // e.g. "2026-12-22T10:30"
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // stop the browser from reloading the page
    setError(null);
    setSaved(false);

    try {
      await onSave({
        type,
        description,
        // The input has no time zone: new Date() reads it in the user's own,
        // toISOString() converts it to UTC. Left out, the server uses now.
        occurredAt: localTime ? new Date(localTime).toISOString() : undefined,
      });
      setDescription('');
      setLocalTime('');
      setSaved(true);
    } catch (err) {
      setError(getErrorMessage(err)); // keep the input so it can be corrected
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Log an interaction</h2>

      <label>
        Type
        <select
          name="type"
          value={type}
          onChange={(event) => setType(event.target.value as InteractionType)}
        >
          {Object.entries(TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Description
        <textarea
          name="description"
          rows={4}
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            setSaved(false);
          }}
          maxLength={5000}
          required
        />
      </label>
      <label>
        Date and time
        <input
          name="occurredAt"
          type="datetime-local"
          value={localTime}
          onChange={(event) => setLocalTime(event.target.value)}
          aria-describedby="occurred-at-hint"
        />
        <span id="occurred-at-hint" className="hint">
          Leave empty to use the current time.
        </span>
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        <button type="submit" className="primary" disabled={disabled}>
          Save interaction
        </button>
        <span className="hint" role="status">
          {saved && 'Saved.'}
        </span>
      </div>
    </form>
  );
}
