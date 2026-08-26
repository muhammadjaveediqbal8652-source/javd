"use client";

/**
 * Loads Paddle.js v2 and opens the hosted checkout overlay for a transaction.
 * Only the public client token ever reaches the browser.
 */

declare global {
  interface Window {
    Paddle?: {
      Environment: { set: (env: string) => void };
      Initialize: (options: {
        token: string;
        eventCallback?: (event: { name: string }) => void;
      }) => void;
      Checkout: {
        open: (options: {
          transactionId: string;
          settings?: Record<string, unknown>;
          customer?: { email: string };
        }) => void;
      };
    };
    __paddleInitialized?: boolean;
  }
}

const PADDLE_JS_URL = "https://cdn.paddle.com/paddle/v2/paddle.js";

function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Paddle) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${PADDLE_JS_URL}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed to load Paddle.js")));
      return;
    }
    const script = document.createElement("script");
    script.src = PADDLE_JS_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Paddle.js"));
    document.head.appendChild(script);
  });
}

export async function openPaddleCheckout(options: {
  transactionId: string;
  clientToken: string;
  environment: "sandbox" | "production";
  customerEmail: string;
  onCompleted: () => void;
  onClosed: () => void;
}): Promise<void> {
  await loadScript();
  const paddle = window.Paddle;
  if (!paddle) throw new Error("Paddle.js unavailable");

  if (!window.__paddleInitialized) {
    if (options.environment === "sandbox") paddle.Environment.set("sandbox");
    paddle.Initialize({
      token: options.clientToken,
      eventCallback: (event) => {
        if (event.name === "checkout.completed") options.onCompleted();
        if (event.name === "checkout.closed") options.onClosed();
      },
    });
    window.__paddleInitialized = true;
  }

  paddle.Checkout.open({
    transactionId: options.transactionId,
    settings: { displayMode: "overlay", theme: "light" },
  });
}
