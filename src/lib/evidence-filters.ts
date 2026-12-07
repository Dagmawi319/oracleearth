import type { ChangeEvent } from '@/lib/api/types';
export interface EvidenceFilters { region: string; category: string; status: string; source: string; search: string; start: string; end: string; }
export function filterEvidence(events: ChangeEvent[], filter: EvidenceFilters) {
 return events.filter(item => {
  const date=item.observed_at.slice(0,10);
  return (filter.region==='all'||item.region_id===filter.region) && (filter.category==='all'||item.category===filter.category) && (filter.status==='all'||item.status===filter.status) && (filter.source==='all'||item.satellite_source===filter.source) && (!filter.start||date>=filter.start) && (!filter.end||date<=filter.end) && `${item.id} ${item.location} ${item.category} ${item.summary??''}`.toLowerCase().includes(filter.search.trim().toLowerCase());
 });
}
