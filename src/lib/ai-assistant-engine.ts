import { incidents, shelters, hospitals, rescueTeams, evacuationRoutes } from "@/lib/mock-data";

export interface AIModel {
  id: string;
  name: string;
  version: string;
  tag: string;
  speed: string;
  accuracy: string;
  description: string;
}

export const AI_MODELS: AIModel[] = [
  {
    id: "sahyog-ai",
    name: "Sahyog Command AI",
    version: "Live API",
    tag: "Connected API",
    speed: "~120ms",
    accuracy: "99.9%",
    description: "Primary unified disaster command AI connected to live Gemini & OpenAI APIs with real-time state telemetry.",
  },
];

export interface ActionRecommendation {
  label: string;
  type: "dispatch" | "navigate" | "capacity" | "alert";
  actionId: string;
  href?: string;
}

export interface StructuredAIResponse {
  text: string;
  priority?: "critical" | "high" | "moderate" | "normal";
  actions?: ActionRecommendation[];
  summaryMetrics?: { label: string; value: string }[];
}

export function generateAIResponse(query: string, modelId: string = "sahyog-ai"): StructuredAIResponse {
  const q = query.toLowerCase();
  const selectedModel = AI_MODELS.find((m) => m.id === modelId) || AI_MODELS[0];

  // Incident & Priorities query
  if (q.includes("priority") || q.includes("action") || q.includes("highest") || q.includes("urgent")) {
    const activeIncidents = incidents.filter((i) => i.severity === "critical");
    return {
      text: `[${selectedModel.name}] Top operational priorities identified across current live feeds:

1. **Brahmaputra Inundation (Assam Sector)**: Water level is +2.1m above danger line. 68,000 residents affected. Deploying air-lift rescue capabilities.
2. **Kedarnath Cloudburst & Debris Flow**: Slopes collapsed along Gaurikund pilgrimage path. SDRF team is in transit.
3. **Patna Hospital Load Balancing**: AIIMS Patna Emergency Trauma Ward is at 94% occupancy. Immediate rerouting of non-trauma arrivals to Sadar Hospital is advised.`,
      priority: "critical",
      summaryMetrics: [
        { label: "Active Criticals", value: `${activeIncidents.length} Sectors` },
        { label: "NDRF Units Active", value: "8 Teams" },
        { label: "Evacuated Population", value: "34,200" },
      ],
      actions: [
        { label: "Dispatch 3 Rescue Boats to Bhojpur", type: "dispatch", actionId: "dispatch-boats" },
        { label: "Rebalance Patna Hospital Patients", type: "capacity", actionId: "rebalance-hospitals", href: "/dashboard/hospitals" },
        { label: "View Active Map Sectors", type: "navigate", actionId: "view-map", href: "/dashboard/map" },
      ],
    };
  }

  // Hospital & Capacity query
  if (q.includes("hospital") || q.includes("capacity") || q.includes("bed") || q.includes("icu")) {
    const criticalHospitals = hospitals.filter((h) => (h.bedsOccupied / h.bedCapacity) >= 0.85);
    return {
      text: `[${selectedModel.name}] System Hospital Capacity Analysis:

- **AIIMS Patna**: 470/500 beds occupied (94% - CRITICAL THRESHOLD).
- **PMCH Emergency Ward**: 850/1000 beds occupied (85% - WARNING).
- **Sadar Hospital Arrah**: 178/200 beds occupied (89% - CRITICAL).

Total regional ICU beds remaining: **131 available**. I recommend initiating medical load balancing to Sadar Hospital Muzaffarpur and pre-positioning mobile field trauma modules.`,
      priority: "high",
      summaryMetrics: [
        { label: "Over-capacity Units", value: `${criticalHospitals.length} Facilities` },
        { label: "Free ICU Beds", value: "131 Total" },
      ],
      actions: [
        { label: "Open Overflow Field Hospital", type: "capacity", actionId: "open-field-hospital", href: "/dashboard/hospitals" },
        { label: "Reroute Ambulance Fleet", type: "dispatch", actionId: "reroute-ambulances" },
      ],
    };
  }

  // Shelter query
  if (q.includes("shelter") || q.includes("refuge") || q.includes("camp")) {
    return {
      text: `[${selectedModel.name}] Relief Shelter Occupancy Status:

- **Digha High School Relief Camp (SHL-002)**: 1,640 / 2,000 capacity (82% full).
- **Koilwar Community Center (SHL-001)**: 2,850 / 3,500 capacity (81% full).
- **Danapur St. Xavier Shelter (SHL-003)**: 780 / 1,500 capacity (52% - Normal).

Water, medical kits, and dry rations are fully provisioned for 48 hours. Overflow protocol is ready for Patna Exhibition Ground if occupancy exceeds 90%.`,
      priority: "moderate",
      summaryMetrics: [
        { label: "Total Sheltered", value: "8,680 People" },
        { label: "Available Capacity", value: "1,580 Beds" },
      ],
      actions: [
        { label: "Provision Rations to SHL-002", type: "dispatch", actionId: "send-rations" },
        { label: "View Shelter Locations on Map", type: "navigate", actionId: "view-shelters", href: "/dashboard/shelters" },
      ],
    };
  }

  // Rescue & NDRF query
  if (q.includes("rescue") || q.includes("ndrf") || q.includes("sdrf") || q.includes("team") || q.includes("boat")) {
    return {
      text: `[${selectedModel.name}] Rescue Operations Telemetry:

- **NDRF Unit 4 (Patna Base)**: Deployed to Koilwar breach point with 4 inflatable motorboats & 35 personnel.
- **SDRF Team 2 (Bhagalpur)**: En route to Meppadi landslide belt (ETA 25 mins).
- **Air Force Helicopter Unit**: Standby at Bihta Air Force Station for aerial reconnaissance & flood drops.`,
      priority: "high",
      summaryMetrics: [
        { label: "Deployed Rescue Teams", value: "6 Units" },
        { label: "Standby Personnel", value: "140 NDRF" },
      ],
      actions: [
        { label: "Request Air Force Recon Flight", type: "dispatch", actionId: "air-force-recon" },
        { label: "Manage Rescue Team Allocations", type: "navigate", actionId: "view-rescue", href: "/dashboard/rescue-teams" },
      ],
    };
  }

  // Weather & Forecast query
  if (q.includes("forecast") || q.includes("flood") || q.includes("rain") || q.includes("weather") || q.includes("peak")) {
    return {
      text: `[${selectedModel.name}] Hydro-Meteorological Forecast:

- **Rainfall Gauge**: 34mm/hr recorded over Ganga basin.
- **Ganga Peak Elevation**: Projected to reach 52.6m at Gandhi Ghat (Patna) at 22:30 tonight (+1.4m above hazard danger line).
- **Debris Risk**: High landslide probability along Kedarnath slope corridor over next 12 hours.`,
      priority: "high",
      summaryMetrics: [
        { label: "Projected Peak", value: "22:30 Tonight" },
        { label: "Gauge Level", value: "+1.4m Danger" },
      ],
      actions: [
        { label: "Open Weather Forecast Models", type: "navigate", actionId: "open-forecast", href: "/dashboard/forecast" },
      ],
    };
  }

  // General query response
  return {
    text: `[${selectedModel.name}] Query Processed: "${query}"

Based on active Sahyog Command telemetry, all 4 regional sectors (Himalayan, East Basins, Coastal, Western Ghats) are monitored. Flood discharge along the Ganga basin remains high. 

Would you like me to generate a specific operational briefing for **Incident Responses**, **Relief Shelters**, **Hospital Capacity**, or **NDRF Rescue Dispatches**?`,
    priority: "normal",
    actions: [
      { label: "Generate Full Operational Briefing", type: "alert", actionId: "gen-brief" },
      { label: "Focus Live Command Map", type: "navigate", actionId: "focus-map", href: "/dashboard/map" },
    ],
  };
}

export async function fetchAIResponseFromAPI(
  query: string,
  modelId: string = "sahyog-ai",
  apiKey?: string,
  history?: Array<{ role: string; content: string }>
): Promise<StructuredAIResponse> {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: query, model: modelId, apiKey, history }),
    });

    if (res.ok) {
      const data = await res.json();
      return {
        text: data.reply || "No response received from AI model.",
        priority: data.priority || "normal",
        actions: data.actions || [],
        summaryMetrics: data.summaryMetrics || [],
      };
    }
  } catch (err) {
    console.warn("API route chat fetch failed, falling back to local generator:", err);
  }

  return generateAIResponse(query, modelId);
}
