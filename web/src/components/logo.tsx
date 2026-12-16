import { site } from '@/content/site';

export function Logo() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/img/logo.webp" alt={site.name} width={400} height={131} className="h-11 w-auto" />
  );
}
