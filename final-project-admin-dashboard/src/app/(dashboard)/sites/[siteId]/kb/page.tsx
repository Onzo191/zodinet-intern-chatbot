"use client";

import { KnowledgeBase } from "@/components/sites/knowledge-base";
import { useParams } from "next/navigation";

export default function KnowledgeBasePage() {
  const params = useParams();
  const siteId = params?.siteId as string;

  return <KnowledgeBase siteId={siteId} />;
}
