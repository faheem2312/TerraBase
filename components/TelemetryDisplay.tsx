import { useTelemetryStore } from '../store/useTelemetryStore'
import { ArrowUpFromLine, Activity, Compass, Plane } from 'lucide-react';

export function TelemetryDisplay() {
    const isConnected = useTelemetryStore((state) => state.isConnected);
    const altitude = useTelemetryStore((state) => state.altitude);
    const pitch = useTelemetryStore((state) => state.pitch);
    const roll = useTelemetryStore((state) => state.roll);
    const yaw = useTelemetryStore((state) => state.yaw)
    const flightMode = useTelemetryStore((state) => state.flightMode);

    if (!isConnected) return null;
    return (
        <div className='mt-8 w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500'>
            <div className="mb-4 bg-emerald-950/30 border border-emerald-900/50 rounded-lg p-3 flex justify-between items-center px-6">
                <span className="text-zinc-400 text-sm uppercase tracking-widest font-bold">Mode</span>
                <span className="text-emerald-400 font-mono font-bold text-lg">{flightMode}</span>
            </div>
            <div className='grid grid-cols-2 gap-4'>
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col items-center shadow-lg">
                    <Activity className="text-amber-500 mb-2" size={24} />
                    <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">Pitch</span>
                    <div className="text-3xl font-mono text-slate-50 font-bold">{pitch.toFixed(1)}°</div>
                </div>

                {/* Roll Gauge */}
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col items-center shadow-lg">
                    <Plane className="text-purple-500 mb-2" size={24} />
                    <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">Roll</span>
                    <div className="text-3xl font-mono text-slate-50 font-bold">{roll.toFixed(1)}°</div>
                </div>

                {/* Yaw/Heading Gauge */}
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col items-center shadow-lg">
                    <Compass className="text-emerald-500 mb-2" size={24} />
                    <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">Heading (Yaw)</span>
                    <div className="text-3xl font-mono text-slate-50 font-bold">
                        {yaw < 0 ? (yaw + 360).toFixed(0) : yaw.toFixed(0)}°
                    </div>
                </div>

                {/* Altitude Gauge */}
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col items-center shadow-lg">
                    <ArrowUpFromLine className="text-blue-500 mb-2" size={24} />
                    <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">Altitude</span>
                    <div className="text-3xl font-mono text-slate-50 font-bold">
                        {altitude.toFixed(1)} <span className="text-base text-zinc-600">m</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
