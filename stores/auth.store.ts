import { secureStorageService } from "@/services/secure-storage.service";
import { UserSession } from "@/types/auth";
import { FirebaseAuthTypes } from "@react-native-firebase/auth";
import { create } from "zustand";

interface AuthState {
  user: FirebaseAuthTypes.User | null;
  setUser: (user: FirebaseAuthTypes.User | null) => void;
  clearUser: () => void;
  loadUserFromStorage: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: async (user) => {
    set({ user });
    if (user) {
      try {
        const sessionData: UserSession = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          lastLogin: new Date().toISOString(),
        };
        await secureStorageService.saveUserSession(sessionData);
      } catch {
        console.log("Error saving user to storage");
      }
    }
  },
  clearUser: async () => {
    set({ user: null });
    try {
      await secureStorageService.clearUserSession();
    } catch {}
  },
  loadUserFromStorage: async () => {
    try {
      const session = await secureStorageService.getUserSession();
      if (session) {
        const userData: Partial<FirebaseAuthTypes.User> = {
          uid: session.uid,
          email: session.email,
          displayName: session.displayName,
          photoURL: session.photoURL,
        };

        set({ user: userData as FirebaseAuthTypes.User });
      }
    } catch {
      console.log("Error loading user from storage");
    }
  },
}));
