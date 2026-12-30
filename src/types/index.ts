/**
 * Core domain types shared across the Disaster Response Command
 * Intelligence Platform. Centralizing these keeps incident, resource,
 * and forecast shapes consistent between the dashboard, map, and
 * AI assistant modules.
 */

export type SeverityLevel = "critical" | "warning" | "advisory" | "resolved";

export type DisasterType =
  | "flood"
  | "earthquake"
  | "cyclone"
  | "wildfire"
  | "landslide"
  | "heatwave"
  | "drought";

export interface Incident {
  id: string;
  title: string;
  type: DisasterType;
  severity: SeverityLevel;
  region: string;
  district: string;
  lat: number;
  lng: number;
  affectedPopulation: number;
  reportedAt: string; // ISO timestamp
  status: "active" | "monitoring" | "contained" | "resolved";
  description: string;
}

export interface Shelter {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  capacity: number;
  occupancy: number;
  resources: string[];
}

export interface Hospital {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  bedCapacity: number;
  bedsOccupied: number;
  icuAvailable: number;
  traumaReady: boolean;
}

export interface RescueTeam {
  id: string;
  name: string;
  type: "flood-rescue" | "medical" | "fire" | "search-and-rescue" | "logistics";
  lat: number;
  lng: number;
  status: "deployed" | "en-route" | "standby" | "returning";
  personnel: number;
  assignedIncidentId?: string;
}

export interface EvacuationRoute {
  id: string;
  name: string;
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  waypoints: [number, number][];
  status: "open" | "congested" | "closed";
}

export interface ForecastPoint {
  timestamp: string;
  floodRisk: number; // 0-100
  rainfallMm: number;
  windSpeedKph: number;
}

export interface ResourceAllocation {
  category: string;
  deployed: number;
  available: number;
  total: number;
}

export interface TimelineStage {
  id: string;
  label: string;
  description: string;
  status: "complete" | "active" | "pending";
  timestamp?: string;
}

export interface AssistantInsight {
  id: string;
  kind: "alert" | "recommendation" | "forecast" | "status";
  title: string;
  detail: string;
  severity?: SeverityLevel;
  timestamp: string;
}

export interface AssistantMessage {
  id: string;
  role: "assistant" | "operator";
  content: string;
  timestamp: string;
}

export interface KpiMetric {
  id: string;
  label: string;
  value: number;
  unit?: string;
  delta?: number;
  trend?: "up" | "down" | "flat";
}
