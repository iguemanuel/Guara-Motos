export function formatPrice(price: number | null): string {
  if (price === null) {
    return 'Sob consulta';
  }
  return price.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

export function formatMileage(mileage: number | null): string {
  if (mileage === null) {
    return '—';
  }
  return `${mileage.toLocaleString('pt-BR')} km`;
}

export function whatsappUrl(title: string, vehicleUrl: string): string {
  return whatsappMessageUrl(`Olá! Tenho interesse na ${title} — ${vehicleUrl}`);
}

export function whatsappMessageUrl(message: string): string {
  const number = import.meta.env.VITE_WHATSAPP_NUMBER;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

// Formata um número em dígitos puros (55DDDNNNNNNNNN) para exibição:
// +55 (42) 99923-3884. Se não bater o padrão esperado, devolve como veio.
export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const match = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(digits);
  if (!match) {
    return raw;
  }
  const [, ddd = '', prefix = '', suffix = ''] = match;
  return `+55 (${ddd}) ${prefix}-${suffix}`;
}
