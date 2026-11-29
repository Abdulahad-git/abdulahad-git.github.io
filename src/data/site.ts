export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: 'code' | 'payments' | 'realtime' | 'cloud';
}

export interface StatItem {
  value: string;
  numericTarget?: number;
  suffix?: string;
  label: string;
}

export const SITE = {
  name: 'Abdul Ahad',
  wordmark: '©AbdulAhad',
  role: 'Full Stack Engineer',
  email: 'abdulahad73055@gmail.com',
  linkedinUrl: 'https://linkedin.com/in/abdul-ahad-004b2a279',
  githubUrl: '' as string, // TODO: replace — add GitHub profile URL
  twitterUrl: '' as string, // TODO: replace — add X/Twitter profile URL
  location: '' as string, // TODO: replace — city, India
  availability: '' as string, // TODO: replace — choose "Open to full-time roles" / "Available for freelance" / both
  resumeUrl: '' as string, // TODO: replace — put CV PDF in /public/ and set path e.g. "/Abdul_Ahad_CV.pdf"
  seo: {
    title: 'Abdul Ahad — Full Stack Engineer',
    description:
      'Full-stack engineer with 2.5+ years of production experience building React, Node.js and MongoDB applications: subscription platforms, payment integrations, real-time dashboards and cloud deployments.',
  },
  hero: {
    index: '01',
    headlineDark: 'Full-stack engineer building',
    headlineMutedBefore: 'subscription, payment and ',
    headlineMutedItalic: 'real-time',
    headlineMutedAfter: ' products.',
    bio: '2.5+ years shipping production web apps with React, Node.js and MongoDB, from subscription billing and ticket booking to live video dashboards. I care about clean APIs, dependable deployments and interfaces people enjoy using.',
    primaryCta: 'Hire Me!',
    secondaryCta: 'View Projects',
    marquee: [
      'React.js',
      'Node.js',
      'Next.js',
      'Express.js',
      'MongoDB',
      'Socket.IO',
      'Docker',
      'AWS',
      'Electron.js',
      'Razorpay',
      'Claude API',
      'Google Workspace API',
    ],
  },
  stats: {
    yearsValue: '2.5+',
    domainsCount: 6,
    domainsLabel: 'Domains shipped',
    domainsDescription: 'Incl. CRM & AI automation',
    yearsLabel: 'Years in production',
    featuredLabel: 'Featured products',
  },
  about: {
    keyStatement:
      'I build the whole product, from the interface people click to the server that decides what they pay.',
    paragraphs: [
      "I'm a full-stack engineer with 2.5+ years of production experience across React.js, Node.js, Express.js and MongoDB. I've worked on subscription platforms, ticket-booking portals, drive-thru healthcare platforms and real-time monitoring dashboards.",
      "I like moving business logic to where it belongs—from server-side pricing and validation to AI-powered automation and clean REST APIs—then deploying it reliably with Docker, Nginx and AWS. Outside of work, I'm pursuing my MCA to deepen my computer science foundations.",
    ],
    facts: {
      experience: '2.5+ years',
      currently: 'Full Stack Engineer at Sieora, and pursuing MCA (online)',
    },
  },
  servicesSection: {
    eyebrow: '*Services',
    headline: 'I build production systems from interface to deployment',
    description:
      'End-to-end web applications, payment workflows, real-time dashboards, and containerized cloud deployments.',
  },
  services: [
    {
      id: 'web-applications',
      number: '01',
      title: 'Web Applications',
      description:
        'React and Next.js front ends with Node.js and Express back ends and MongoDB, built end to end—including CRM platforms and AI-powered workflows with Claude and Google Workspace integrations.',
      icon: 'code',
    },
    {
      id: 'payments-subscriptions',
      number: '02',
      title: 'Payments & Subscriptions',
      description:
        'Multi-step onboarding, dynamic pricing, coupons, trials and grace periods, and Razorpay payment integration.',
      icon: 'payments',
    },
    {
      id: 'real-time-systems',
      number: '03',
      title: 'Real-time Systems',
      description:
        'Live dashboards and video-streaming workflows with Socket.IO, WebRTC, RTSP and MediaMTX, including camera-triggered access control.',
      icon: 'realtime',
    },
    {
      id: 'deployment-devops',
      number: '04',
      title: 'Deployment & DevOps',
      description:
        'Containerized services with Docker, Nginx reverse proxying, AWS, Jenkins and GitHub Actions CI/CD.',
      icon: 'cloud',
    },
  ] as ServiceItem[],
  contact: {
    headline: "Let's build something together",
    subtitle:
      'Have a product in mind, need full-stack engineering support, or want to collaborate on a production web application? My inbox is open.',
    namePlaceholder: 'Your name',
    emailPlaceholder: 'you@domain.com',
    messagePlaceholder: 'Tell me about your project, timeline, and goals...',
  },
  footer: {
    tagline:
      'Full-stack engineering across React, Node.js, MongoDB and cloud deployments',
  },
} as const;
