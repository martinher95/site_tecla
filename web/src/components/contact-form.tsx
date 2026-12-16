'use client';

import { useState, type SubmitEvent } from 'react';
import { site } from '@/content/site';
import { track } from '@/lib/analytics';
import { whatsappUrl } from '@/lib/whatsapp';

export function ContactForm() {
  const [message, setMessage] = useState('');
  const [invalid, setInvalid] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = whatsappUrl(site.phones.realEstate.number, message);
    setInvalid(!url);
    if (!url) return;
    track('whatsapp_click', { position: 'formulario' });
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-lg bg-white p-6 text-ink">
      <label htmlFor="mensagem" className="text-lg font-semibold">Conte o que sua operação precisa</label>
      <p id="mensagem-ajuda" className="mt-1 text-steel">A mensagem abre no seu WhatsApp para você revisar e enviar.</p>
      <textarea
        id="mensagem"
        rows={4}
        value={message}
        onChange={(event) => {
          setMessage(event.target.value);
          setInvalid(false);
        }}
        aria-invalid={invalid}
        aria-describedby={invalid ? 'mensagem-erro' : 'mensagem-ajuda'}
        placeholder="Ex.: procuro um galpão com doca, a partir de 500 m²"
        className="mt-4 w-full rounded-md border border-steel p-3 placeholder:text-steel"
      />
      {invalid && <p id="mensagem-erro" role="alert" className="mt-2 font-medium text-red-700">Escreva uma mensagem antes de continuar.</p>}
      <button type="submit" className="btn mt-4 w-full bg-whats text-white hover:bg-[#0c5a2f]">Continuar no WhatsApp</button>
    </form>
  );
}
