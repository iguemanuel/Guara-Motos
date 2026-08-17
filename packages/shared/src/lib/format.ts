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
