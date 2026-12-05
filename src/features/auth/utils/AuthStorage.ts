import type {
  LoginData,
  SessionTokens,
  User,
} from "../types/auth.types";

const ACCESS_TOKEN_KEY = "sharnaqa-access-token";

const REFRESH_TOKEN_KEY = "sharnaqa-refresh-token";

const USER_KEY = "sharnaqa-user";
const MOCK_SESSION_KEY = "sharnaqa-mock-session";
let sessionVersion = 0;

export const authStorage = {
  setSession(data: LoginData): void {
    this.clearSession();
    this.setTokens(data);
    sessionStorage.setItem(
      USER_KEY,
      JSON.stringify(data.user),
    );
  },

  setTokens(tokens: SessionTokens): void {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  },

  getAccessToken(): string | null {
    return sessionStorage.getItem(ACCESS_TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY);
  },

  getVersion(): number {
    return sessionVersion;
  },

  getUser(): User | null {
    const user = sessionStorage.getItem(USER_KEY);

    if (!user) return null;

    try {
      return JSON.parse(user) as User;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return (
      Boolean(this.getAccessToken()) &&
      this.getUser()?.role === "ADMIN"
    );
  },

  clearSession(): void {
    sessionVersion += 1;
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);

    sessionStorage.removeItem(REFRESH_TOKEN_KEY);

    sessionStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(MOCK_SESSION_KEY);
  },
};
