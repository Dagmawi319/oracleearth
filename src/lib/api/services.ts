import { apiRequest } from './client';
import type { Region, SatelliteScene, AnalysisJob, AnalysisRequest, ChangeEvent, ChangeEvidence, Observation, CopilotResponse, Health, Report } from './types';
const query = (params: Record<string, string>) => `?${new URLSearchParams(params)}`;
export const healthService = { get: (base: string) => apiRequest<Health>(base, '/health') };
export const regionService = { list: (base: string) => apiRequest<Region[]>(base, '/regions') };
export const satelliteService = {
  scenes: (base: string, region_id: string) => apiRequest<SatelliteScene[]>(base, `/satellite/scenes${query({ region_id })}`),
  timeline: (base: string, region_id: string) => apiRequest<Observation[]>(base, `/timeline${query({ region_id })}`),
};
export const analysisService = {
  create: (base: string, request: AnalysisRequest) => apiRequest<AnalysisJob>(base, '/analysis/jobs', { method: 'POST', body: JSON.stringify(request) }),
  get: (base: string, id: string) => apiRequest<AnalysisJob>(base, `/analysis/jobs/${encodeURIComponent(id)}`),
};
export const changeEventService = {
  list: (base: string) => apiRequest<ChangeEvent[]>(base, '/events'),
  get: (base: string, id: string) => apiRequest<ChangeEvidence>(base, `/events/${encodeURIComponent(id)}`),
};
export const copilotService = { ask: (base: string, question: string, region_id: string, history: { role: string; content: string }[]) => apiRequest<CopilotResponse>(base, '/copilot/ask', { method: 'POST', body: JSON.stringify({ question, region_id, history }) }) };
export const reportService = { create: (base: string, request: { region_id: string; start_date: string; end_date: string; evidence_ids: string[] }) => apiRequest<Report>(base, '/reports', { method: 'POST', body: JSON.stringify(request) }) };
