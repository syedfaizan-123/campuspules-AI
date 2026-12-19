"use client";

import { useEffect, useRef, useState } from "react";

import type { MapIssue } from "@/components/issues/issue-map";

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

const CAMPUS_CENTER: google.maps.LatLngLiteral = { lat: 14.4517, lng: 75.9175 };

/**
 * Approximate building offsets around the UBDT campus centre. Reports that
 * carry real lat/lng use those values instead; these are only a fallback so
 * seeded demo reports remain visible on the map.
 */
const BUILDING_COORDINATES: Record<string, google.maps.LatLngLiteral> = {
  "block a": { lat: 14.45255, lng: 75.91665 },
  "central library": { lat: 14.45175, lng: 75.91755 },
  "admin block": { lat: 14.45115, lng: 75.91695 },
  canteen: { lat: 14.45085, lng: 75.91815 },
  "hostel a": { lat: 14.45035, lng: 75.91655 },
  "hostel b": { lat: 14.45065, lng: 75.91755 },
  "block c": { lat: 14.45205, lng: 75.91855 },
  "sports complex": { lat: 14.45265, lng: 75.91825 },
};

const LIGHT_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#efefed" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4f4f4c" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f9f9f7" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#d2d2cd" }] },
  { featureType: "landscape.man_made", elementType: "geometry", stylers: [{ color: "#e6e6e3" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#e4e4e1" }] },
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#fcfcfb" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#d2d2cd" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#636360" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#dcdcd8" }] },
];

const DARK_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#161616" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#a9a9a5" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0b0b0b" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#2a2a2a" }] },
  { featureType: "landscape.man_made", elementType: "geometry", stylers: [{ color: "#1a1a1a" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#202020" }] },
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a2a2a" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#3a3a3a" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#c4c4bf" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#101010" }] },
];

let mapsLoader: Promise<void> | null = null;

function loadGoogleMaps() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only load in the browser."));
  }
  if (window.google?.maps) return Promise.resolve();
  if (mapsLoader) return mapsLoader;

  mapsLoader = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(API_KEY)}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      mapsLoader = null;
      reject(new Error("Could not load Google Maps."));
    };
    document.head.appendChild(script);
  });

  return mapsLoader;
}

function isDarkTheme() {
  return document.documentElement.dataset.theme === "dark";
}

function buildingKey(issue: MapIssue) {
  const building = issue.building.toLowerCase();
  return (
    Object.keys(BUILDING_COORDINATES).find((key) => building.includes(key)) ??
    `${issue.building.toLowerCase()}`
  );
}

function markerPosition(
  issue: MapIssue,
  offsetIndex: number,
): google.maps.LatLngLiteral {
  if (typeof issue.lat === "number" && typeof issue.lng === "number") {
    return { lat: issue.lat, lng: issue.lng };
  }

  const base = BUILDING_COORDINATES[buildingKey(issue)] ?? CAMPUS_CENTER;
  if (offsetIndex === 0) return base;

  const angle = offsetIndex * (Math.PI / 3);
  const radius = 0.00016;
  return {
    lat: base.lat + Math.cos(angle) * radius,
    lng: base.lng + Math.sin(angle) * radius,
  };
}

export function GoogleCampusMap({
  issues,
  selectedId,
  onSelect,
}: {
  issues: MapIssue[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "missing-key" | "error">(
    API_KEY ? "loading" : "missing-key",
  );

  useEffect(() => {
    if (!API_KEY) return;
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    loadGoogleMaps()
      .then(() => {
        if (cancelled || !containerRef.current || !window.google?.maps) return;

        const map = new window.google.maps.Map(containerRef.current, {
          center: CAMPUS_CENTER,
          zoom: 17,
          mapTypeId: "roadmap",
          styles: isDarkTheme() ? DARK_MAP_STYLES : LIGHT_MAP_STYLES,
          disableDefaultUI: true,
          zoomControl: true,
          fullscreenControl: true,
          clickableIcons: false,
          gestureHandling: "cooperative",
        });

        map.addListener("click", () => onSelect(null));
        mapRef.current = map;
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });

    const observer = new MutationObserver(() => {
      const map = mapRef.current;
      if (!map) return;
      map.setOptions({ styles: isDarkTheme() ? DARK_MAP_STYLES : LIGHT_MAP_STYLES });
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      for (const marker of markersRef.current) {
        window.google?.maps.event.clearInstanceListeners(marker);
        marker.setMap(null);
      }
      markersRef.current = [];
      mapRef.current = null;
    };
  }, [onSelect]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || state !== "ready" || !window.google?.maps) return;

    const dark = isDarkTheme();
    const seen = new Map<string, number>();
    const markers: google.maps.Marker[] = [];

    for (const issue of issues) {
      const key = buildingKey(issue);
      const offsetIndex = seen.get(key) ?? 0;
      seen.set(key, offsetIndex + 1);

      const resolved = issue.status === "RESOLVED";
      const urgent = issue.priority === "CRITICAL" || issue.priority === "HIGH";
      const selected = issue.id === selectedId;

      const marker = new window.google.maps.Marker({
        map,
        position: markerPosition(issue, offsetIndex),
        title: `${issue.complaintId} · ${issue.title}`,
        zIndex: selected ? 20 : 1,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          fillColor: resolved ? "#8e8e8a" : urgent ? "#b1412a" : "#121212",
          fillOpacity: 1,
          strokeColor: dark ? "#161616" : "#fcfcfb",
          strokeWeight: 2,
          scale: selected ? 9 : 6.5,
        },
      });

      marker.addListener("click", () => onSelect(issue.id));
      markers.push(marker);
    }

    markersRef.current = markers;

    return () => {
      for (const marker of markers) {
        window.google?.maps.event.clearInstanceListeners(marker);
        marker.setMap(null);
      }
      if (markersRef.current === markers) markersRef.current = [];
    };
  }, [issues, onSelect, selectedId, state]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" aria-label="Campus map" />

      {state !== "ready" ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ivory/95 px-6 text-center">
          <p className="text-sm font-semibold text-forest">
            {state === "missing-key"
              ? "Google Maps key not configured"
              : state === "error"
                ? "The campus map could not load"
                : "Loading campus map…"}
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-ink-soft">
            {state === "missing-key"
              ? "Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local and restart the dev server."
              : state === "error"
                ? "Check that the Maps JavaScript API is enabled for the key and that this site is allowed by its restrictions."
                : "Fetching the University BDT College of Engineering campus."}
          </p>
        </div>
      ) : null}
    </div>
  );
}
