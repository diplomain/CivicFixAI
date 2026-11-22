import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { registerSW, promptSWUpdate } from "../pwa/registerServiceWorker.js";

const PWAContext = createContext(null);

const DISMISS_KEY = "civicfix_pwa_dismissed_until";
const DISMISS_DURATION_DAYS = 5;

export function PWAProvider({ children }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [swRegistration, setSwRegistration] = useState(null);
  const [hasUpdate, setHasUpdate] = useState(false);

  // Detect standalone mode
  useEffect(() => {
    const checkStandalone = () => {
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true ||
        document.referrer.includes("android-app://") ||
        window.location.search.includes("source=pwa");
      setIsInstalled(Boolean(isStandalone));
    };

    checkStandalone();

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handler = (e) => setIsInstalled(e.matches);
    try {
      mediaQuery.addEventListener("change", handler);
    } catch {
      mediaQuery.addListener(handler);
    }

    // Check dismissal state
    try {
      const dismissedUntil = localStorage.getItem(DISMISS_KEY);
      if (dismissedUntil && Number(dismissedUntil) > Date.now()) {
        setIsDismissed(true);
      } else {
        localStorage.removeItem(DISMISS_KEY);
        setIsDismissed(false);
      }
    } catch {}

    // Register Service Worker
    registerSW({
      onSuccess: (reg) => setSwRegistration(reg),
      onUpdate: (reg) => {
        setSwRegistration(reg);
        setHasUpdate(true);
      },
    });

    return () => {
      try {
        mediaQuery.removeEventListener("change", handler);
      } catch {
        mediaQuery.removeListener(handler);
      }
    };
  }, []);

  // Capture beforeinstallprompt
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      // Prevent standard browser mini-infobar
      e.preventDefault();
      console.log("[PWA] Captured beforeinstallprompt event for CivicFix");
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      console.log("[PWA] CivicFix installed successfully");
      setIsInstalled(true);
      setDeferredPrompt(null);
      localStorage.removeItem(DISMISS_KEY);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  // Trigger installation prompt
  const installApp = useCallback(async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          console.log("[PWA] User accepted installation prompt");
          setIsInstalled(true);
        } else {
          console.log("[PWA] User dismissed installation prompt");
        }
        setDeferredPrompt(null);
      } catch (err) {
        console.warn("[PWA] Installation prompt error:", err);
        setShowInstructions(true);
      }
    } else {
      // If prompt is unavailable (e.g. manual Chrome menu or iOS), open instructions
      setShowInstructions(true);
    }
  }, [deferredPrompt]);

  // Dismiss floating banner with cooldown
  const dismissPrompt = useCallback(() => {
    setIsDismissed(true);
    try {
      const cooldownMs = Date.now() + DISMISS_DURATION_DAYS * 24 * 60 * 60 * 1000;
      localStorage.setItem(DISMISS_KEY, cooldownMs.toString());
    } catch {}
  }, []);

  // Trigger service worker update
  const applyUpdate = useCallback(() => {
    if (swRegistration) {
      promptSWUpdate(swRegistration);
    } else {
      window.location.reload();
    }
  }, [swRegistration]);

  const value = {
    isInstallable: Boolean(deferredPrompt && !isInstalled),
    isInstalled,
    isDismissed,
    showInstructions,
    hasUpdate,
    openInstructions: () => setShowInstructions(true),
    closeInstructions: () => setShowInstructions(false),
    installApp,
    dismissPrompt,
    applyUpdate,
  };

  return <PWAContext.Provider value={value}>{children}</PWAContext.Provider>;
}

export const usePWA = () => useContext(PWAContext);
