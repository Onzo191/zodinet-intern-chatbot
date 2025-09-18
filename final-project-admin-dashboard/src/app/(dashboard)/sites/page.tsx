import { SiteList } from "@/components/sites";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sites",
};

export default function SitesPage() {
  return <SiteList />;
}
