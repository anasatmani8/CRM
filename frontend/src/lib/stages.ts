import type { CustomerStage } from '../api/customers';

interface StageStyle {
  label: string;
  badge: string;
  dot: string;
}

// In pipeline order. Complete class names, because Tailwind finds the classes
// it has to generate by searching the source code for them.
export const STAGES: Record<CustomerStage, StageStyle> = {
  lead: {
    label: 'Lead',
    badge:
      'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  contacted: {
    label: 'Contacted',
    badge:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  proposal: {
    label: 'Proposal',
    badge:
      'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300',
    dot: 'bg-violet-500',
  },
  won: {
    label: 'Won',
    badge:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  lost: {
    label: 'Lost',
    badge:
      'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
};

export const STAGE_KEYS = Object.keys(STAGES) as CustomerStage[];
