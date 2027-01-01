import test from 'ava';

import { BrandingService } from '../service';

const PNG = `data:image/png;base64,${Buffer.from('png').toString('base64')}`;

const HTML = `<html><head><title>AFFiNE</title>
<link rel="icon" sizes="192x192" href="/favicon-192.png">
<link rel="shortcut icon" href="/favicon.ico?v=2">
<meta name="twitter:site" content="@AffineOfficial">
<meta property="og:title" content="AFFiNE: old">
<meta property="og:image" content="https://affine.pro/og.jpeg">
</head><body></body></html>`;

function create(branding: Partial<AppConfigSchema['branding']>) {
  return new BrandingService(
    {
      server: { path: '' },
      branding: {
        name: '',
        description: '',
        logo: '',
        logoDark: '',
        icon: '',
        hideVendorLinks: false,
        ...branding,
      },
    } as any,
    {
      requestBaseUrl: 'https://notes.example.com',
      baseUrl: 'https://notes.example.com',
    } as any
  );
}

let deploymentType: typeof env.DEPLOYMENT_TYPE;
test.before(() => {
  deploymentType = globalThis.env.DEPLOYMENT_TYPE;
  // @ts-expect-error override
  globalThis.env.DEPLOYMENT_TYPE = 'selfhosted';
});
test.after.always(() => {
  // @ts-expect-error override
  globalThis.env.DEPLOYMENT_TYPE = deploymentType;
});

test('leaves html untouched without branding', t => {
  const branding = create({});
  t.false(branding.enabled);
  t.is(branding.name, 'AFFiNE');
  t.is(branding.renderHtml(HTML), HTML);
});

test('applies and escapes the brand name', t => {
  const html = create({ name: 'A & "B" Notes' }).renderHtml(HTML);
  t.true(html.includes('<title>A &amp; &quot;B&quot; Notes</title>'));
  t.true(
    html.includes(
      '<meta name="env:brandName" content="A &amp; &quot;B&quot; Notes">'
    )
  );
  t.false(html.includes('AFFiNE'));
  t.false(html.includes('@AffineOfficial'));
});

test('falls back to the logo for icons', t => {
  const branding = create({ logo: PNG });
  const html = branding.renderHtml(HTML);
  const icon = branding.imagePath('icon');
  t.truthy(icon);
  t.is(html.split(`href="${icon}"`).length - 1, 2);
  t.true(html.includes(`content="https://notes.example.com${icon}"`));
  t.is(branding.image('icon')?.type, 'image/png');
});

test('ignores values that are not supported images', t => {
  t.is(create({ logo: 'https://example.com/a.png' }).image('logo'), null);
  t.is(create({ logo: 'data:text/html;base64,AAAA' }).image('logo'), null);
});

test('renders the manifest', t => {
  const manifest = create({ name: 'Acme', icon: PNG }).renderManifest({
    name: 'AFFiNE',
    start_url: '/',
    screenshots: [],
  });
  t.is(manifest.name, 'Acme');
  t.is(manifest.start_url, '/');
  t.false('screenshots' in manifest);
  t.is((manifest.icons as unknown[]).length, 2);
});
