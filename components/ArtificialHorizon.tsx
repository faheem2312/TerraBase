"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { useTelemetryStore } from "../store/useTelemetryStore";

function AttitudeSphere() {
    const sphereRef = useRef<THREE.Group>(null);
    const pitch = useTelemetryStore((state) => state.pitch);
    const roll = useTelemetryStore((state) => state.roll);

    useFrame(() => {
        if (!sphereRef.current) return;

        const pitchRad = pitch * (Math.PI / 180);
        const rollRad = roll * (Math.PI / 180);

        sphereRef.current.rotation.set(pitchRad, 0, -rollRad, 'ZXY');
    });

    return (
        <group ref={sphereRef}>
            <mesh>
                <sphereGeometry args={[2.5, 64, 64, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#0284c7" roughness={0.2} metalness={0.1} />
            </mesh>
            <mesh>
                <sphereGeometry args={[2.5, 64, 64, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
                <meshStandardMaterial color="#78350f" roughness={0.8} metalness={0.1} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[2.5, 0.015, 16, 100]} />
                <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, Math.sin(30 * Math.PI / 180) * 2.5, 0]}>
                <torusGeometry args={[Math.cos(30 * Math.PI / 180) * 2.5, 0.01, 16, 100]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -Math.sin(30 * Math.PI / 180) * 2.5, 0]}>
                <torusGeometry args={[Math.cos(30 * Math.PI / 180) * 2.5, 0.01, 16, 100]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
            </mesh>
        </group>
    );
}

export function ArtificialHorizon() {
    const isConnected = useTelemetryStore((state) => state.isConnected);
    const roll = useTelemetryStore((state) => state.roll);

    if (!isConnected) return null;

    return (
        <div className="flex flex-col items-center mt-2 animate-in fade-in zoom-in duration-700">

            <div className="relative w-56 h-56 rounded-full overflow-hidden border-[6px] border-zinc-900 shadow-[0_0_40px_rgba(0,0,0,0.6)] bg-zinc-950 ring-1 ring-white/10">

                <div className="absolute inset-0 z-0">
                    <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
                        <ambientLight intensity={1.5} />
                        <directionalLight position={[5, 5, 5]} intensity={2} />
                        <Environment preset="city" /> 

                        <AttitudeSphere />
                    </Canvas>
                </div>

                <div className="absolute inset-0 rounded-full shadow-[inset_0_8px_20px_rgba(255,255,255,0.1),inset_0_-30px_50px_rgba(0,0,0,0.9)] z-20 pointer-events-none"></div>

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full shadow-[0_0_15px_rgba(52,211,153,1)]"></div>

                    <div className="absolute w-16 h-1 bg-emerald-400 right-[55%] shadow-[0_0_15px_rgba(52,211,153,0.8)] rounded-l-full">
                        <div className="absolute right-0 top-0 w-1.5 h-6 bg-emerald-400 rounded-b-sm"></div>
                    </div>

                    <div className="absolute w-16 h-1 bg-emerald-400 left-[55%] shadow-[0_0_15px_rgba(52,211,153,0.8)] rounded-r-full">
                        <div className="absolute left-0 top-0 w-1.5 h-6 bg-emerald-400 rounded-b-sm"></div>
                    </div>
                </div>

                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-black/50 px-3 py-1 rounded-full backdrop-blur-md border border-white/10 shadow-lg">
                    <span className="text-white font-mono text-xs font-bold tracking-widest">
                        {Math.abs(roll).toFixed(1)}° {roll > 0 ? 'R' : roll < 0 ? 'L' : ''}
                    </span>
                </div>

            </div>
        </div>
    );
}