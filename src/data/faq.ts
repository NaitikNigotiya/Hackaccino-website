export interface FaqItem {
  id: string;
  order: number;
  column: 'left' | 'right';
  question: string;
  answer: string;
}

// TODO: Replace placeholder answers once final Hackaccino 5.0 details are confirmed.
export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'team-size',
    order: 1,
    column: 'left',
    question: 'How big can the team be?',
    answer: 'Answer coming soon.',
  },
  {
    id: 'under-18',
    order: 2,
    column: 'left',
    question: 'I am a school student or under 18 years, can I participate?',
    answer: 'Answer coming soon.',
  },
  {
    id: 'check-in-documents',
    order: 3,
    column: 'left',
    question: 'What documents do I need to bring for check-in?',
    answer: 'Answer coming soon.',
  },
  {
    id: 'registration-fee',
    order: 4,
    column: 'right',
    question: 'Is there a registration/participation fee?',
    answer: 'Answer coming soon.',
  },
  {
    id: 'travel-reimbursement',
    order: 5,
    column: 'right',
    question: 'Will we get travel reimbursement?',
    answer: 'Answer coming soon.',
  },
  {
    id: 'shortlisting',
    order: 6,
    column: 'right',
    question: 'How will we get shortlisted?',
    answer: 'Answer coming soon.',
  },
] as const;
