/// <reference types="w3c-web-serial" />
import { useState, useRef } from "react";
import { useTelemetryStore } from "../store/useTelemetryStore";

export const useWebSerial = () => {
  const [port, setPort] = useState<SerialPort | null>(null);
  const [error, setError] = useState<string | null>(null);

  const readerRef = useRef<ReadableStreamDefaultReader | null>(null);
  const keepReadingRef = useRef(true);

  const setConnection = useTelemetryStore((state) => state.setConnection);
  const updateTelemetry = useTelemetryStore((state) => state.updateTelemetry);

  const connectToDrone = async () => {
    try {
      const newPort = await navigator.serial.requestPort();
      await newPort.open({ baudRate: 114200 });

      setPort(newPort);
      setConnection(true);
      setError(null);
      keepReadingRef.current = true;

      startReading(newPort);
    } catch (err) {
      console.error("Connection failed:", err);
      setError("Failed to connect to the hardware.");
      setConnection(false);
    }
  };

  const startReading = async (currentPort: SerialPort) => {
    let buffer = new Uint8Array(0);
    const seenMessages = new Set<number>();

    while (currentPort.readable && keepReadingRef.current) {
      readerRef.current = currentPort.readable.getReader();
      try {
        while (true) {
          const { value, done } = await readerRef.current.read();
          if (done) break;

          if (value) {
            // console.log("First Byte:", value[0], "| Chunk Size:", value.length);
            const newBuffer = new Uint8Array(buffer.length + value.length);
            newBuffer.set(buffer);
            newBuffer.set(value, buffer.length);
            buffer = newBuffer;

            let i = 0;
            while (i < buffer.length) {
              if (buffer[i] === 0xfd) {
                if (i + 10 > buffer.length) break;

                const payloadLen = buffer[i + 1];

                const packetLen = payloadLen + 12;

                if (i + packetLen > buffer.length) break;

                const msgId =
                  buffer[i + 7] | (buffer[i + 8] << 8) | (buffer[i + 9] << 16);
                const payload = buffer.slice(i + 10, i + 10 + payloadLen);

                if (!seenMessages.has(msgId)) {
                  console.log(
                    `Found MAVLink Message -> ID: ${msgId} | Length: ${payloadLen} bytes`,
                  );
                  seenMessages.add(msgId);
                }

                try {
                  const dataView = new DataView(
                    payload.buffer,
                    payload.byteOffset,
                    payload.byteLength,
                  );

                  if (msgId === 30 && payloadLen >= 16) {
                    const rollRad = dataView.getFloat32(4, true);
                    const pitchRad = dataView.getFloat32(8, true);
                    const yawRad = dataView.getFloat32(12, true);

                    updateTelemetry({
                      roll: rollRad * (180 / Math.PI),
                      pitch: pitchRad * (180 / Math.PI),
                      yaw: yawRad * (180 / Math.PI),
                    });
                  }
                  if (msgId === 74 && payloadLen >= 16) {
                    const alt = dataView.getFloat32(8, true);
                    updateTelemetry({ altitude: Math.round(alt * 10) / 10 });
                  }
                  if (msgId === 33 && payloadLen >= 16) {
                    const latInt = dataView.getInt32(4, true);
                    const lonInt = dataView.getInt32(8, true);

                    if(latInt !== 0 && lonInt !== 0) {
                      updateTelemetry({
                        lat: latInt/10000000,
                        lon: lonInt/10000000
                      });
                    }
                  }
                } catch (err) {}
                i += packetLen;
              } else {
                i++;
              }
            }
            buffer = buffer.slice(i);
          }
        }
      } catch (err) {
        console.error("Error reading data:", err);
      } finally {
        readerRef.current.releaseLock();
        readerRef.current = null;
      }
    }
  };

  const disconnect = async () => {
    try {
      keepReadingRef.current = false;
      if (readerRef.current) await readerRef.current.cancel();
      if (port) {
        await port.close();
        setPort(null);
        setConnection(false);
      }
    } catch (err) {
      console.error("Error during disconnect:", err);
    }
  };

  return { connectToDrone, disconnect, port, error };
};
