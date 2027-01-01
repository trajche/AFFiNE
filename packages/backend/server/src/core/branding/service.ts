import { Injectable } from '@nestjs/common';

import { Config, OnEvent, URLHelper } from '../../base';
import { setMailBrand } from '../../mails/brand';
import { type BrandImage, parseImageDataUrl } from './image';

const DEFAULT_NAME = 'AFFiNE';

export type BrandImageKind = 'logo' | 'logoDark' | 'icon';

export function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

@Injectable()
export class BrandingService {
  // parsed images, keyed by the configured data url
  readonly #images = new Map<
    BrandImageKind,
    { source: string; image: BrandImage | null }
  >();

  constructor(
    private readonly config: Config,
    private readonly url: URLHelper
  ) {}

  /** Branding only applies to self-hosted servers. */
  private get settings() {
    return env.selfhosted ? this.config.branding : undefined;
  }

  get customName() {
    return this.settings?.name.trim() ?? '';
  }

  get name() {
    return this.customName || DEFAULT_NAME;
  }

  get description() {
    return this.settings?.description.trim() ?? '';
  }

  get hideVendorLinks() {
    return this.settings?.hideVendorLinks ?? false;
  }

  get enabled() {
    return !!(
      this.customName ||
      this.description ||
      this.image('logo') ||
      this.image('logoDark') ||
      this.image('icon') ||
      this.hideVendorLinks
    );
  }

  image(kind: BrandImageKind): BrandImage | null {
    const settings = this.settings;
    const source = settings?.[kind] || settings?.logo || '';
    const cached = this.#images.get(kind);
    if (cached?.source === source) {
      return cached.image;
    }
    const image = source ? parseImageDataUrl(source) : null;
    this.#images.set(kind, { source, image });
    return image;
  }

  /** Path of a brand image. The hash makes browsers refetch it on change. */
  imagePath(kind: BrandImageKind) {
    const image = this.image(kind);
    return image
      ? `${this.config.server.path}/api/branding/${kind}?v=${image.hash}`
      : null;
  }

  imageUrl(kind: BrandImageKind) {
    const path = this.imagePath(kind);
    return path ? new URL(path, this.url.requestBaseUrl).toString() : null;
  }

  /** Read by `setupGlobal()` of the web and admin apps. */
  get envMeta(): Record<string, string | boolean> {
    const brandLogoUrl = this.imagePath('logo');
    const brandLogoDarkUrl = this.imagePath('logoDark');
    const brandIconUrl = this.imagePath('icon');
    return {
      ...(this.customName ? { brandName: this.customName } : {}),
      ...(brandLogoUrl ? { brandLogoUrl } : {}),
      ...(brandLogoDarkUrl ? { brandLogoDarkUrl } : {}),
      ...(brandIconUrl ? { brandIconUrl } : {}),
      ...(this.hideVendorLinks ? { hideVendorLinks: true } : {}),
    };
  }

  /** Applies the branding to a prebuilt `selfhost.html`. */
  renderHtml(html: string): string {
    if (!this.enabled) {
      return html;
    }

    const setMeta = (names: string[], content: string) => {
      const value = escapeHtml(content);
      html = html.replace(
        new RegExp(
          `(<meta (?:name|property)="(?:${names.join('|')})" content=")[^"]*`,
          'g'
        ),
        (_, prefix: string) => prefix + value
      );
    };

    if (this.customName) {
      const title = escapeHtml(this.customName);
      html = html
        .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
        .replace(/\s*<meta name="twitter:site"[^>]*>/, '');
      setMeta(['twitter:title', 'og:title'], this.customName);
      setMeta(['twitter:url', 'og:url'], this.url.requestBaseUrl);
    }
    if (this.customName || this.description) {
      setMeta(
        ['description', 'twitter:description', 'og:description'],
        this.description
      );
    }
    const preview = this.imageUrl('icon');
    if (preview) {
      setMeta(['twitter:image', 'og:image'], preview);
      setMeta(['twitter:card'], 'summary');
    }
    html = this.renderIconLinks(html);

    const meta = Object.entries(this.envMeta)
      .map(
        ([key, value]) =>
          `<meta name="env:${key}" content="${escapeHtml(String(value))}">`
      )
      .join('');
    return html.replace('</head>', () => `${meta}</head>`);
  }

  renderIconLinks(html: string): string {
    const icon = this.imagePath('icon');
    return icon
      ? html.replace(
          /(<link rel="(?:apple-touch-icon|icon|shortcut icon)"[^>]* href=")[^"]*/g,
          (_, prefix: string) => prefix + escapeHtml(icon)
        )
      : html;
  }

  renderManifest(manifest: Record<string, unknown>): Record<string, unknown> {
    const icon = this.image('icon');
    const next = { ...manifest };
    if (this.customName) {
      next.name = this.customName;
      next.short_name = this.customName;
      next.description = this.description;
      // screenshots show the default branding
      delete next.screenshots;
    } else if (this.description) {
      next.description = this.description;
    }
    if (icon) {
      next.icons = [
        { src: this.imagePath('icon'), type: icon.type, sizes: '192x192' },
        { src: this.imagePath('icon'), type: icon.type, sizes: '512x512' },
      ];
    }
    return next;
  }

  @OnEvent('config.init')
  onConfigInit() {
    this.updateMailBrand();
  }

  @OnEvent('config.changed')
  onConfigChanged({ updates }: Events['config.changed']) {
    if ('branding' in updates || 'server' in updates) {
      this.updateMailBrand();
    }
  }

  private updateMailBrand() {
    const logo = this.imagePath('logo');
    setMailBrand(
      this.customName
        ? {
            name: this.customName,
            homeUrl: this.url.baseUrl,
            logoUrl: logo
              ? new URL(logo, this.url.baseUrl).toString()
              : undefined,
          }
        : null
    );
  }
}
