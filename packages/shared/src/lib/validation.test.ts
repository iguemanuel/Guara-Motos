import { describe, expect, it } from 'vitest';
import { canPublish } from './validation';

const completeVehicle = {
  title: 'CB 650R 2021',
  brand: 'Honda',
  model: 'CB 650R',
  year: 2021,
  price: 39900,
};

describe('canPublish', () => {
  it('permite publicar com todos os campos e 4+ fotos', () => {
    expect(canPublish(completeVehicle, 4)).toEqual({ ok: true, errors: [] });
  });

  it('bloqueia com menos de 4 fotos', () => {
    const result = canPublish(completeVehicle, 3);
    expect(result.ok).toBe(false);
    expect(result.errors).toContain('São necessárias pelo menos 4 fotos.');
  });

  it('acumula uma mensagem por campo obrigatório faltando', () => {
    const result = canPublish({ ...completeVehicle, price: null, year: null }, 5);
    expect(result.ok).toBe(false);
    expect(result.errors).toEqual(
      expect.arrayContaining(['Ano é obrigatório.', 'Preço é obrigatório.']),
    );
    expect(result.errors).toHaveLength(2);
  });
});
