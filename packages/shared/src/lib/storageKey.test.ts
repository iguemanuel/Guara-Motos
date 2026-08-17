import { describe, expect, it } from 'vitest';
import { buildImageKey } from './storageKey';

describe('buildImageKey', () => {
  it('segue a convenção vehicles/{id}/{ordem}-{uuid curto}.webp', () => {
    const key = buildImageKey('123e4567-e89b-12d3-a456-426614174000', 0);
    expect(key).toMatch(
      /^vehicles\/123e4567-e89b-12d3-a456-426614174000\/0-[0-9a-f]{8}\.webp$/,
    );
  });

  it('aceita extensão customizada', () => {
    const key = buildImageKey('veiculo-1', 2, 'jpg');
    expect(key).toMatch(/^vehicles\/veiculo-1\/2-[0-9a-f]{8}\.jpg$/);
  });

  it('gera sufixos diferentes a cada chamada', () => {
    const first = buildImageKey('veiculo-1', 0);
    const second = buildImageKey('veiculo-1', 0);
    expect(first).not.toBe(second);
  });
});
