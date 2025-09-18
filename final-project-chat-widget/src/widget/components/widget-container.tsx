import { useState, useEffect } from 'react';
import { WidgetContext } from '../lib/context';
import { Widget } from './widget';
import { useSiteStore } from '../stores/useSiteStore';
import useSocket from '../hooks/useSocket';
import SiteUpdatePopup from './SiteUpdatePopup';

interface WidgetContainerProps {
  clientKey: string;
}

export function WidgetContainer({ clientKey }: WidgetContainerProps) {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const site = useSiteStore((s) => s.site);
  const setSite = useSiteStore((s) => s.setSite);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchSite = async () => {
      try {
        const res = await fetch(
          `${process.env.VITE_SERVER_URL}/sites/enable/${clientKey}`,
        );
        const data = await res.json();

        setSite(Boolean(data.data));
      } catch (err) {
        console.warn('Failed to fetch site enable state:', err);
        setSite(false); // fallback: disable
      }
    };

    fetchSite();
  }, [clientKey, setSite]);

  const socketApi = useSocket(clientKey);

  if (!mounted) return null;
  if (site === false) return null;

  return (
    <WidgetContext.Provider value={{ isOpen, setIsOpen, clientKey, socketApi }}>
      <Widget />
      <SiteUpdatePopup
        visible={socketApi.popup.visible}
        countdown={socketApi.popup.countdown}
      />
    </WidgetContext.Provider>
  );
}
