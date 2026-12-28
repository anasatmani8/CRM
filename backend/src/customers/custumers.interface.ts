// The steps of the sales pipeline, in order
export const CUSTOMER_STAGES = [
  'lead',
  'contacted',
  'proposal',
  'won',
  'lost',
] as const;

export type CustomerStage = (typeof CUSTOMER_STAGES)[number];

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  stage: CustomerStage;
}

export interface StageChange {
  id: number;
  fromStage: CustomerStage;
  toStage: CustomerStage;
  changedAt: Date;
  changedBy: string;
}
