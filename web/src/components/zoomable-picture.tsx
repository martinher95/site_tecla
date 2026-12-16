'use client';

import { Maximize2, X } from 'lucide-react';
import { useRef } from 'react';
import { Picture } from '@/components/picture';

export function ZoomablePicture({ file, alt, priority = false }: { file: string; alt: string; priority?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="relative block w-full cursor-zoom-in overflow-hidden rounded-lg"
      >
        <Picture file={file} alt={alt} sizes="(min-width: 1024px) 700px, 100vw" priority={priority} className="aspect-[4/3] w-full object-cover" />
        <span className="btn absolute right-3 bottom-3 bg-white text-navy">
          <Maximize2 aria-hidden className="size-5" />
          Ampliar foto
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={alt}
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className="m-auto max-w-[96vw] bg-transparent backdrop:bg-ink/90"
      >
        <Picture file={file} alt={alt} sizes="96vw" className="max-h-[90vh] w-auto max-w-full rounded-lg object-contain" />
        <button
          type="button"
          aria-label="Fechar foto ampliada"
          onClick={() => dialog.current?.close()}
          className="absolute top-3 right-3 grid size-12 place-items-center rounded-md bg-white text-navy"
        >
          <X aria-hidden />
        </button>
      </dialog>
    </>
  );
}
