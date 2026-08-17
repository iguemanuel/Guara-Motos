import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatMileage, formatPrice, whatsappUrl } from './format';

describe('formatPrice', () => {
  it('retorna "Sob consulta" quando o preço é nulo', () => {
    expect(formatPrice(null)).toBe('Sob consulta');
  });

  it('formata em reais sem casas decimais', () => {
    const result = formatPrice(39900);
    expect(result).toMatch(/R\$\s?39\.900/);
  });
});

describe('formatMileage', () => {
  it('retorna travessão quando a quilometragem é nula', () => {
    expect(formatMileage(null)).toBe('—');
  });

  it('formata com separador de milhar e sufixo km', () => {
    expect(formatMileage(12400)).toBe('12.400 km');
  });
});

describe('whatsappUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('monta a URL do wa.me com o número, título e link do veículo', () => {
    vi.stubEnv('VITE_WHATSAPP_NUMBER', '5541999998888');

    const url = whatsappUrl('CB 650R 2021', 'https://exemplo.com/veiculos/cb-650r-2021');

    expect(url).toContain('https://wa.me/5541999998888?text=');
    expect(decodeURIComponent(url.split('text=')[1] ?? '')).toBe(
      'Olá! Tenho interesse na CB 650R 2021 — https://exemplo.com/veiculos/cb-650r-2021',
    );
  });
});
