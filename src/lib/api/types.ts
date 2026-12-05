export type { Region } from '../regions';
export interface SatelliteScene {
  id: string; source: string; acquired_at: string; region_id: string;
  image_url?: string; cloud_cover?: number; processing_level?: string;
}
export interface Observation extends SatelliteScene { uncertainty?: string; }
export type AnalysisCategory = 'urban' | 'vegetation' | 'water' | 'land-cover';
export interface AnalysisRequest { region_id: string; start_date: string; end_date: string; source: string; analysis_type: AnalysisCategory; }
export interface AnalysisJob {
  id: string; status: 'queued' | 'processing' | 'completed' | 'failed';
  region_id: string; analysis_type: AnalysisCategory; created_at: string;
  progress?: number; evidence_ids?: string[]; before_image_url?: string; after_image_url?: string;
  series?: { date: string; value: number; metric?: string }[]; unit?: string; error?: string;
  summary?: string; confidence?: number; uncertainty?: string; source?: string; processing_level?: string; cloud_cover?: number;
}
export interface ChangeEvent {
  id: string; region_id: string; location: string; category: string;
  status: 'verified' | 'unreviewed'; observed_at: string; summary?: string;
  satellite_source?: string; confidence?: number; priority?: 'standard' | 'high';
}
export interface ChangeEvidence extends ChangeEvent {
  observation_dates?: string[]; satellite_source?: string; scene_ids?: string[];
  measurements?: { name: string; value: number; unit: string }[];
  extent?: string; confidence?: number; uncertainty?: string; processing_method?: string;
  model_version?: string; image_urls?: string[]; raster_references?: string[];
}
export interface Citation { id: string; label: string; event_id?: string; source?: string; }
export interface CopilotMessage { id: string; role: 'user' | 'assistant'; content: string; citations?: Citation[]; }
export interface CopilotResponse { answer: string; citations: Citation[]; }
export interface Health { status: string; sources?: { name: string; connected: boolean }[]; version?: string; active_jobs?: number; }
export interface Report { id: string; title: string; region_id: string; start_date: string; end_date: string; status: string; evidence_ids?: string[]; download_url?: string; }
