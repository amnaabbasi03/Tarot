"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getDeviceId } from "@/utils/uuid";

interface DeviceContextType {
  deviceId: string | null;
}

const DeviceContext = createContext<DeviceContextType>({ deviceId: null });

export const useDevice = () => useContext(DeviceContext);

export const DeviceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  useEffect(() => {
    async function fetchDeviceId() {
      const id = await getDeviceId();
      setDeviceId(id);
    }
    fetchDeviceId();
  }, []);

  return <DeviceContext.Provider value={{ deviceId }}>{children}</DeviceContext.Provider>;
};
