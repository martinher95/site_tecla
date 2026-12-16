/** Monta o link do WhatsApp. Retorna null quando a mensagem está vazia. */
export function whatsappUrl(number: string, message: string): string | null {
  const text = message.trim();
  return text ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : null;
}

export function propertyMessage(propertyName: string): string {
  return `Olá! Tenho interesse na locação do imóvel ${propertyName}. Podem me passar mais informações?`;
}
