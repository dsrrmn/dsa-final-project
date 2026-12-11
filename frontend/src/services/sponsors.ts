import { sponsorStyle, toDonationCategory, type DonatedItem, type Sponsor } from '../data/queue';
import { apiFetch, apiUrl } from './api';

/** One item as GET /api/sponsors returns it. */
export interface DonationItemDto {
  id?: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  /** Inventory item this donation is counted in (null = not linked yet). */
  inventoryItemId?: number | null;
}

/** One sponsor as GET /api/sponsors returns it. */
export interface SponsorDto {
  id?: number;
  /** Path of the uploaded logo under /api, e.g. "/sponsors/4/logo?v=1733...". Null = built-in logo. */
  logoUrl?: string | null;
  /** Short code that picks the logo, e.g. "dswd". */
  code?: string;
  name: string;
  description?: string;
  /** Older name for description; accepted too. */
  subtitle?: string;
  items: DonationItemDto[];
}


/** Code for a sponsor that has none: "Philippine Red Cross" -> "philippineredcross", with the known ones mapped. */
const KNOWN_NAMES: Record<string, string> = {
  dswd: 'dswd',
  philippineredcross: 'redcross',
  redcross: 'redcross',
  smfoundation: 'smfoundation',
};
const codeFromName = (name: string) => {
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  return KNOWN_NAMES[slug] ?? slug;
};

const toItem = (dto: DonationItemDto): DonatedItem => {
  return {
    name: dto.name,
    category: toDonationCategory(dto.category),
    quantity: Number(dto.quantity) || 0,
    unit: dto.unit ?? '',
  };
};

/** Sizes for an uploaded logo: fits inside the slot whatever its shape. */
const UPLOADED_LOGO_STYLE = {
  logoClass: 'mt-9 h-26 w-[80%]',
  popupLogoClass: 'mt-8 h-30 w-[80%]',
};

export const toSponsor = (dto: SponsorDto): Sponsor => {
  const id = dto.code?.trim().toLowerCase() || codeFromName(dto.name);
  const style = sponsorStyle(id, dto.name);
  return {
    id,
    dbId: dto.id,
    name: dto.name,
    description: dto.description ?? dto.subtitle ?? '',
    ...style,
    // An uploaded logo replaces the built-in one.
    ...(dto.logoUrl ? { logo: apiUrl(dto.logoUrl), logoAlt: dto.name, ...UPLOADED_LOGO_STYLE } : {}),
    items: (dto.items ?? []).map(toItem),
  };
};

/** GET /api/sponsors: every sponsor with its donated items. */
export async function fetchSponsors(signal?: AbortSignal): Promise<Sponsor[]> {
  const data = await apiFetch<SponsorDto[]>('/sponsors', { method: 'GET', signal });
  return data.map(toSponsor);
}

/** Body of POST /api/sponsors and PUT /api/sponsors/{code} (admin Manage Relief Sponsors & Donations). */
export interface SponsorInput {
  name: string;
  description: string;
  items: readonly DonatedItem[];
}

/** Adds a sponsor. Field errors come back as ApiError body { message, errors }. */
export async function createSponsor(input: SponsorInput): Promise<Sponsor> {
  return toSponsor(await apiFetch<SponsorDto>('/sponsors', { method: 'POST', body: JSON.stringify(input) }));
}

/** Replaces a sponsor's name, tagline and items. */
export async function updateSponsor(code: string, input: SponsorInput): Promise<Sponsor> {
  return toSponsor(await apiFetch<SponsorDto>(`/sponsors/${encodeURIComponent(code)}`, { method: 'PUT', body: JSON.stringify(input) }));
}

/** Removes a sponsor and its items. */
export const deleteSponsor = (code: string) => apiFetch<void>(`/sponsors/${encodeURIComponent(code)}`, { method: 'DELETE' });
