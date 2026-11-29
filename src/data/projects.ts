export interface ProjectItem {
  slug: string;
  title: string;
  year: string;
  role: string;
  stack: string[];
  tags: string[];
  summary: string;
  challenge: string;
  solution: string;
  results: string[];
  screenshot: string; // TODO: replace screenshots
  liveUrl: string; // TODO: replace live project URL if public
  githubUrl: string; // TODO: replace GitHub repository URL if public
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'tentovision-subscription-platform',
    title: 'TentoVision Subscription Platform',
    year: '2024–Present',
    role: 'Full Stack Engineer',
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Socket.IO'],
    tags: ['SaaS', 'Subscriptions', 'Real-time'],
    summary:
      'A multi-step subscription platform for configuring site and camera monitoring plans, with a live analytics dashboard.',
    challenge:
      'Subscription options such as site and camera selection, storage plans, billing cycles and hardware had to be priced consistently, while onboarding, shipping, coupons and payments worked as one smooth flow.',
    solution:
      'Built the multi-step flow, and moved pricing and business logic to backend APIs so server-side calculations are authoritative. Added a real-time dashboard with React.js and Socket.IO to monitor application and video-analytics data.',
    results: [
      'Single source of truth for pricing',
      'Complete flow from plan selection to subscription activation',
      'Live monitoring dashboard',
    ],
    screenshot: '', // TODO: replace screenshots
    liveUrl: '', // TODO: replace
    githubUrl: '', // TODO: replace
  },
  {
    slug: 'grs-park-ticket-booking',
    title: 'GRS Park Ticket Booking Platform',
    year: '2024',
    role: 'Full Stack Engineer',
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Razorpay'],
    tags: ['Booking', 'Payments', 'Admin'],
    summary:
      'An online ticket-booking portal with an admin dashboard for managing park operations.',
    challenge:
      'Visitors needed to book tickets online with accurate availability and pricing, while staff needed one place to manage schedules and operations.',
    solution:
      'Built the booking workflows and integrated Razorpay for online payments, connecting the frontend to REST APIs. Designed MongoDB data models and APIs for bookings, customers, tickets and admin operations, with validation and error handling.',
    results: [
      'Online payments with Razorpay',
      'Admin dashboard for tickets, pricing and schedules',
      'Validated booking APIs',
    ],
    screenshot: '', // TODO: replace screenshots
    liveUrl: '', // TODO: replace
    githubUrl: '', // TODO: replace
  },
  {
    slug: 'jewellery-manufacturing-billing-system',
    title: 'Jewellery Manufacturing & Billing System',
    year: '2024',
    role: 'Full Stack Engineer',
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
    tags: ['Billing', 'Inventory', 'Business app'],
    summary:
      'A full-stack system for a retail jewellery manufacturer covering billing, products, customers and inventory.',
    challenge:
      'Day-to-day billing, stock and customer records needed to live in one reliable system.',
    solution:
      'Built responsive React.js interfaces for daily operations, plus REST APIs and MongoDB operations for billing, inventory, product records and transaction processing.',
    results: [
      'One system for billing, inventory and customers',
      'Responsive interface for everyday use',
    ],
    screenshot: '', // TODO: replace screenshots
    liveUrl: '', // TODO: replace
    githubUrl: '', // TODO: replace
  },
  {
    slug: 'employee-screen-monitoring',
    title: 'Employee Screen Monitoring Application',
    year: '2024',
    role: 'Full Stack Engineer',
    stack: ['Electron.js', 'React.js', 'Node.js', 'REST APIs'],
    tags: ['Desktop app', 'Monitoring'],
    summary:
      'A desktop application for employee screen monitoring with centralized activity tracking.',
    challenge:
      'Activity data from employee machines had to be collected on the desktop and synced to central services.',
    solution:
      'Built the desktop app with Electron.js and React.js, implemented desktop-specific features and background workflows, and integrated it with backend services over REST APIs to synchronize monitoring data.',
    results: [
      'Centralized activity tracking',
      'Background workflows running inside the desktop app',
    ],
    screenshot: '', // TODO: replace screenshots
    liveUrl: '', // TODO: replace
    githubUrl: '', // TODO: replace
  },
];
