import { describe, expect, it } from 'vitest';
import { filterEvidence, type EvidenceFilters } from '@/lib/evidence-filters';
import type { ChangeEvent } from '@/lib/api/types';
const filters:EvidenceFilters={region:'all',category:'all',status:'all',source:'all',search:'',start:'',end:''};
const events:ChangeEvent[]=[{id:'verified',region_id:'lake-tana',location:'Lake Tana',category:'water',status:'verified',observed_at:'2026-01-05',satellite_source:'Sentinel-2'},{id:'unreviewed',region_id:'addis-ababa',location:'Addis Ababa',category:'urban',status:'unreviewed',observed_at:'2026-02-05',satellite_source:'Landsat'}];
describe('Retrieved evidence filtering',()=>{
 it('keeps unreviewed analysis out of verified evidence',()=>{expect(filterEvidence(events,{...filters,status:'verified'}).map(item=>item.id)).toEqual(['verified']);});
 it('filters records by the selected pilot region',()=>{expect(filterEvidence(events,{...filters,region:'lake-tana'}).map(item=>item.id)).toEqual(['verified']);});
 it('restricts acquisition dates to the requested period',()=>{expect(filterEvidence(events,{...filters,start:'2026-02-01',end:'2026-02-28'}).map(item=>item.id)).toEqual(['unreviewed']);});
 it('filters by real source satellite metadata',()=>{expect(filterEvidence(events,{...filters,source:'Sentinel-2'}).map(item=>item.id)).toEqual(['verified']);});
 it('does not invent records for an empty backend response',()=>{expect(filterEvidence([],{...filters,status:'verified'})).toEqual([]);});
});
