import { create } from "zustand";

interface TelemetryState {
  isConnected: boolean;
  isArmed: boolean;
  flightMode: string;

  pitch: number;
  roll: number;
  yaw: number;
  altitude: number;

  batteryVoltage: number;
  gpsSatellites: number;

  lat: number | null;
  lon: number | null;

  updateTelemetry: (data: Partial<TelemetryState>) => void;
  setConnection: (status: boolean) => void;
}

export const useTelemetryStore = create<TelemetryState>((set) => ({
  isConnected: false,
  isArmed: false,
  flightMode: "STABILIZE",

  pitch: 0,
  roll: 0,
  yaw: 0,
  altitude: 0,

  batteryVoltage: 0,
  gpsSatellites: 0,

  lat: null,
  lon: null,

  updateTelemetry: (data: Partial<TelemetryState>) =>
    set((state) => ({ ...state, ...data })),
  setConnection: (status) => set({ isConnected: status }),
}));
