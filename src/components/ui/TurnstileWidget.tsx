"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export interface TurnstileWidgetProps {
  resetNonce?: number;
  onTokenChange: (token: string | null) => void;
}

const DEFAULT_TEST_SITE_KEY = "1x00000000000000000000AA";

/**
 * Renders Cloudflare Turnstile verification inside public forms.
 * Falls back to Cloudflare's official test site key until NEXT_PUBLIC_TURNSTILE_SITE_KEY is configured.
 */
export function TurnstileWidget({
  resetNonce = 0,
  onTokenChange,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  onTokenChangeRef.current = onTokenChange;

  const siteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || DEFAULT_TEST_SITE_KEY;

  useEffect(() => {
    let active = true;
    const el = containerRef.current;
    if (!el) return;

    const mountWidget = () => {
      if (!active || !window.turnstile || !containerRef.current) return;
      if (widgetIdRef.current) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: "light",
        callback: (token: string) => onTokenChangeRef.current(token),
        "expired-callback": () => onTokenChangeRef.current(null),
        "error-callback": () => onTokenChangeRef.current(null),
      });
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[data-cf-turnstile="true"]'
      );
      if (!existingScript) {
        const script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.cfTurnstile = "true";
        script.addEventListener("load", mountWidget);
        document.head.appendChild(script);
      } else {
        existingScript.addEventListener("load", mountWidget);
      }
    }

    return () => {
      active = false;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetNonce > 0 && widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
      onTokenChangeRef.current(null);
    }
  }, [resetNonce]);

  return (
    <div className="flex flex-col items-center gap-1">
      <div ref={containerRef} className="min-h-[65px]" />
      {siteKey === DEFAULT_TEST_SITE_KEY ? (
        <span className="text-[10px] text-amber-900/60">
          Turnstile verification active (test mode key)
        </span>
      ) : null}
    </div>
  );
}
