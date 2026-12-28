import { Mail, Phone, StickyNote, Users, type LucideIcon } from 'lucide-react';
import type { InteractionType } from '../api/interactions';

export const INTERACTION_ICONS: Record<InteractionType, LucideIcon> = {
  call: Phone,
  meeting: Users,
  email: Mail,
  note: StickyNote,
};
