/// <reference types="vite/client" />

declare module 'virtual:project-images' {
  export interface VirtualProjectImage {
    path: string;
    filename: string;
    caption: string;
    alt: string;
    width: number;
    height: number;
  }

  export interface VirtualProjectImageManifestEntry {
    cover: VirtualProjectImage | null;
    gallery: VirtualProjectImage[];
    all: VirtualProjectImage[];
  }

  const projectImagesManifest: Record<string, VirtualProjectImageManifestEntry>;
  export default projectImagesManifest;
}
