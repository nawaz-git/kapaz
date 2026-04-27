import jwt, { type SignOptions } from "jsonwebtoken";

import { env } from "../config/env.js";
import { ApiError } from "./api-error.js";

type JwtUserPayload = {
  sub: string;
};

function signToken(
  payload: JwtUserPayload,
  secret: string,
  expiresIn: SignOptions["expiresIn"],
) {
  return jwt.sign(payload, secret, { expiresIn });
}

function verifyToken(token: string, secret: string) {
  try {
    const payload = jwt.verify(token, secret);

    if (typeof payload !== "object" || !payload.sub) {
      throw new ApiError(401, "UNAUTHORIZED", "Invalid authentication token.");
    }

    return payload as JwtUserPayload;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(401, "UNAUTHORIZED", "Invalid authentication token.");
  }
}

export function signAccessToken(userId: string) {
  return signToken({ sub: userId }, env.JWT_ACCESS_SECRET, "15m");
}

export function signRefreshToken(userId: string) {
  return signToken({ sub: userId }, env.JWT_REFRESH_SECRET, "7d");
}

export function verifyAccessToken(token: string) {
  return verifyToken(token, env.JWT_ACCESS_SECRET);
}

export function verifyRefreshToken(token: string) {
  return verifyToken(token, env.JWT_REFRESH_SECRET);
}
