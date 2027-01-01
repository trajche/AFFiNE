export interface MailBrand {
  name: string;
  homeUrl: string;
  logoUrl?: string;
}

let current: MailBrand | null = null;

export function setMailBrand(brand: MailBrand | null) {
  current = brand;
}

export function getMailBrand() {
  return current;
}

export function brandName() {
  return current?.name ?? 'AFFiNE';
}
