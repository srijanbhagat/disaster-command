import L from "leaflet";

/**
 * Marker color tokens aligned with the platform's status palette.
 * Kept centralized so map markers, legends, and popups stay in sync.
 */
export const markerColors = {
  critical: "#EF4444",
  warning: "#F59E0B",
  success: "#10B981",
  accent: "#2563EB",
  neutral: "#64748B",
} as const;

export type MarkerKind = "incident" | "shelter" | "hospital" | "rescue-team";

interface DivIconOptions {
  color: string;
  /** Lucide-style inline SVG path content rendered inside the marker. */
  iconSvg: string;
  /** Whether to render the pulsing ring animation around the marker (for active incidents). */
  pulse?: boolean;
  size?: number;
}

/**
 * Builds a Leaflet divIcon with a glass-style circular badge, an inline
 * SVG glyph, and an optional pulsing ring — replacing default Leaflet
 * pin images with markers that match the platform's design language.
 */
export function createDivIcon({ color, iconSvg, pulse = false, size = 32 }: DivIconOptions): L.DivIcon {
  const pulseRing = pulse
    ? `<span style="
        position:absolute; inset:-6px; border-radius:9999px;
        border:2px solid ${color}; opacity:0.6;
        animation: mapPulse 2.4s cubic-bezier(0.4,0,0.6,1) infinite;
      "></span>`
    : "";

  const html = `
    <div style="position:relative; width:${size}px; height:${size}px;">
      ${pulseRing}
      <div style="
        position:relative; width:${size}px; height:${size}px; border-radius:9999px;
        background:${color}; display:flex; align-items:center; justify-content:center;
        box-shadow: 0 4px 12px -2px ${color}66, 0 0 0 3px rgba(255,255,255,0.85);
      ">
        <svg width="${size * 0.5}" height="${size * 0.5}" viewBox="0 0 24 24" fill="none"
             stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          ${iconSvg}
        </svg>
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

// Inline SVG path fragments mirroring lucide-react icons used elsewhere
// in the platform, kept as raw markup since react-leaflet markers render
// outside the React tree.
const iconPaths = {
  alert: `<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/>`,
  tent: `<path d="M3.5 21 14 3"/><path d="M20.5 21 10 3"/><path d="M15.5 21 12 15l-3.5 6"/><path d="M2 21h20"/>`,
  cross: `<path d="M18 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M8 18v2a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2"/><rect width="20" height="12" x="2" y="6" rx="2"/><path d="M12 10v4"/><path d="M10 12h4"/>`,
  lifebuoy: `<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.93" x2="9.17" y1="4.93" y2="9.17"/><line x1="14.83" x2="19.07" y1="14.83" y2="19.07"/><line x1="14.83" x2="19.07" y1="9.17" y2="4.93"/><line x1="14.83" x2="18.36" y1="9.17" y2="5.64"/><line x1="4.93" x2="9.17" y1="19.07" y2="14.83"/>`,
};

/** Pre-built icon for an active/critical incident marker (pulsing). */
export function incidentIcon(severity: "critical" | "warning" | "advisory" | "resolved") {
  const color =
    severity === "critical"
      ? markerColors.critical
      : severity === "warning"
      ? markerColors.warning
      : severity === "resolved"
      ? markerColors.success
      : markerColors.accent;

  return createDivIcon({
    color,
    iconSvg: iconPaths.alert,
    pulse: severity === "critical",
    size: 34,
  });
}

/** Pre-built icon for a relief shelter / camp marker. */
export function shelterIcon() {
  return createDivIcon({ color: markerColors.accent, iconSvg: iconPaths.tent, size: 28 });
}

/** Pre-built icon for a hospital marker. */
export function hospitalIcon() {
  return createDivIcon({ color: "#7C3AED", iconSvg: iconPaths.cross, size: 28 });
}

/** Pre-built icon for a rescue team marker, colored by deployment status. */
export function rescueTeamIcon(status: "deployed" | "en-route" | "standby" | "returning") {
  const color =
    status === "deployed"
      ? markerColors.critical
      : status === "en-route"
      ? markerColors.warning
      : status === "returning"
      ? markerColors.accent
      : markerColors.neutral;

  return createDivIcon({
    color,
    iconSvg: iconPaths.lifebuoy,
    pulse: status === "deployed",
    size: 28,
  });
}
