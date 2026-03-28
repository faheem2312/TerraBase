"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useTelemetryStore } from "../store/useTelemetryStore";
import { Satellite, Navigation, Map as MapIcon } from "lucide-react";

const droneIcon = new L.DivIcon({
  className: "bg-transparent",
  html: `<div class="w-8 h-8 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.8)]"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function MapController({ center, hasGpsLock }: { center: [number, number], hasGpsLock: boolean }) {
  const map = useMap();
  
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 100);

    if (hasGpsLock) {
      map.flyTo(center, 18, { animate: true, duration: 1.5 });
    } else {
      map.flyTo(center, 5, { animate: true, duration: 1.5 });
    }
  }, [center, map, hasGpsLock]);
  
  return null;
}

export default function TacticalMap() {
  const lat = useTelemetryStore((state) => state.lat);
  const lng = useTelemetryStore((state) => state.lon);
  const isConnected = useTelemetryStore((state) => state.isConnected);

  const hasGpsLock = isConnected && lat !== null && lng !== null;

  const INDIA_CENTER: [number, number] = [20.5937, 78.9629];
  const currentCenter = hasGpsLock ? [lat, lng] as [number, number] : INDIA_CENTER;

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 flex-1" style={{ minHeight: '400px', height: '100%' }}>
      
      <MapContainer 
        center={currentCenter} 
        zoom={5} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%', zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="tactical-tiles"
        />
        
        <MapController center={currentCenter} hasGpsLock={hasGpsLock} />
        
        {hasGpsLock && (
          <Marker position={[lat, lng]} icon={droneIcon}>
            <Popup className="font-mono font-bold text-zinc-800">
              TerraBase Drone Link Active
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {!hasGpsLock && (
        <div className="absolute top-6 right-6 z-[1000] bg-amber-950/90 backdrop-blur-md border border-amber-900/50 px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
           <Satellite size={14} className="text-amber-500 animate-pulse" />
           <span className="text-amber-500 text-xs font-bold tracking-wider uppercase">Awaiting Hardware GPS</span>
        </div>
      )}

      <div className="absolute bottom-6 left-6 z-[1000] bg-zinc-950/90 backdrop-blur-md border border-zinc-800 p-3 rounded-lg shadow-xl flex items-center gap-4">
        {hasGpsLock ? (
          <>
            <Navigation size={20} className="text-emerald-500" />
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Live Coordinates</span>
              <span className="text-zinc-200 font-mono text-sm font-bold">
                {lat.toFixed(6)}, {lng.toFixed(6)}
              </span>
            </div>
          </>
        ) : (
          <>
            <MapIcon size={20} className="text-zinc-600" />
            <div className="flex flex-col">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Map Status</span>
              <span className="text-zinc-400 font-mono text-sm font-bold">
                Standby (India View)
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}