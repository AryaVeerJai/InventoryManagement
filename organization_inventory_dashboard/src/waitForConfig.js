// src/waitForConfig.js
import { isConfigReady } from "./config";

export const waitForConfig = async () => {
  while (!isConfigReady()) {
    await new Promise((r) => setTimeout(r, 50));
  }
};