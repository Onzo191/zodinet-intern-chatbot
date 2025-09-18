import { publicEnv } from "@/config/env";
import { WidgetContext } from "@/contexts/chatbot-behavior/context";
import useSocket from "@/hooks/socket/chatbot-behavior/useSocket";
import { useSiteStore } from "@/store/chatbot-behavior/useSiteStore";
import { useEffect, useState } from "react";
import { Widget } from "./widget";

interface WidgetContainerProps {
  clientKey: string;
}

export function WidgetContainer({ clientKey }: WidgetContainerProps) {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const site = useSiteStore(s => s.site);
  const setSite = useSiteStore(s => s.setSite);

  useEffect(() => {
    setMounted(true);

    // Check if we're in preview mode
    if (typeof window !== "undefined") {
      const isPreview =
        window.location.pathname.includes("/sites/") &&
        window.location.pathname.includes("/preview");
      setIsPreviewMode(isPreview);

      // In preview mode, always enable the widget and use siteId from param
      if (isPreview) {
        setSite(true);
      }

      // Ensure page scrolling is always enabled
      const ensurePageScrolling = () => {
        document.body.classList.add("widget-active-body");
        document.documentElement.classList.add("widget-active-html");

        // Force enable scrolling
        document.body.style.overflow = "auto";
        document.body.style.overflowY = "auto";
        document.documentElement.style.overflow = "auto";
        document.documentElement.style.overflowY = "auto";
      };

      // Apply immediately and on any DOM changes
      ensurePageScrolling();

      // Observe for any changes that might disable scrolling
      const observer = new MutationObserver(ensurePageScrolling);
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["style", "class"],
        subtree: false,
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["style", "class"],
        subtree: false,
      });

      // Cleanup observer on unmount
      return () => {
        observer.disconnect();
      };
    }
  }, [setSite, clientKey]);

  useEffect(() => {
    // Skip API call in preview mode - always enable widget
    if (isPreviewMode) {
      setSite(true);
      return;
    }

    const fetchSite = async () => {
      try {
        const res = await fetch(
          `${publicEnv.API_BASE_URL}/sites/enable/${clientKey}`
        );
        const data = await res.json();

        setSite(Boolean(data.data));
      } catch (err) {
        console.warn("Failed to fetch site enable state:", err);
        setSite(false);
      }
    };

    if (clientKey) {
      fetchSite();
    }
  }, [clientKey, setSite, isPreviewMode]);

  const socketApi = useSocket(clientKey);

  if (!mounted) {
    return null;
  }

  // In preview mode, always show widget regardless of site enable state
  if (!isPreviewMode && site === false) {
    return null;
  }

  return (
    <WidgetContext.Provider value={{ isOpen, setIsOpen, clientKey, socketApi }}>
      <Widget />
    </WidgetContext.Provider>
  );
}
