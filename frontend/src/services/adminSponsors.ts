import { apiFetch } from './api';
import type { SponsorDto } from './sponsors';

/** Item as the Manage Sponsors editor sends it. */
export interface SponsorItemInput {
  name: string;
  category: string;
  quantity: number;
  unit: string;
}

/** Sponsor categories follow Inventory > Items (see DONATION_CATEGORY_LABELS). */
export const SPONSOR_CATEGORIES = ['FOOD', 'BEVERAGES', 'MEDICAL', 'RESCUE_GEAR', 'MEDICINE', 'OTHERS'] as const;

/** An Inventory item a sponsor item can be (sponsor items must exist in Inventory > Items). */
export interface SponsorInventoryOption {
  id: number;
  name: string;
  unit: string;
  quantity: number;
  /** Sponsor category a donation of this item gets (from its Inventory category). */
  category: string;
}

export const fetchSponsorInventoryItems = (signal?: AbortSignal) =>
  apiFetch<SponsorInventoryOption[]>('/admin/sponsors/inventory-items', { method: 'GET', signal });

/** Same matching as the backend: ignore case and extra spaces. */
export const inventoryKey = (name: string) => name.trim().replace(/\s+/g, ' ').toLowerCase();

/** Every sponsor with its id, items and logo (same list the public pages use). */
export const fetchSponsorList = (signal?: AbortSignal) => apiFetch<SponsorDto[]>('/sponsors', { method: 'GET', signal });

export const createSponsor = (name: string, description: string) =>
  apiFetch<SponsorDto>('/admin/sponsors', { method: 'POST', body: JSON.stringify({ name, description }) });

export const updateSponsor = (id: number, name: string, description: string) =>
  apiFetch<SponsorDto>(`/admin/sponsors/${id}`, { method: 'PUT', body: JSON.stringify({ name, description }) });

export const deleteSponsor = (id: number) => apiFetch<void>(`/admin/sponsors/${id}`, { method: 'DELETE' });

/** Replaces the sponsor's whole item list. */
export const replaceSponsorItems = (id: number, items: SponsorItemInput[]) =>
  apiFetch<SponsorDto>(`/admin/sponsors/${id}/items`, { method: 'PUT', body: JSON.stringify(items) });

export function uploadSponsorLogo(id: number, file: File) {
  const data = new FormData();
  data.append('file', file);
  return apiFetch<SponsorDto>(`/admin/sponsors/${id}/logo`, { method: 'POST', body: data });
}

export const removeSponsorLogo = (id: number) => apiFetch<SponsorDto>(`/admin/sponsors/${id}/logo`, { method: 'DELETE' });
