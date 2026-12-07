export interface TimelineRow {
  time: string;
  title: string;
  highlight?: boolean;
}

export interface TimelineDay {
  id: string;
  title: string;
  icon: 'calendar' | 'trophy';
  rows: readonly TimelineRow[];
}

export const TIMELINE_DAYS: readonly TimelineDay[] = [
  {
    id: 'day-1',
    title: '11th April — Day 1',
    icon: 'calendar',
    rows: [
      { time: '08:00 AM - 10:00 AM', title: 'Registrations & Check-in' },
      { time: '10:00 AM - 11:30 AM', title: 'Opening Ceremony & Orientation' },
      { time: '12:00 PM', title: 'Hackathon Begins', highlight: true },
      { time: '03:00 PM - 05:00 PM', title: 'Idea Pitching Round' },
      {
        time: '05:00 PM - 06:00 PM',
        title: 'Refreshment Break (Snacks on us) & GFG Contest',
      },
      { time: 'Overnight', title: 'Hacking Continues', highlight: true },
    ],
  },
  {
    id: 'day-2',
    title: '12th April — Day 2',
    icon: 'trophy',
    rows: [
      { time: '08:00 AM', title: 'Breakfast (On Us)' },
      { time: '12:00 PM', title: 'Coding Round Ends', highlight: true },
      { time: '12:00 PM - 01:00 PM', title: 'Break & Preparation Time' },
      { time: '01:00 PM - 04:00 PM', title: 'Evaluation & Judging Round' },
      { time: '04:00 PM - 05:30 PM', title: 'Closing Ceremony & Results', highlight: true },
    ],
  },
] as const;
