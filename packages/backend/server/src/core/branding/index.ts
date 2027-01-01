import './config';

import { Global, Module } from '@nestjs/common';

import { BrandingController } from './controller';
import { BrandingService } from './service';

@Global()
@Module({
  providers: [BrandingService],
  controllers: [BrandingController],
  exports: [BrandingService],
})
export class BrandingModule {}

export { sendBrandImage } from './controller';
export { BrandingService, escapeHtml } from './service';
