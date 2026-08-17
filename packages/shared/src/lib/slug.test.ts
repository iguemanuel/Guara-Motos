import { describe, expect, it, vi } from 'vitest';
import { ensureUniqueSlug, generateSlug, slugify } from './slug';

describe('slugify', () => {
  it('remove acentos e normaliza para minúsculas', () => {
    expect(slugify('São Paulo')).toBe('sao-paulo');
  });

  it('troca espaços e pontuação por hífen único', () => {
    expect(slugify('Honda CB 650R!')).toBe('honda-cb-650r');
  });

  it('remove hífens nas pontas', () => {
    expect(slugify('  --moto usada--  ')).toBe('moto-usada');
  });
});

describe('generateSlug', () => {
  it('combina marca, modelo e ano', () => {
    expect(generateSlug('Honda', 'CB 650R', 2021)).toBe('honda-cb-650r-2021');
  });

  it('ignora ano nulo', () => {
    expect(generateSlug('Honda', 'CB 650R', null)).toBe('honda-cb-650r');
  });
});

describe('ensureUniqueSlug', () => {
  it('retorna o slug base quando não há colisão', async () => {
    const exists = vi.fn().mockResolvedValue(false);
    await expect(ensureUniqueSlug('honda-cb-650r', exists)).resolves.toBe('honda-cb-650r');
  });

  it('adiciona sufixo numérico em caso de colisão', async () => {
    const exists = vi
      .fn()
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);

    await expect(ensureUniqueSlug('honda-cb-650r', exists)).resolves.toBe('honda-cb-650r-3');
    expect(exists).toHaveBeenNthCalledWith(1, 'honda-cb-650r');
    expect(exists).toHaveBeenNthCalledWith(2, 'honda-cb-650r-2');
    expect(exists).toHaveBeenNthCalledWith(3, 'honda-cb-650r-3');
  });
});
