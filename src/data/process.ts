export interface ProcessStep {
  phase: string;
  number: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    phase: 'PHASE 01',
    number: '01',
    title: 'Discover',
    description:
      'Understand the problem, the users and the business rules before writing code.',
  },
  {
    phase: 'PHASE 02',
    number: '02',
    title: 'Design',
    description:
      'Plan the data models, APIs and interface so the system stays simple to extend.',
  },
  {
    phase: 'PHASE 03',
    number: '03',
    title: 'Build',
    description:
      'Develop clean, tested features across the React front end and Node.js back end.',
  },
  {
    phase: 'PHASE 04',
    number: '04',
    title: 'Ship',
    description:
      'Deploy with Docker, Nginx and CI/CD, then monitor and improve in production.',
  },
];
