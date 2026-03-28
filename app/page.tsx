"use client";

import { useWebSerial } from "../hooks/useWebSerial";
import { useTelemetryStore } from "../store/useTelemetryStore";
import { TelemetryDisplay } from "../components/TelemetryDisplay";
import { ArtificialHorizon } from "../components/ArtificialHorizon";
import { Unplug, Plug, Radio, Activity, Satellite } from "lucide-react";
import dynamic from "next/dynamic";

const Map = dynamic(
  () => import("../components/Map"),
  { ssr: false }
);

export default function MissionControl() {
  const { connectToDrone, disconnect, port, error } = useWebSerial();
  const isConnected = useTelemetryStore((state) => state.isConnected);
  const flightMode = useTelemetryStore((state) => state.flightMode);

  return (
    <div className="min-h-screen md:h-screen w-full bg-zinc-950 text-slate-50 flex flex-col font-sans md:overflow-hidden">

      <header className="h-auto md:h-16 py-4 md:py-0 bg-zinc-900 border-b border-zinc-800 flex flex-wrap items-center justify-between px-4 md:px-6 shrink-0 z-10 gap-4">

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <Activity className="text-emerald-400" size={18} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-wide text-zinc-100 leading-tight">TerraBase</h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold hidden sm:block">Web-Native GCS</p>
          </div>
        </div>

        {isConnected && (
          <div className="hidden md:flex items-center gap-6 px-6 py-1.5 bg-zinc-950 rounded-full border border-zinc-800 shadow-inner">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Mode</span>
              <span className="text-emerald-400 font-mono font-bold text-sm">{flightMode}</span>
            </div>
            <div className="w-px h-4 bg-zinc-800"></div>
            <div className="flex items-center gap-2 text-zinc-400">
              <Satellite size={14} />
              <span className="text-xs font-mono">0 Sats</span>
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2 mr-2">
            <Radio size={14} className={isConnected ? "text-emerald-500 animate-pulse" : "text-zinc-600"} />
            <span className="hidden sm:inline text-xs font-bold tracking-widest uppercase text-zinc-400">
              {isConnected ? "Telemetry Active" : "Standby"}
            </span>
          </div>

          {!isConnected ? (
            <button
              onClick={connectToDrone}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-md font-semibold text-sm transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] w-full sm:w-auto"
            >
              <Plug size={16} />
              Connect USB
            </button>
          ) : (
            <button
              onClick={disconnect}
              className="flex items-center justify-center gap-2 bg-red-900/50 hover:bg-red-900 text-red-200 border border-red-800 px-5 py-2 rounded-md font-semibold text-sm transition-all w-full sm:w-auto"
            >
              <Unplug size={16} />
              Disconnect
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 flex flex-col md:flex-row gap-4 md:gap-6 overflow-y-auto md:overflow-hidden">

        <section className="w-full md:w-[350px] lg:w-[400px] flex flex-col gap-4 md:gap-6 shrink-0">

          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 md:p-6 flex flex-col items-center justify-center relative overflow-hidden min-h-[260px] md:h-[280px]">
            <div className="absolute top-4 left-4 text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Attitude Indicator</div>

            {isConnected && (
              <div className="md:hidden absolute top-4 right-4 bg-emerald-950/50 border border-emerald-900 px-3 py-1 rounded text-xs font-mono text-emerald-400">
                {flightMode}
              </div>
            )}

            {isConnected ? (
              <ArtificialHorizon />
            ) : (
              <div className="text-zinc-600 flex flex-col items-center gap-3">
                <Activity size={32} className="opacity-50" />
                <span className="text-sm font-medium">Awaiting Telemetry Stream</span>
              </div>
            )}
          </div>

          <div className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 overflow-y-auto">
            <TelemetryDisplay />
          </div>

        </section>

        <section className="min-h-[400px] md:min-h-0 md:flex-1 bg-zinc-900/30 border border-zinc-800/50 rounded-xl relative overflow-hidden flex items-center justify-center mt-4 md:mt-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

        <section className="min-h-[400px] md:min-h-0 md:flex-1 relative mt-4 md:mt-0 flex flex-col overflow-hidden">
          <Map />
        </section>
        </section>

      </main>

      {error && (
        <div className="absolute bottom-6 right-4 left-4 md:left-auto bg-red-950 border border-red-900 text-red-200 px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-8 md:slide-in-from-right-8 z-50">
          <Unplug size={20} className="text-red-500 shrink-0" />
          <span className="font-medium text-sm">{error}</span>
        </div>
      )}
    </div>
  );
}