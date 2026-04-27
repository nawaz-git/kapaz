import type { CookieOptions, Request, Response } from "express";

import { env } from "../../config/env.js";
import { asyncHandler } from "../../lib/async-handler.js";
import type { AuthenticatedRequest } from "../../middleware/require-auth.js";
import {
  getCurrentUser,
  loginUser,
  refreshAccessToken,
  registerUser,
} from "./service.js";

const refreshCookieName = "kapaz_refresh";

const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.NODE_ENV === "production",
  path: "/api/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function setRefreshCookie(res: Response, refreshToken: string) {
  res.cookie(refreshCookieName, refreshToken, refreshCookieOptions);
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(refreshCookieName, {
    ...refreshCookieOptions,
    maxAge: undefined,
  });
}

function getRefreshCookie(req: Request) {
  return req.cookies?.[refreshCookieName] as string | undefined;
}

export const register = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);
  setRefreshCookie(res, result.refreshToken);

  res.status(201).json({
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);
  setRefreshCookie(res, result.refreshToken);

  res.json({
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const result = await refreshAccessToken(getRefreshCookie(req));

  res.json({
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearRefreshCookie(res);

  res.json({
    data: {},
  });
});

export const me = asyncHandler(async (req, res) => {
  const authReq = req as AuthenticatedRequest;
  const user = await getCurrentUser(authReq.user.id);

  res.json({
    data: {
      user,
    },
  });
});

export { refreshCookieName };
