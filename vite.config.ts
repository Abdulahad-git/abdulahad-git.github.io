import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const CAPTION_KEYWORDS = [
  'dashboard',
  'leads',
  'pipeline',
  'chatbot',
  'analytics',
  'email',
  'clients',
  'plans',
  'invoices',
  'invoice',
  'licenses',
  'license',
  'subscriptions',
  'subscription',
  'booking',
  'admin',
  'offers',
  'offer',
  'holidays',
  'holiday',
  'tickets',
  'ticket',
  'parks',
  'park',
  'food',
  'beverages',
  'slots',
  'slot',
  'roles',
  'role',
  'flow',
  'audit',
  'bookings',
  'bays',
  'bay',
  'access',
  'payment',
  'anpr',
  'qr',
  'portal',
  'review',
  'timer',
  'main',
  'settings',
  'preferences',
  'focus',
  'break',
  'shortcuts',
];

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif']);

const PROJECT_ALT_LABELS: Record<string, string> = {
  'sieora-crm': 'CRM',
  tentovision: 'TentoVision',
  'grs-ticketing': 'GRS Ticketing',
  'visa-medical': 'Drive-Thru Medical Test Platform',
  pomodoro: 'Pomodoro Desktop App',
};

function readImageDimensions(filePath: string): {width: number; height: number} {
  try {
    const ext = path.extname(filePath).toLowerCase();
    if (ext === '.png') {
      const fd = fs.openSync(filePath, 'r');
      try {
        const buf = Buffer.alloc(24);
        const bytesRead = fs.readSync(fd, buf, 0, 24, 0);
        if (bytesRead === 24 && buf.toString('ascii', 12, 16) === 'IHDR') {
          const width = buf.readUInt32BE(16);
          const height = buf.readUInt32BE(20);
          if (width > 0 && height > 0) return {width, height};
        }
      } finally {
        fs.closeSync(fd);
      }
    }
  } catch {
    // Fall back to default 16:9 dimensions if unreadable
  }
  return {width: 1920, height: 1080};
}

function buildProjectCaption(filename: string, index: number, projectLabel: string): {
  caption: string;
  alt: string;
} {
  const baseName = path.basename(filename, path.extname(filename));
  const lower = baseName.toLowerCase();
  const hasKeyword = CAPTION_KEYWORDS.some((kw) => lower.includes(kw));

  if (hasKeyword) {
    // Strip trailing short hash if present (e.g. _2d8e9369) and leading project prefix
    const cleaned = baseName
      .replace(/_[a-f0-9]{6,}$/i, '')
      .replace(/^(crm|tento|grs|visa|pomodor[oa])[-_]?/i, '')
      .replace(/[-_]+/g, ' ')
      .trim();

    let readable = cleaned
      ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase()
      : `Screenshot ${index + 1}`;

    if (/^admin\s+/i.test(readable)) {
      const rest = readable.replace(/^admin\s+/i, '').trim();
      readable = rest ? `Admin: ${rest.toLowerCase()}` : 'Admin';
    }

    return {
      caption: readable,
      alt: `${projectLabel} ${readable.toLowerCase()} screenshot`,
    };
  }

  const fallbackCaption = `Screenshot ${index + 1}`;
  return {
    caption: fallbackCaption,
    alt: `${projectLabel} ${fallbackCaption.toLowerCase()}`,
  };
}

function projectImagesManifestPlugin(): Plugin {
  const virtualId = 'virtual:project-images';
  const resolvedId = `\0${virtualId}`;

  return {
    name: 'project-images-manifest',
    resolveId(id) {
      if (id === virtualId) return resolvedId;
      return null;
    },
    load(id) {
      if (id !== resolvedId) return null;

      const projectsRoot = path.resolve(__dirname, 'public/projects');
      const manifest: Record<string, unknown> = {};

      if (fs.existsSync(projectsRoot)) {
        const folders = fs
          .readdirSync(projectsRoot, {withFileTypes: true})
          .filter((entry) => entry.isDirectory())
          .map((entry) => entry.name)
          .sort((a, b) => a.localeCompare(b, 'en'));

        for (const folder of folders) {
          const folderDir = path.join(projectsRoot, folder);
          const files = fs
            .readdirSync(folderDir, {withFileTypes: true})
            .filter(
              (entry) =>
                entry.isFile() &&
                IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()),
            )
            .map((entry) => entry.name)
            .sort((a, b) => a.localeCompare(b, 'en'));

          const projectLabel = PROJECT_ALT_LABELS[folder] ?? folder;
          const items = files.map((filename, idx) => {
            const {caption, alt} = buildProjectCaption(filename, idx, projectLabel);
            const {width, height} = readImageDimensions(path.join(folderDir, filename));
            return {
              path: `projects/${folder}/${filename}`,
              filename,
              caption,
              alt,
              width,
              height,
            };
          });

          const bookingIdx = items.findIndex((item) =>
            item.filename.toLowerCase().includes('booking'),
          );
          const dashboardIdx = items.findIndex((item) =>
            item.filename.toLowerCase().includes('dashboard'),
          );
          const timerMainIdx = items.findIndex((item) => {
            const lower = item.filename.toLowerCase();
            return lower.includes('timer') || lower.includes('main');
          });
          const coverIdx =
            bookingIdx >= 0
              ? bookingIdx
              : dashboardIdx >= 0
                ? dashboardIdx
                : timerMainIdx >= 0
                  ? timerMainIdx
                  : 0;
          const cover = items.length > 0 ? items[coverIdx] : null;
          const gallery = items.filter((_, idx) => idx !== coverIdx);

          manifest[folder] = {cover, gallery, all: items};
        }
      }

      return `export default ${JSON.stringify(manifest)};`;
    },
  };
}

export default defineConfig(() => {
  return {
    base: process.env.VITE_BASE_PATH || '/',
    plugins: [
      projectImagesManifestPlugin(),
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
