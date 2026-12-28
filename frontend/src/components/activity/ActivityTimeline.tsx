import { ArrowRight, CircleDot } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TYPE_LABELS } from '../../api/interactions';
import { formatDateTime } from '../../lib/format';
import { INTERACTION_ICONS } from '../../lib/interaction-types';
import type { ActivityEntry } from '../../state/use-activity';
import { StageBadge } from '../customers/StageBadge';

export function ActivityTimeline({ entries }: { entries: ActivityEntry[] }) {
  return (
    <ol>
      <AnimatePresence initial={false}>
        {entries.map((entry, index) => (
          <motion.li
            key={entry.key}
            layout="position"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="relative flex gap-3 pb-6"
          >
            {index < entries.length - 1 && (
              <span
                aria-hidden
                className="bg-line absolute top-7 bottom-0 left-3.5 w-px"
              />
            )}
            <Entry entry={entry} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}

function Entry({ entry }: { entry: ActivityEntry }) {
  const isStage = entry.kind === 'stage';
  const Icon = isStage ? CircleDot : INTERACTION_ICONS[entry.interaction.type];

  return (
    <>
      <span
        aria-hidden
        className="bg-surface text-muted flex size-7 shrink-0 items-center justify-center rounded-full border"
      >
        <Icon className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p>
            <span className="font-medium">
              {isStage ? 'Stage changed' : TYPE_LABELS[entry.interaction.type]}
            </span>
            <span className="text-muted">
              {' '}
              by {isStage ? entry.change.changedBy : entry.interaction.loggedBy}
            </span>
          </p>
          <time dateTime={entry.at} className="text-muted text-xs">
            {formatDateTime(entry.at)}
          </time>
        </div>
        {isStage ? (
          <p className="mt-1.5 flex items-center gap-1.5">
            <StageBadge stage={entry.change.fromStage} />
            <ArrowRight aria-label="to" className="text-muted size-3.5" />
            <StageBadge stage={entry.change.toStage} />
          </p>
        ) : (
          <p className="mt-1 leading-relaxed wrap-anywhere whitespace-pre-line">
            {entry.interaction.description}
          </p>
        )}
      </div>
    </>
  );
}
