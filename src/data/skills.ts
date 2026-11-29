export interface SkillGroup {
  category: string;
  accent?: boolean;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Frontend',
    accent: true,
    items: [
      'React.js',
      'Next.js',
      'Redux Toolkit',
      'Tailwind CSS',
      'HTML5 / CSS3',
      'Electron.js',
    ],
  },
  {
    category: 'Backend',
    items: [
      'Node.js',
      'Express.js',
      'REST APIs',
      'GraphQL',
      'Socket.IO',
      'WebRTC',
      'Role-based access control (RBAC)',
    ],
  },
  {
    category: 'Languages',
    items: ['JavaScript', 'Java', 'Python', 'SQL'],
  },
  {
    category: 'Databases',
    items: ['MongoDB (aggregation, indexing)', 'SQL', 'Data modeling'],
  },
  {
    category: 'Cloud & DevOps',
    items: [
      'AWS (EC2, S3, Lambda)',
      'Azure',
      'Docker',
      'Nginx',
      'Jenkins',
      'CI/CD (GitHub Actions)',
      'Git',
      'GitHub',
      'GitLab',
    ],
  },
  {
    category: 'AI & Integrations',
    items: ['Claude API', 'Google Workspace API', 'ANPR / QR camera integration'],
  },
  {
    category: 'Core Engineering',
    items: ['Data Structures & Algorithms', 'System Design', 'OOP', 'Debugging'],
  },
];
