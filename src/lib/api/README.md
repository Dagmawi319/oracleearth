# Independent Python API integration

Set `VITE_API_BASE_URL` to your browser-reachable Flask API, or change the address for this session in Settings. The default is `http://127.0.0.1:5000/api/v1`. Configure Flask CORS for the frontend origin. Shared deployments require a reachable HTTPS API. No backend, processing engine, authentication or mock data is included.

All requests have a ten-second timeout. GET collection responses are JSON arrays; item responses are objects matching `types.ts`. `/health` returns `{ "status": "ok", "sources": [{ "name": "Sentinel-2", "connected": true }] }` (shape example, not a real observation). Accepted health states: `ok`, `healthy`, `connected`.

- `GET /regions`: Region[]; local pilot monitoring points remain visible when unavailable.
- `GET /satellite/scenes?region_id=…`: SatelliteScene[].
- `POST /analysis/jobs`: AnalysisRequest → AnalysisJob.
- `GET /analysis/jobs/:id`: AnalysisJob; polls every 3 seconds until completed or failed.
- `GET /events`: ChangeEvent[].
- `GET /events/:id`: ChangeEvidence.
- `GET /timeline?region_id=…`: Observation[].
- `POST /copilot/ask`: `{ question, region_id, history }` → `{ answer, citations }`.
- `POST /reports`: `{ region_id, start_date, end_date, evidence_ids }` → Report.

Imagery and report downloads must be HTTP(S) URLs accessible to the browser. Confidence values are displayed as returned, not converted to invented percentages. No measurements or observations are manufactured. The bundled Natural Earth cartographic map is explicitly not a dated satellite observation. NDVI, McFeeters NDWI and MNDWI formulas are separately defined and tested.

Latest-job history is not available through a collection endpoint in this planned contract; jobs are tracked after submission in the analysis workspace. Report polling/listing is likewise not specified; the report response must return a download URL when ready. Add authentication to the independent backend before exposing private research data.
