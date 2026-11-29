import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Map as MapLibreMap, Marker as MapLibreMarker, Popup as MapLibrePopup } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { CATEGORY_LABELS, fmtDate } from "../../utils.js";
import { Compass, Layers, ZoomIn, ZoomOut, RotateCcw, AlertCircle, MapPin } from "lucide-react";

const BENGALURU_CENTER = [77.5946, 12.9716];

// Approximate ward hub centers in Bengaluru for 3D GeoJSON ward boundary extrusion visualization
const WARD_POLYGONS = [
  { ward: "Ward 42 – Majestic", lng: 77.5746, lat: 12.9762 },
  { ward: "Ward 84 – Koramangala", lng: 77.6245, lat: 12.9352 },
  { ward: "Ward 76 – Indiranagar", lng: 77.6412, lat: 12.9719 },
  { ward: "Ward 150 – Whitefield", lng: 77.7500, lat: 12.9698 },
  { ward: "Ward 163 – Jayanagar", lng: 77.5938, lat: 12.9250 },
  { ward: "Ward 4 – Yelahanka", lng: 77.5963, lat: 13.1005 },
  { ward: "Ward 27 – Hebbal", lng: 77.5970, lat: 13.0358 },
  { ward: "Ward 178 – Banashankari", lng: 77.5460, lat: 12.9250 },
  { ward: "Ward 66 – Rajajinagar", lng: 77.5500, lat: 12.9910 },
  { ward: "Ward 152 – Marathahalli", lng: 77.6974, lat: 12.9591 },
  { ward: "Ward 38 – Malleshwaram", lng: 77.5690, lat: 13.0050 },
  { ward: "Ward 180 – Electronic City", lng: 77.6602, lat: 12.8452 },
];

function hexCirclePolygon(lng, lat, radiusDeg = 0.009) {
  const coords = [];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    coords.push([lng + Math.cos(a) * radiusDeg, lat + Math.sin(a) * radiusDeg * 0.92]);
  }
  return [coords];
}

function getMarkerColor(issue) {
  if (issue.status === "RESOLVED" || issue.status === "CLOSED") return "#00D69A"; // Green
  if (issue.status === "PENDING_APPROVAL") return "#EAB308"; // Yellow
  if (issue.priority === "CRITICAL" || issue.priority === "HIGH") return "#EF4444"; // Red
  if (issue.status === "ASSIGNED" || issue.status === "IN_PROGRESS") return "#247BFF"; // Blue
  if (issue.priority === "MEDIUM") return "#F97316"; // Orange
  return "#247BFF";
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export default function MapLibreCityMap({ issues = [], selectedIssue = null, onSelectIssue, onFallback2D }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const navigate = useNavigate();
  const [tilted, setTilted] = useState(true);
  const [mapError, setMapError] = useState(false);

  const mappableIssues = useMemo(
    () =>
      issues.filter(
        (i) =>
          i.latitude !== null &&
          i.longitude !== null &&
          Number.isFinite(Number(i.latitude)) &&
          Number.isFinite(Number(i.longitude))
      ),
    [issues]
  );
  const missingCoordCount = issues.length - mappableIssues.length;

  const wardGeoJson = useMemo(() => {
    const counts = {};
    for (const iss of issues) {
      if (iss.ward) counts[iss.ward] = (counts[iss.ward] || 0) + 1;
    }
    return {
      type: "FeatureCollection",
      features: WARD_POLYGONS.map((w) => {
        const c = counts[w.ward] || 0;
        return {
          type: "Feature",
          properties: {
            ward: w.ward,
            count: c,
            height: Math.max(80, c * 45),
          },
          geometry: {
            type: "Polygon",
            coordinates: hexCirclePolygon(w.lng, w.lat),
          },
        };
      }),
    };
  }, [issues]);

  // Initialize MapLibre GL JS instance
  useEffect(() => {
    if (!containerRef.current) return;

    try {
      const map = new MapLibreMap({
        container: containerRef.current,
        center: BENGALURU_CENTER,
        zoom: 11.8,
        pitch: 52,
        bearing: -18,
        antialias: true,
        style: {
          version: 8,
          sources: {
            cartoDark: {
              type: "raster",
              tiles: [
                "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
                "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
                "https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
              ],
              tileSize: 256,
              attribution: "&copy; OpenStreetMap &copy; CARTO",
            },
          },
          layers: [
            {
              id: "carto-dark-base",
              type: "raster",
              source: "cartoDark",
              minzoom: 0,
              maxzoom: 20,
            },
          ],
        },
      });

      map.on("error", (e) => {
        if (e?.error?.message?.toLowerCase().includes("webgl")) {
          setMapError(true);
        }
      });

      map.on("load", () => {
        map.addSource("bengaluru-wards", {
          type: "geojson",
          data: wardGeoJson,
        });

        map.addLayer({
          id: "ward-extrusions",
          type: "fill-extrusion",
          source: "bengaluru-wards",
          paint: {
            "fill-extrusion-color": [
              "interpolate",
              ["linear"],
              ["get", "count"],
              0,
              "#1E3A8A",
              5,
              "#247BFF",
              15,
              "#00D9FF",
            ],
            "fill-extrusion-height": ["get", "height"],
            "fill-extrusion-base": 0,
            "fill-extrusion-opacity": 0.28,
          },
        });
      });

      mapRef.current = map;

      return () => {
        markersRef.current.forEach((m) => m.remove());
        markersRef.current = [];
        map.remove();
        mapRef.current = null;
      };
    } catch {
      setMapError(true);
    }
  }, []);

  // Keep GeoJSON ward extrusion heights updated
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const src = map.getSource("bengaluru-wards");
    if (src) src.setData(wardGeoJson);
  }, [wardGeoJson]);

  // Render real coordinate markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    mappableIssues.forEach((issue) => {
      const color = getMarkerColor(issue);
      const el = document.createElement("button");
      el.type = "button";
      el.ariaLabel = `Issue #${issue.id}: ${issue.title}`;
      el.style.cssText = `
        width: 18px;
        height: 18px;
        border-radius: 9999px;
        background: ${color};
        border: 2.5px solid #ffffff;
        box-shadow: 0 0 14px ${color};
        cursor: pointer;
        transition: transform 0.2s ease;
      `;
      el.onmouseenter = () => (el.style.transform = "scale(1.3)");
      el.onmouseleave = () => (el.style.transform = "scale(1)");

      const popupNode = document.createElement("div");
      popupNode.style.cssText =
        "min-width:240px;max-width:280px;font-family:Inter,system-ui,sans-serif;color:#F5F8FF;background:rgba(10,18,38,0.95);border:1px solid rgba(255,255,255,0.16);border-radius:16px;padding:12px;backdrop-filter:blur(16px);";
      popupNode.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
          <span style="font-size:11px;font-weight:800;color:#00D9FF;">#${escapeHtml(issue.id)}</span>
          <span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;background:${color};color:#050817;">
            ${escapeHtml(issue.priority)} · ${escapeHtml(issue.status)}
          </span>
        </div>
        <div style="font-size:13px;font-weight:800;color:#fff;margin-bottom:4px;">${escapeHtml(issue.title)}</div>
        <div style="font-size:11px;color:#AAB8D0;margin-bottom:4px;">
          ${escapeHtml(CATEGORY_LABELS[issue.category] || issue.category)} · ${escapeHtml(issue.ward || "Bengaluru")}
        </div>
        <div style="font-size:11px;color:#cbd5e1;margin-bottom:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
          ${escapeHtml(issue.description || "")}
        </div>
        <div style="font-size:10px;color:#94a3b8;margin-bottom:8px;">
          ${escapeHtml(issue.location)} · ${fmtDate(issue.createdAt)}
        </div>
        <button type="button" data-view-id="${issue.id}" style="width:100%;padding:6px 10px;border-radius:10px;border:1px solid rgba(0,217,255,0.45);background:linear-gradient(90deg,#247BFF,#00D9FF);color:#fff;font-size:11px;font-weight:700;cursor:pointer;">
          View Issue Details →
        </button>
      `;

      popupNode.querySelector("[data-view-id]")?.addEventListener("click", () => {
        if (issue.isDemo) return;
        navigate(`/issues/${issue.id}`);
      });

      const popup = new MapLibrePopup({ offset: 14, closeButton: true, className: "cf-maplibre-popup" }).setDOMContent(
        popupNode
      );

      el.addEventListener("click", () => {
        if (onSelectIssue) onSelectIssue(issue);
      });

      const marker = new MapLibreMarker({ element: el })
        .setLngLat([Number(issue.longitude), Number(issue.latitude)])
        .setPopup(popup)
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [mappableIssues, navigate, onSelectIssue]);

  // Fly to selected issue
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedIssue) return;
    const lat = Number(selectedIssue.latitude);
    const lng = Number(selectedIssue.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.flyTo({ center: [lng, lat], zoom: 15.2, pitch: tilted ? 56 : 0, duration: 900 });
    }
  }, [selectedIssue, tilted]);

  if (mapError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-[#050817] p-8 text-center text-[#F5F8FF]">
        <AlertCircle className="h-10 w-10 text-[#FFB648]" />
        <h3 className="mt-3 text-base font-bold">3D WebGL Map Unavailable on This Device</h3>
        <p className="mt-1 max-w-md text-xs text-[#AAB8D0]">
          Your browser or graphics driver does not support WebGL 3D map acceleration. Switch to the 2D interactive map or list view.
        </p>
        {onFallback2D && (
          <button
            type="button"
            onClick={onFallback2D}
            className="mt-4 rounded-xl bg-gradient-to-r from-[#247BFF] to-[#00D9FF] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Switch to 2D Map View
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full min-h-[500px] overflow-hidden bg-[#050817]">
      <div ref={containerRef} className="h-full w-full min-h-[500px]" />

      {/* 3D Map Controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="flex flex-col rounded-2xl border border-white/15 bg-[#0A1226]/85 p-1 backdrop-blur-xl shadow-xl">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-200 hover:bg-white/10 cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-200 hover:bg-white/10 cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !tilted;
              setTilted(next);
              mapRef.current?.easeTo({ pitch: next ? 52 : 0, duration: 500 });
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-xl cursor-pointer ${
              tilted ? "text-[#00D9FF] bg-cyan-500/15" : "text-slate-200 hover:bg-white/10"
            }`}
            title="Toggle 3D tilt"
          >
            <Layers className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              mapRef.current?.flyTo({ center: BENGALURU_CENTER, zoom: 11.8, pitch: 52, bearing: -18, duration: 700 })
            }
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-200 hover:bg-white/10 cursor-pointer"
            title="Reset 3D camera"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Legend & Real Coordinate Notice */}
      <div className="absolute bottom-4 left-4 z-10 flex flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-[#0A1226]/85 px-3.5 py-2 text-[10px] font-semibold text-slate-200 backdrop-blur-xl shadow-xl">
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" /> High/Critical</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#F97316]" /> Medium</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]" /> Pending</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#247BFF]" /> Assigned/Active</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#00D69A]" /> Resolved</span>
        {missingCoordCount > 0 && (
          <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-amber-200">
            <MapPin className="h-3 w-3" /> {missingCoordCount} missing GPS (in list view)
          </span>
        )}
      </div>
    </div>
  );
}
