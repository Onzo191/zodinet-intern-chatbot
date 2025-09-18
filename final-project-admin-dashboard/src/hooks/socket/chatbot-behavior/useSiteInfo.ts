import { getSiteInfo, SiteDTO } from "@/services/chatbot-behavior/site";
import { useEffect, useState } from "react";

export function useSiteInfo(siteId: string) {
  const [siteInfo, setSiteInfo] = useState<SiteDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!siteId) return;
    setLoading(true);
    getSiteInfo(siteId)
      .then(data => setSiteInfo(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [siteId]);

  return { siteInfo, loading, error };
}
