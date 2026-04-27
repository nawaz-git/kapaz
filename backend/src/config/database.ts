import mongoose from "mongoose";

import { env } from "./env.js";

let connectionPromise: Promise<typeof mongoose> | null = null;

export function connectDatabase() {
  connectionPromise ??= mongoose.connect(env.MONGODB_URI);
  return connectionPromise;
}
