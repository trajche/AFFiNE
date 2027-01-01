import { z } from 'zod';

import { defineModuleConfig } from '../../base';
import { parseImageDataUrl } from './image';

declare global {
  interface AppConfigSchema {
    branding: {
      name: string;
      description: string;
      logo: string;
      logoDark: string;
      icon: string;
      hideVendorLinks: boolean;
    };
  }
}

const MAX_IMAGE_BYTES = 512 * 1024;

const imageShape = z.string().superRefine((value, ctx) => {
  if (!value) {
    return;
  }
  const image = parseImageDataUrl(value);
  if (!image) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Must be a PNG, JPEG, WebP, SVG or ICO image as a data URL',
    });
  } else if (image.body.length > MAX_IMAGE_BYTES) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Image must be 512 KB or smaller',
    });
  }
});

defineModuleConfig('branding', {
  name: {
    desc: 'Product name shown instead of "AFFiNE" in the web app, admin panel, emails and link previews. Leave empty for the default.',
    default: '',
    shape: z
      .string()
      .max(64)
      // the name ends up in translation templates, keep their syntax out
      .regex(/^[^<>{}$\r\n]*$/, 'Must not contain < > { } $ or line breaks'),
  },
  description: {
    desc: 'Short description used in link previews and the installed web app.',
    default: '',
    shape: z.string().max(300),
  },
  logo: {
    desc: 'Logo shown on the sign-in page and in emails. Wide images work too. Use PNG, many email apps do not show SVG.',
    default: '',
    shape: imageShape,
  },
  logoDark: {
    desc: 'Logo for the dark theme. Uses the logo when empty.',
    default: '',
    shape: imageShape,
  },
  icon: {
    desc: 'Square icon for the browser tab, home screen and small spots in the app. Uses the logo when empty. PNG, 512x512 recommended.',
    default: '',
    shape: imageShape,
  },
  hideVendorLinks: {
    desc: 'Hide links to the AFFiNE website, blog, community and app downloads.',
    default: false,
  },
});
