import { create } from "zustand";
import { apiClient, tokenStore } from "@/shared/api";
import { authResponseSchema, type SessionUser } from "@/shared/types";

type AuthStatus = "initializing" | "authenticated" | "anonymous";
interface AuthState {
  status: AuthStatus;
  user: SessionUser | null;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: "initializing",
  user: null,
  initialize: async () => {
    const refreshToken = tokenStore.getRefreshToken();
    if (!refreshToken) {
      set({ status: "anonymous", user: null });
      return;
    }
    try {
      const session = await apiClient.request(
        { path: "/auth/session", method: "POST", body: { refreshToken }, skipAuth: true },
        authResponseSchema,
      );
      tokenStore.setSession(session.accessToken, session.refreshToken);
      set({ status: "authenticated", user: session.user });
    } catch {
      tokenStore.clear();
      set({ status: "anonymous", user: null });
    }
  },
  login: async (email, password) => {
    const session = await apiClient.request(
      { path: "/auth/login", method: "POST", body: { email, password }, skipAuth: true },
      authResponseSchema,
    );
    tokenStore.setSession(session.accessToken, session.refreshToken);
    set({ status: "authenticated", user: session.user });
  },
  logout: async () => {
    try {
      await apiClient.request(
        { path: "/auth/logout", method: "POST" },
        authResponseSchema.optional(),
      );
    } catch {
      /* Local logout must succeed even if the API is unavailable. */
    }
    tokenStore.clear();
    set({ status: "anonymous", user: null });
  },
}));

tokenStore.subscribe(() => {
  if (!tokenStore.getRefreshToken()) useAuthStore.setState({ status: "anonymous", user: null });
});
