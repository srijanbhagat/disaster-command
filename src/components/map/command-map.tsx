"use client";

import { useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polyline,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  incidentIcon,
  shelterIcon,
  hospitalIcon,
  rescueTeamIcon,
} from "./marker-icons";
import {
  incidents,
  shelters,
  hospitals,
  rescueTeams,
  evacuationRoutes,
} from "@/lib/mock-data";
import { formatNumber } from "@/lib/utils";
import type { Incident, Shelter, Hospital, RescueTeam } from "@/types";

function zoneRadius(incident: Incident): number {
  const base = 2500;
  const scaled = Math.sqrt(incident.affectedPopulation) * 35;
  return Math.max(base, scaled);
}

const severityZoneColor: Record<string, string> = {
  critical: "#EF4444",
  warning: "#F59E0B",
  advisory: "#2563EB",
  resolved: "#10B981",
};

const rescueTypeLabels: Record<RescueTeam["type"], string> = {
  "flood-rescue": "Flood rescue unit",
  medical: "Medical response team",
  fire: "Fire service unit",
  "search-and-rescue": "Search & rescue team",
  logistics: "Logistics convoy",
};

const statusLabels: Record<RescueTeam["status"], string> = {
  deployed: "Deployed",
  "en-route": "En route",
  standby: "Standby",
  returning: "Returning to base",
};

const REGION_PRESETS: Record<string, { lat: number; lng: number; zoom: number }> = {
  "all-india": { lat: 22.5, lng: 82.5, zoom: 5 },
  north: { lat: 30.2, lng: 78.5, zoom: 7 },
  "east-ne": { lat: 26.2, lng: 91.8, zoom: 7 },
  coastal: { lat: 20.2, lng: 85.8, zoom: 6.5 },
  "south-west": { lat: 11.8, lng: 76.2, zoom: 7 },
};

function FlyToRegion() {
  const map = useMap();
  const searchParams = useSearchParams();
  const regionParam = searchParams ? searchParams.get("region") : null;

  useEffect(() => {
    if (regionParam && REGION_PRESETS[regionParam]) {
      const preset = REGION_PRESETS[regionParam];
      map.flyTo([preset.lat, preset.lng], preset.zoom, { duration: 1.3 });
    }
  }, [regionParam, map]);

  return null;
}

interface CommandMapProps {
  layers: {
    incidents: boolean;
    shelters: boolean;
    hospitals: boolean;
    rescueTeams: boolean;
    evacuationRoutes: boolean;
  };
  focusedIncident?: Incident | null;
}

function FlyToIncident({ incident }: { incident: Incident | null | undefined }) {
  const map = useMap();
  useEffect(() => {
    if (incident) {
      map.flyTo([incident.lat, incident.lng], 9, { duration: 1.2 });
    }
  }, [incident, map]);
  return null;
}

export function CommandMap({ layers, focusedIncident }: CommandMapProps) {
  const center = useMemo<[number, number]>(() => [22.5, 82.5], []);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      // Leaflet stores _leaflet_id on the DOM node to track ownership.
      // Clearing it on unmount lets Strict Mode's remount initialize
      // cleanly instead of throwing "Map container already initialized".
      if (containerRef.current) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (containerRef.current as any)._leaflet_id = null;
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="h-full w-full">
      <MapContainer
        center={center}
        zoom={5}
        minZoom={4}
        scrollWheelZoom
        className="h-full w-full"
        zoomControl={true}
      >
        <TileLayer
          url={
            process.env.NEXT_PUBLIC_MAP_TILE_URL ||
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          }
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <FlyToIncident incident={focusedIncident} />
        <FlyToRegion />

        {layers.incidents &&
          incidents.map((incident) => (
            <Circle
              key={`zone-${incident.id}`}
              center={[incident.lat, incident.lng]}
              radius={zoneRadius(incident)}
              pathOptions={{
                color: severityZoneColor[incident.severity],
                weight: 1.5,
                fillColor: severityZoneColor[incident.severity],
                fillOpacity: 0.14,
                className:
                  incident.severity === "critical"
                    ? "emergency-zone-critical"
                    : incident.severity === "warning"
                      ? "emergency-zone-warning"
                      : "",
              }}
            />
          ))}

        {layers.incidents &&
          incidents.map((incident) => (
            <Marker
              key={incident.id}
              position={[incident.lat, incident.lng]}
              icon={incidentIcon(incident.severity)}
            >
              <Popup>
                <IncidentPopup incident={incident} />
              </Popup>
            </Marker>
          ))}

        {layers.shelters &&
          shelters.map((shelter) => (
            <Marker key={shelter.id} position={[shelter.lat, shelter.lng]} icon={shelterIcon()}>
              <Popup>
                <ShelterPopup shelter={shelter} />
              </Popup>
            </Marker>
          ))}

        {layers.hospitals &&
          hospitals.map((hospital) => (
            <Marker key={hospital.id} position={[hospital.lat, hospital.lng]} icon={hospitalIcon()}>
              <Popup>
                <HospitalPopup hospital={hospital} />
              </Popup>
            </Marker>
          ))}

        {layers.rescueTeams &&
          rescueTeams.map((team) => (
            <Marker
              key={team.id}
              position={[team.lat, team.lng]}
              icon={rescueTeamIcon(team.status)}
            >
              <Popup>
                <RescueTeamPopup team={team} />
              </Popup>
            </Marker>
          ))}

        {layers.evacuationRoutes &&
          evacuationRoutes.map((route) => (
            <Polyline
              key={route.id}
              positions={route.waypoints}
              pathOptions={{
                color:
                  route.status === "open"
                    ? "#10B981"
                    : route.status === "congested"
                      ? "#F59E0B"
                      : "#94A3B8",
                weight: 3.5,
                opacity: 0.85,
                dashArray: "10 8",
                className:
                  route.status === "open"
                    ? "evacuation-route-open"
                    : route.status === "congested"
                      ? "evacuation-route-congested"
                      : "",
              }}
            />
          ))}
      </MapContainer>
    </div>
  );
}

function IncidentPopup({ incident }: { incident: Incident }) {
  return (
    <div className="min-w-[220px] font-sans">
      <p className="text-xs font-semibold uppercase tracking-wide text-critical-600">
        {incident.severity}
      </p>
      <p className="mt-1 text-sm font-semibold text-ink">{incident.title}</p>
      <p className="mt-1 text-xs text-ink-muted">
        {incident.district}, {incident.region}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-ink-muted">{incident.description}</p>
      {incident.affectedPopulation > 0 && (
        <p className="mt-2 text-xs font-medium text-ink">
          {formatNumber(incident.affectedPopulation)} people affected
        </p>
      )}
    </div>
  );
}

function ShelterPopup({ shelter }: { shelter: Shelter }) {
  const occupancyPercent = Math.round((shelter.occupancy / shelter.capacity) * 100);
  return (
    <div className="min-w-[220px] font-sans">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent-600">Relief camp</p>
      <p className="mt-1 text-sm font-semibold text-ink">{shelter.name}</p>
      <p className="mt-1 text-xs text-ink-muted">{shelter.region}</p>
      <div className="mt-2">
        <div className="flex justify-between text-xs text-ink-muted">
          <span>Occupancy</span>
          <span className="font-medium text-ink">
            {formatNumber(shelter.occupancy)} / {formatNumber(shelter.capacity)} ({occupancyPercent}%)
          </span>
        </div>
        <div className="mt-1 h-1.5 w-full rounded-full bg-ink/10">
          <div
            className="h-1.5 rounded-full bg-accent-600"
            style={{ width: `${occupancyPercent}%` }}
          />
        </div>
      </div>
      <p className="mt-2 text-xs text-ink-muted">{shelter.resources.join(" · ")}</p>
    </div>
  );
}

function HospitalPopup({ hospital }: { hospital: Hospital }) {
  const occupancyPercent = Math.round((hospital.bedsOccupied / hospital.bedCapacity) * 100);
  return (
    <div className="min-w-[220px] font-sans">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#7C3AED]">Hospital</p>
      <p className="mt-1 text-sm font-semibold text-ink">{hospital.name}</p>
      <p className="mt-1 text-xs text-ink-muted">{hospital.region}</p>
      <div className="mt-2">
        <div className="flex justify-between text-xs text-ink-muted">
          <span>Bed occupancy</span>
          <span className="font-medium text-ink">
            {formatNumber(hospital.bedsOccupied)} / {formatNumber(hospital.bedCapacity)} ({occupancyPercent}%)
          </span>
        </div>
        <div className="mt-1 h-1.5 w-full rounded-full bg-ink/10">
          <div
            className={`h-1.5 rounded-full ${occupancyPercent >= 90
              ? "bg-critical-600"
              : occupancyPercent >= 75
                ? "bg-warning-600"
                : "bg-success-600"
              }`}
            style={{ width: `${Math.min(occupancyPercent, 100)}%` }}
          />
        </div>
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        {hospital.icuAvailable} ICU beds available ·{" "}
        {hospital.traumaReady ? "Trauma ready" : "Trauma unit offline"}
      </p>
    </div>
  );
}

function RescueTeamPopup({ team }: { team: RescueTeam }) {
  return (
    <div className="min-w-[220px] font-sans">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent-600">
        {rescueTypeLabels[team.type]}
      </p>
      <p className="mt-1 text-sm font-semibold text-ink">{team.name}</p>
      <p className="mt-2 text-xs text-ink-muted">
        Status: <span className="font-medium text-ink">{statusLabels[team.status]}</span>
      </p>
      <p className="mt-1 text-xs text-ink-muted">{team.personnel} personnel</p>
      {team.assignedIncidentId && (
        <p className="mt-1 text-xs text-ink-muted">
          Assigned to incident{" "}
          <span className="font-medium text-ink">{team.assignedIncidentId}</span>
        </p>
      )}
    </div>
  );
}