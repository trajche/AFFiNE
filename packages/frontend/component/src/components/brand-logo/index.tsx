import { getBrandName } from '@affine/i18n';
import { Logo1Icon } from '@blocksuite/icons/rc';
import { useTheme } from 'next-themes';
import type { ComponentProps, CSSProperties } from 'react';

export { getBrandName, getCustomBrandName } from '@affine/i18n';

/** Square mark: the icon set by the server admin, or the AFFiNE logo. */
export const BrandLogo = ({
  width = '1em',
  height = '1em',
  ...props
}: ComponentProps<typeof Logo1Icon>) => {
  const url = environment.brandIconUrl;
  if (!url) {
    return <Logo1Icon width={width} height={height} {...props} />;
  }
  return (
    <img
      src={url}
      alt={getBrandName()}
      className={props.className}
      style={{
        width,
        height,
        fontSize: props.fontSize,
        objectFit: 'contain',
        ...props.style,
      }}
    />
  );
};

export const hasBrandWordmark = () =>
  !!(environment.brandLogoUrl || environment.brandLogoDarkUrl);

/** The logo set by the server admin in its own proportions, if there is one. */
export const BrandWordmark = ({
  height,
  className,
  style,
}: {
  height?: number;
  className?: string;
  style?: CSSProperties;
}) => {
  const { resolvedTheme } = useTheme();
  const { brandLogoUrl, brandLogoDarkUrl } = environment;
  const url =
    resolvedTheme === 'dark'
      ? brandLogoDarkUrl || brandLogoUrl
      : brandLogoUrl || brandLogoDarkUrl;
  if (!url) {
    return null;
  }
  return (
    <img
      src={url}
      alt={getBrandName()}
      className={className}
      style={{
        height,
        width: 'auto',
        maxWidth: '100%',
        objectFit: 'contain',
        objectPosition: 'left center',
        ...style,
      }}
    />
  );
};
