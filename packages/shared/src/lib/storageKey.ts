function shortId(): string {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 8);
}

export function buildImageKey(vehicleId: string, sortOrder: number, extension = 'webp'): string {
  return `vehicles/${vehicleId}/${String(sortOrder)}-${shortId()}.${extension}`;
}
