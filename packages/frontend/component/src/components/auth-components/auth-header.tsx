import clsx from 'clsx';
import type { FC } from 'react';

import {
  BrandLogo,
  BrandWordmark,
  getCustomBrandName,
  hasBrandWordmark,
} from '../brand-logo';
import { authHeaderWrapper } from './share.css';

export const AuthHeader: FC<{
  title: string;
  subTitle?: string;
  className?: string;
}> = ({ title, subTitle, className }) => {
  return (
    <div className={clsx(authHeaderWrapper, className)}>
      <BrandWordmark
        height={48}
        style={{ display: 'block', marginBottom: 20 }}
      />
      <p>
        {hasBrandWordmark() ? null : <BrandLogo className="logo" />}
        {title}
      </p>
      {/* the title already has the brand name */}
      <p>{subTitle === getCustomBrandName() ? null : subTitle}</p>
    </div>
  );
};
