import { getCustomBrandName } from '@affine/i18n';

export const DEFAULT_SELF_HOSTED_SERVER_NAME = 'AFFiNE Self-hosted';

export function getSelfHostedServerName(serverName?: string | null) {
  const brandName = getCustomBrandName();
  if (brandName) {
    return serverName && serverName !== DEFAULT_SELF_HOSTED_SERVER_NAME
      ? serverName
      : brandName;
  }
  return serverName && serverName !== DEFAULT_SELF_HOSTED_SERVER_NAME
    ? `${DEFAULT_SELF_HOSTED_SERVER_NAME} (${serverName})`
    : DEFAULT_SELF_HOSTED_SERVER_NAME;
}
