import projectImagesManifest from 'virtual:project-images';

export interface GeneratedProjectImage {
  path: string;
  filename: string;
  caption: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProjectLinkItem {
  label: string;
  url: string;
  note?: string;
  helperNote?: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  year: string;
  role: string;
  client?: string;
  stack: string[];
  tags: string[];
  summary: string;
  challenge: string;
  solution: string | string[];
  results: string[];
  screenshot: string;
  coverImage?: GeneratedProjectImage | null;
  images?: GeneratedProjectImage[];
  galleryMode?: 'all' | 'remaining';
  links?: ProjectLinkItem[];
  liveUrl: string;
  requiresLogin?: boolean;
  liveNote?: string;
  githubUrl: string;
  confidential?: boolean;
  confidentialNote?: string;
  compactMedia?: boolean;
}

const crmImages = projectImagesManifest['sieora-crm'] ?? {
  cover: null,
  gallery: [],
  all: [],
};

/* Hidden for now: Drive-Thru Visa Medical Test Platform
const visaMedicalImages = projectImagesManifest['visa-medical'] ?? {
  cover: null,
  gallery: [],
  all: [],
};

const visaMedicalCover = visaMedicalImages.all[1] ?? visaMedicalImages.cover;
*/

const tentoImages = projectImagesManifest['tentovision'] ?? {
  cover: null,
  gallery: [],
  all: [],
};

const grsImages = projectImagesManifest['grs-ticketing'] ?? {
  cover: null,
  gallery: [],
  all: [],
};

const pomodoroImages = projectImagesManifest['pomodoro'] ?? {
  cover: null,
  gallery: [],
  all: [],
};

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'sieora-crm-leads-manager',
    title: 'CRM Leads Management Platform',
    year: '2025–Present', // TODO: confirm (2025–Present?)
    role: 'Full Stack Engineer (built end to end)',
    client: 'Sieora (internal tool)',
    stack: [
      'Claude API',
      'Google Workspace API',
      // TODO: confirm and add the front end, back end and database used (for example React.js, Node.js, Express.js, MongoDB)
    ],
    tags: ['CRM', 'AI Automation', 'Internal Tool'],
    summary:
      "An internal CRM that manages sales leads end to end and uses Claude to qualify leads and write follow-up emails automatically, plus an AI assistant that answers questions from the company's own data.",
    challenge:
      'Sales leads arriving from different service enquiries needed consistent, timely follow-up, and the team needed quick answers from CRM data without building reports by hand.',
    solution: [
      'Built the whole application end to end: the lead management interface, the backend and the data layer.',
      'Created an automated leads pipeline powered by Claude. Based on the service a lead enquired about, it asks the lead relevant questions, writes the email, and sends it automatically on behalf of the user the lead is assigned to, using the Google Workspace API.',
      'Built an AI chatbot that takes any question from the user and answers using data from the CRM database. It can show charts and graphs, and generate Excel files.',
    ],
    results: [
      "Automated, personalised lead follow-up sent from the assigned user's own account",
      'Natural-language questions answered from live CRM data, with charts and Excel export',
      'Built and shipped end to end as a solo engineer',
      // TODO: add real numbers if I have them (leads handled, time saved, adoption)
    ],
    screenshot: crmImages.cover ? crmImages.cover.path : '',
    coverImage: crmImages.cover,
    images: crmImages.all,
    galleryMode: 'remaining',
    liveUrl: 'https://leadsmanager.sieora.in/',
    requiresLogin: true, // TODO: set to false if login is not required publicly
    liveNote: 'Login required', // TODO: update or clear if login note changes
    githubUrl: '', // Private company repository — hidden
  },
  /* Hidden for now: Drive-Thru Visa Medical Test Platform
  {
    slug: 'drive-thru-visa-medical-test',
    title: 'Drive-Thru Visa Medical Test Platform',
    year: '', // TODO: confirm
    role: 'Full Stack Engineer (booking site and management web app)',
    client: '', // TODO: confirm (Sieora or another), do not name the end client
    stack: [
      'React.js',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Socket.IO',
      // TODO: confirm the real stack for this project, plus how ANPR and QR integration was done
    ],
    tags: ['Healthcare', 'Booking', 'Real-time', 'Access Control'],
    summary:
      'A drive-thru medical testing service for visa applicants: an online booking site, plus a management web app for bookings, payments, slots and audit logs, connected to number-plate and QR cameras that open the entry barrier in real time for valid bookings.',
    challenge:
      'Applicants needed to book and pay for a medical test online and then be processed quickly in a drive-thru flow. Staff with different responsibilities needed controlled access to the same system, and the entry barrier had to open only for valid bookings, without manual checks.',
    solution: [
      'Built the public booking site where applicants book a slot and pay online.',
      'Built the management web app to handle bookings, payments, time slots and audit logs, as a multi-user system with Nurse, Typist, Admin and Manager roles, plus custom role management so permissions can be tailored for each role.',
      'Worked with ANPR (number-plate recognition) and QR cameras to verify arrivals, and used Socket.IO for real-time updates so the barrier opens instantly for valid bookings.',
      'Added audit logs so changes and actions across the system are traceable.',
    ],
    results: [
      'Online booking and payment for medical test appointments',
      'Role-based access for nurses, typists, admins and managers, with custom roles',
      'Real-time barrier opening for valid bookings using ANPR and QR cameras',
      'Audit trail across the system',
      // TODO: add real numbers if I have them (daily bookings, processing time)
    ],
    // TODO: confirm prefix if renaming screenshots in /public/projects/visa-medical/ to "visa-*"
    screenshot: visaMedicalCover ? visaMedicalCover.path : '',
    coverImage: visaMedicalCover,
    images: visaMedicalImages.all,
    galleryMode: 'all',
    liveUrl: '',
    githubUrl: '',
    confidential: true,
    confidentialNote: "Confidential project. Production access and links can't be shared.",
  },
  */
  {
    slug: 'tentovision-subscription-platform',
    title: 'TentoVision Super Admin & Subscription Platform',
    year: '2024–Present', // TODO: confirm
    role: 'Full Stack Engineer (built the Super Admin app end to end; delivered the complete Phase 1 scope)',
    client: 'Sieora',
    stack: [
      'React.js',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Socket.IO',
      // TODO: confirm anything to add or remove for the Super Admin app
    ],
    tags: ['SaaS', 'Admin Platform', 'Subscriptions'],
    summary:
      "The Super Admin platform behind TentoVision's subscription business, used to manage clients, plans, subscriptions, invoicing and licenses, plus the customer-facing multi-step subscription flow.",
    challenge:
      'TentoVision needed one control centre to run its subscription business: onboarding clients, defining plans, billing them, and issuing and tracking licenses. Pricing and business rules also had to be consistent across site, camera, storage, billing-cycle and hardware options.',
    solution: [
      'Built the Super Admin web app end to end, covering client management, plans, subscriptions, invoicing and license management. I delivered the full Phase 1 scope.',
      'Developed the customer-facing subscription flow: multi-step onboarding, dynamic pricing, account creation, shipping, coupons and payments, trial and grace periods, and subscription reactivation.',
      'Moved pricing and business logic from the frontend to backend APIs so server-side calculations are the single source of truth, and added a real-time dashboard with Socket.IO to monitor application and video-analytics data.',
    ],
    results: [
      'One control centre for clients, plans, subscriptions, invoices and licenses',
      'Server-side pricing as the single source of truth',
      'Complete flow from plan selection to subscription activation',
      'Live monitoring dashboard',
      // TODO: add real numbers if I have them (clients managed, invoices generated, time saved)
    ],
    // TODO: confirm prefix if renaming screenshots in /public/projects/tentovision/ to "tento-*"
    screenshot: tentoImages.cover ? tentoImages.cover.path : '',
    coverImage: tentoImages.cover,
    images: tentoImages.all,
    galleryMode: 'all',
    links: [
      { label: 'TentoVision website ↗', url: 'https://tentovision.com/' },
      {
        label: 'Super Admin app ↗',
        url: 'https://superadmin.tentovision.com/',
        note: 'Login required', // TODO: remove the note if the app is publicly viewable
      },
    ],
    liveUrl: 'https://tentovision.com/',
    githubUrl: '', // Private company repository — hidden
  },
  {
    slug: 'grs-park-ticket-booking',
    title: 'GRS Ticketing Platform',
    year: '2024', // TODO: confirm
    role: 'Full Stack Engineer (backend, booking app, admin app and deployment, built end to end)',
    stack: [
      'React.js',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Razorpay',
      // TODO: confirm and add anything else used for webhooks, email and deployment
    ],
    tags: ['Ticketing', 'Payments', 'Admin Platform'],
    summary:
      "An end-to-end ticketing platform for parks: a customer booking app, an admin app to run park operations, and the backend that powers payments, notifications and integration with the client's own systems.",
    challenge:
      "Parks needed to sell tickets online with accurate availability, pricing and offers, while staff needed one place to manage parks, holidays, food and beverage add-ons and bookings, and the client's own server needed to stay in sync with every booking.",
    solution: [
      'Built the backend end to end: REST APIs and MongoDB data models for parks, offers, tickets, bookings, holidays, and food and beverage items, with validation and error handling.',
      'Built the customer-facing booking app with the full booking flow connected to the REST APIs and Razorpay online payments.',
      'Built the admin app to manage parks, offers, tickets, bookings, holidays, and food and beverages.',
      "Implemented email notifications and webhooks that push booking events to the client's server, and handled the deployment of the whole application.",
    ],
    results: [
      'Online ticket booking with Razorpay payments',
      'One admin app for parks, offers, tickets, bookings, holidays and food & beverages',
      "Webhooks keep the client's server in sync with bookings",
      'Built, deployed and delivered end to end',
      // TODO: add real numbers if I have them (bookings processed, parks onboarded)
    ],
    // TODO: confirm prefix if renaming screenshots in /public/projects/grs-ticketing/ to "grs-*"
    screenshot: grsImages.cover ? grsImages.cover.path : '',
    coverImage: grsImages.cover,
    images: grsImages.all,
    galleryMode: 'all',
    links: [
      { label: 'Booking site ↗', url: 'https://tickets.grsfantasypark.com/' },
    ],
    liveUrl: 'https://tickets.grsfantasypark.com/',
    githubUrl: '', // Private repository — hidden
  },
  {
    slug: 'pomodoro-desktop-app',
    title: 'Warm Pomodoro', // TODO: confirm this is the app's real name (the download file is called "Warm-Pomodoro-Setup.zip")
    year: '', // TODO: confirm
    role: 'Developer (designed and built solo)',
    stack: [
      'Electron.js',
      // TODO: add the UI layer if used (for example React.js, HTML/CSS/JavaScript) and the packaging tool (for example electron-builder)
    ],
    tags: ['Desktop App', 'Productivity', 'Electron'],
    summary:
      'A Pomodoro timer for Windows, built with Electron.js and packaged as a one-click installer, so it installs and runs like any native desktop app.',
    challenge:
      'Focus-timer apps in the browser are easy to lose in a tab. I wanted a lightweight desktop app that stays on the machine, runs on its own and installs in a few clicks.', // TODO: replace with my real motivation if different
    solution: [
      // TODO: list the real features (for example custom durations, notifications, system tray, sounds, session history). Do not invent any.
      'Built the desktop app with Electron.js, with a focused interface for running Pomodoro work and break cycles.',
      // TODO: add specifics I actually built (main/renderer process communication, tray, notifications, auto-start)
      'Handled desktop-specific behaviour inside the Electron environment.',
      'Packaged the app as a Windows installer, so it can be installed and uninstalled like standard software.',
    ],
    results: [
      'Installable Windows desktop app',
      'Works offline as a standalone app',
      // TODO: keep only the true ones; add real numbers if any (downloads, daily use)
    ],
    // TODO: confirm prefix if renaming screenshots in /public/projects/pomodoro/ to "pomodoro-*"
    screenshot: pomodoroImages.cover ? pomodoroImages.cover.path : '',
    coverImage: pomodoroImages.cover,
    images: pomodoroImages.all,
    galleryMode: 'all',
    compactMedia: true,
    links: [
      {
        label: 'Download for Windows ↓',
        url: '', // TODO: add the installer URL (for example a GitHub Releases link). Hide the button until set.
        note: 'Windows installer (.zip). Unzip, then run the setup file.',
        helperNote:
          "Windows may show a 'Windows protected your PC' warning because the app isn't code-signed. Choose More info, then Run anyway.", // TODO: remove this line if the installer is code-signed
      },
      { label: 'Source code ↗', url: '' }, // TODO: add the repo URL if it's public, or remove
    ],
    liveUrl: '',
    githubUrl: '',
  },
];
