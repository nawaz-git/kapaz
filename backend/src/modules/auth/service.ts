import bcrypt from "bcryptjs";
import type { HydratedDocument } from "mongoose";

import { ApiError } from "../../lib/api-error.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../lib/jwt.js";
import { User, type UserDocument } from "./model.js";
import type { LoginInput, RegisterInput } from "./schemas.js";

export type SafeUser = {
  id: string;
  name: string;
  phone: string;
};

export function serializeUser(user: HydratedDocument<UserDocument>): SafeUser {
  return {
    id: user._id.toString(),
    name: user.name,
    phone: user.phone,
  };
}

function issueTokens(userId: string) {
  return {
    accessToken: signAccessToken(userId),
    refreshToken: signRefreshToken(userId),
  };
}

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function registerUser(input: RegisterInput) {
  const existingUser = await User.exists({ phone: input.phone });

  if (existingUser) {
    throw new ApiError(409, "DUPLICATE_PHONE", "A user with this phone already exists.");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  let user: HydratedDocument<UserDocument>;

  try {
    user = await User.create({
      name: input.name,
      phone: input.phone,
      passwordHash,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(409, "DUPLICATE_PHONE", "A user with this phone already exists.");
    }

    throw error;
  }
  const tokens = issueTokens(user._id.toString());

  return {
    user: serializeUser(user),
    ...tokens,
  };
}

export async function loginUser(input: LoginInput) {
  const user = await User.findOne({ phone: input.phone }).select("+passwordHash");

  if (!user) {
    throw new ApiError(401, "UNAUTHORIZED", "Invalid phone or password.");
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);

  if (!passwordMatches) {
    throw new ApiError(401, "UNAUTHORIZED", "Invalid phone or password.");
  }

  const tokens = issueTokens(user._id.toString());

  return {
    user: serializeUser(user),
    ...tokens,
  };
}

export async function refreshAccessToken(refreshToken: string | undefined) {
  if (!refreshToken) {
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  const payload = verifyRefreshToken(refreshToken);
  const user = await User.findById(payload.sub);

  if (!user) {
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  return {
    user: serializeUser(user),
    accessToken: signAccessToken(user._id.toString()),
  };
}

export async function getCurrentUser(userId: string) {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  return serializeUser(user);
}
