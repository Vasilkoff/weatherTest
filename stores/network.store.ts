import { create } from "zustand";

interface NetworkState {
  isConnected: boolean | null;
  setIsConnected: (isConnected: boolean | null) => void;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  isConnected: null,
  setIsConnected: (isConnected) => set({ isConnected }),
}));
