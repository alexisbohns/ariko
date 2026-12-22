"use client";

import { useEffect } from "react";

import { HOST_ATTR } from "./data";

/**
 * Brings the clearing to life, and draws nothing itself.
 *
 * It renders `null` on the server and on the client, so script-off the scene is
 * byte-for-byte the still one. The engine — the rig, the seven roles, what they
 * do to the place — is a separate chunk, fetched once the page is idle, so the
 * home page's first load carries this file and no more. If it never arrives, the
 * stills simply stay.
 */
export function ClearingLive() {
  useEffect(() => {
    const host = document.querySelector<HTMLElement>(`[${HOST_ATTR}]`);
    if (!host) return;
    let gone = false;
    let stop: (() => void) | undefined;
    const start = async () => {
      const { ClearingScene } = await import("./scene");
      if (gone) return;
      const scene = new ClearingScene(host);
      stop = () => scene.unmount();
      await scene.mount();
    };
    const go = () => void start().catch((error) => console.error("The clearing stays still:", error));
    // Safari has no requestIdleCallback.
    const idle = typeof requestIdleCallback === "function";
    const id = idle ? requestIdleCallback(go, { timeout: 1500 }) : window.setTimeout(go, 200);
    return () => {
      gone = true;
      if (idle) cancelIdleCallback(id);
      else clearTimeout(id);
      stop?.();
    };
  }, []);

  return null;
}
