type Listener = () => void;

const REFRESH_KEY = "enterprise-console.refresh-token";

class TokenStore {
  private accessToken: string | null = null;
  private readonly listeners = new Set<Listener>();

  getAccessToken = () => this.accessToken;

  getRefreshToken = () => sessionStorage.getItem(REFRESH_KEY);

  setSession(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    sessionStorage.setItem(REFRESH_KEY, refreshToken);
    this.emit();
  }

  clear() {
    this.accessToken = null;
    sessionStorage.removeItem(REFRESH_KEY);
    this.emit();
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    this.listeners.forEach((listener) => listener());
  }
}

export const tokenStore = new TokenStore();
