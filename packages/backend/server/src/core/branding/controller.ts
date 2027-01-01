import { Controller, Get, Param, Res } from '@nestjs/common';
import type { Response } from 'express';

import { Public } from '../auth/guard';
import type { BrandImage } from './image';
import { BrandingService } from './service';

export function sendBrandImage(
  res: Response,
  image: BrandImage,
  cacheControl: string
) {
  res.setHeader('Content-Type', image.type);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // an SVG opened directly must not run scripts on this origin
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox"
  );
  res.send(image.body);
}

@Controller('/api/branding')
export class BrandingController {
  constructor(private readonly branding: BrandingService) {}

  @Public()
  @Get('/:kind')
  image(@Param('kind') kind: string, @Res() res: Response) {
    const image =
      kind === 'logo' || kind === 'logoDark' || kind === 'icon'
        ? this.branding.image(kind)
        : null;
    if (!image) {
      res.status(404).end();
      return;
    }
    sendBrandImage(res, image, 'public, max-age=86400');
  }
}
