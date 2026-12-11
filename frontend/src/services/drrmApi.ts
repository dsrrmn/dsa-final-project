import type { RoutedCenter } from '../types/evacuation';
import { apiFetch } from './api';

/** What the Java HotlineService sends for each hotline. */
export interface HotlineDto {
  id: string;
  name: string;
  number: string;
  agency: string;
}

/** Evacuation centers ranked by road distance. Dijkstra runs in the Java backend. */
export function fetchEvacuationCenters(lat: number, lng: number): Promise<RoutedCenter[]> {
  return apiFetch<RoutedCenter[]>(`/evacuation/centers?lat=${lat}&lng=${lng}`);
}

export function fetchHotlines(agency: string): Promise<HotlineDto[]> {
  return apiFetch<HotlineDto[]>(`/hotlines?agency=${encodeURIComponent(agency)}`);
}

export function searchHotlinesApi(query: string): Promise<HotlineDto[]> {
  return apiFetch<HotlineDto[]>(`/hotlines/search?q=${encodeURIComponent(query)}`);
}