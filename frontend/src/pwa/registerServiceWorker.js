/**
 * Service Worker Registration and Lifecycle Manager
 */

export function registerSW({ onUpdate, onSuccess } = {}) {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  // Register when window finishes loading
  window.addEventListener("load", () => {
    const swUrl = "/sw.js";

    navigator.serviceWorker
      .register(swUrl, { scope: "/" })
      .then((registration) => {
        console.log("[PWA] Service Worker registered with scope:", registration.scope);

        if (onSuccess) onSuccess(registration);

        // Check for updates on interval (every 60 mins)
        setInterval(() => {
          registration.update().catch((err) => console.debug("[PWA] Auto-update check skipped:", err));
        }, 60 * 60 * 1000);

        // Listen for new worker installation
        registration.onupdatefound = () => {
          const installingWorker = registration.installing;
          if (!installingWorker) return;

          installingWorker.onstatechange = () => {
            if (installingWorker.state === "installed") {
              if (navigator.serviceWorker.controller) {
                // New content is available; please refresh.
                console.log("[PWA] New version ready for install.");
                if (onUpdate) onUpdate(registration);
              } else {
                // Content is cached for offline use.
                console.log("[PWA] Application shell cached for offline access.");
              }
            }
          };
        };
      })
      .catch((error) => {
        console.warn("[PWA] Service Worker registration failed:", error);
      });

    // Ensure seamless reload when new service worker takes control
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  });
}

/**
 * Trigger immediate activation of waiting service worker
 */
export function promptSWUpdate(registration) {
  if (registration && registration.waiting) {
    registration.waiting.postMessage({ type: "SKIP_WAITING" });
  }
}
