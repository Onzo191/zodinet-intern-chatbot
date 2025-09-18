"use client";
import { useParams } from "next/navigation";
import { SiteDetail } from "../../../../components/sites";

export default function SiteDetailPage() {
  const params = useParams();
  const siteId = params?.siteId as string;

  return <SiteDetail siteId={siteId} />;
}
