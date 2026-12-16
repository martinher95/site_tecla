import type { Metadata } from 'next';
import manifest from '@/content/images.json';
import { site } from '@/content/site';

interface PageMetadata {
  title: string;
  description: string;
  path: string;
  imageFile?: keyof typeof manifest;
  /** Usa o título exatamente como informado, sem o nome do site. */
  absoluteTitle?: boolean;
}

export function pageMetadata({ title, description, path, imageFile = 'galpao1.jpeg', absoluteTitle }: PageMetadata): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: site.name,
      title,
      description,
      url: path,
      images: [{ url: `/img/${manifest[imageFile].name}-og.jpg`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image' },
  };
}
