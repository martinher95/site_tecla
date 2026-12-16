'use client';

import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { track } from '@/lib/analytics';

const embedUrl =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3584.7543850772277!2d-48.80908848501281!3d-26.041591263706334!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94dc0379b77a5f3d%3A0x7f64625a4f503c9f!2sTecla%20Parque%20Industrial!5e0!3m2!1spt-BR!2sbr!4v1644446051511!5m2!1spt-BR!2sbr';

/** O Google Maps só é carregado quando o visitante pede. */
export function LocationMap() {
  const [visible, setVisible] = useState(false);

  if (visible) {
    return <iframe src={embedUrl} title="Mapa do Tecla Parque Industrial" allowFullScreen className="h-80 w-full rounded-lg border-0" />;
  }
  return (
    <button
      type="button"
      onClick={() => {
        setVisible(true);
        track('map_open');
      }}
      className="btn border border-navy text-navy hover:bg-white">
      <MapPin aria-hidden className="size-5" />
      Carregar mapa do Google
    </button>
  );
}
