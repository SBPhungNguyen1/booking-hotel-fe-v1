import Cookies from "js-cookie";

import { SessionService } from "./session-service";

const AUTH_COOKIE_OPTIONS: Cookies.CookieAttributes = {
  path: "/",
  sameSite: "lax",
};

export const AuthService = {
  getAccessToken: () => Cookies.get("accessToken"),
  getRefreshToken: () => Cookies.get("refreshToken"),
  saveTokens: (accessToken: string, refreshToken: string) => {
    Cookies.set("accessToken", accessToken, AUTH_COOKIE_OPTIONS);
    Cookies.set("refreshToken", refreshToken, AUTH_COOKIE_OPTIONS);
  },
  clearTokens: () => {
    Cookies.remove("accessToken", AUTH_COOKIE_OPTIONS);
    Cookies.remove("refreshToken", AUTH_COOKIE_OPTIONS);

    void SessionService.clear();
  },
  googleLogin() {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`;
  },
};
