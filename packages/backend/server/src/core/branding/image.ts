import { createHash } from 'node:crypto';

export interface BrandImage {
  type: string;
  body: Buffer;
  hash: string;
}

const DATA_URL =
  /^data:(image\/(?:png|jpeg|webp|svg\+xml|x-icon|vnd\.microsoft\.icon));base64,([A-Za-z0-9+/]+={0,2})$/;

export function parseImageDataUrl(value: string): BrandImage | null {
  const match = DATA_URL.exec(value);
  if (!match) {
    return null;
  }
  const body = Buffer.from(match[2], 'base64');
  return {
    type: match[1],
    body,
    hash: createHash('sha256').update(body).digest('hex').slice(0, 12),
  };
}
