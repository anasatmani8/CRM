import { TYPE_LABELS, type Interaction } from '../api/interactions';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
});

// 22 December 2026 · 10:30, in the time zone of the person looking at it
function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return `${dateFormat.format(date)} · ${timeFormat.format(date)}`;
}

export function InteractionList({
  interactions,
}: {
  interactions: Interaction[];
}) {
  if (interactions.length === 0) {
    return <p>No interactions with this customer yet.</p>;
  }

  return (
    <ol className="history">
      {interactions.map((interaction) => (
        <li key={interaction.id}>
          <div className="history-header">
            <strong>{TYPE_LABELS[interaction.type]}</strong>
            <time dateTime={interaction.occurredAt}>
              {formatDateTime(interaction.occurredAt)}
            </time>
          </div>
          <p className="history-text">{interaction.description}</p>
          <p className="history-author">Logged by {interaction.loggedBy}</p>
        </li>
      ))}
    </ol>
  );
}
