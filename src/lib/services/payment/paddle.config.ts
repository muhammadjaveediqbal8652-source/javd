import "server-only";

/**
 * Paddle configuration — read exclusively from environment variables.
 * The API key and webhook secret are server-only and must NEVER reach the client.
 * The client token is designed by Paddle for browser use (it can only open
 * checkouts, not access account data).
 */

export type PaddleEnvironment = "sandbox" | "production";

export function getPaddleEnvironment(): PaddleEnvironment {
  return process.env.PADDLE_ENVIRONMENT === "production" ? "production" : "sandbox";
}

export function getPaddleApiBaseUrl(): string {
  return getPaddleEnvironment() === "production"
    ? "https://api.paddle.com"
    : "https://sandbox-api.paddle.com";
}

export function getPaddleApiKey(): string | null {
  return process.env.PADDLE_API_KEY || null;
}

export function getPaddleClientToken(): string | null {
  return process.env.PADDLE_CLIENT_TOKEN || null;
}

export function getPaddleWebhookSecret(): string | null {
  return process.env.PADDLE_WEBHOOK_SECRET || null;
}

/** True when the server-side Paddle API is usable. */
export function isPaddleConfigured(): boolean {
  return Boolean(getPaddleApiKey());
}
