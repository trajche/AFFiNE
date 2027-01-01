const DEFAULT_BRAND_NAME = 'AFFiNE';

/**
 * Texts that really are about AFFiNE: its plans and legal terms, and its
 * desktop and mobile apps, which keep their own name on a white-labelled server.
 */
const KEEP_KEYS =
  /^com\.affine\.(payment|aboutAFFiNE|auth\.open\.affine|auth\.sign\.message|open-in-app|setting\.appearance\.open-in-app|banner\.content|tray|mobile\.setting|import\.(affine-workspace-data|snapshot|dotaffinefile))/;
const BRAND =
  /AFFiNE(?: Cloud)?(?! (?:Pro|Team)\b)(?!\.Pro)(?! (?:desktop |mobile )?(?:app|[Cc]lient)\b)/g;

/** Name set by the server admin, or an empty string. */
export function getCustomBrandName(): string {
  return globalThis.environment?.brandName ?? '';
}

export function getBrandName(): string {
  return getCustomBrandName() || DEFAULT_BRAND_NAME;
}

export function applyBrandName<T extends object>(
  resource: T,
  name = getCustomBrandName()
): T {
  if (!name) {
    return resource;
  }
  return Object.fromEntries(
    Object.entries(resource).map(([key, value]) => [
      key,
      typeof value === 'string' && !KEEP_KEYS.test(key)
        ? value.replace(BRAND, () => name)
        : value,
    ])
  ) as T;
}
