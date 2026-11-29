export interface ExperienceItem {
  company: string;
  title: string;
  dates: string;
  isCurrent?: boolean;
  stack: string[];
  bullets: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  dates: string;
  detail: string;
  note?: string;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: 'Sieora (on-site)',
    title: 'Full Stack Engineer',
    dates: 'February 2024 – Present',
    isCurrent: true,
    stack: ['React.js', 'Next.js', 'Node.js', 'Express.js', 'MongoDB'],
    bullets: [
      'Build and maintain full-stack web applications across the UI, backend services, database layer and production troubleshooting.',
      "Developed TentoVision's subscription platform: multi-step onboarding, dynamic pricing, account creation, shipping, coupons and payments, trial and grace periods, and subscription reactivation.",
      'Moved pricing and business logic from the frontend to backend APIs, making server-side calculations the single source of truth across site, camera, storage, billing-cycle and hardware selections.',
      'Deploy and troubleshoot containerized backend services with Docker, Nginx, Jenkins and AWS, resolving service connectivity, environment configuration, reverse proxying, CORS, MongoDB connectivity and Node.js process issues.',
      'Work with real-time and video-streaming infrastructure (Socket.IO, MediaMTX, RTSP, WebRTC), including automation that updates streaming configuration when device network addresses change.',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'MCA, Master of Computer Applications (Online)',
    institution: 'SRM', // TODO: replace — confirm full university name and expected graduation
    dates: 'July 2026 – Present', // TODO: replace — add expected graduation year
    detail: 'Pursuing graduate computer science studies online alongside full-time engineering work.',
  },
  {
    degree: 'B.Sc. Computer Science',
    institution: 'The New College, Chennai',
    dates: 'Graduated 2024',
    detail: 'CGPA 7.8 / 10',
  },
  {
    degree: 'Certification: Java Full Stack Development',
    institution: 'Haaris Infotech',
    dates: '2023',
    detail:
      'Training in JavaScript, React.js, Java, Spring Boot and SQL, building full-stack applications and frontend–backend integration.',
  },
];
