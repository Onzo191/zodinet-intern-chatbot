import { AnalyticsPage } from "@/components/analytics";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Analytics",
};

export default function Analytics() {
  return <AnalyticsPage />;
}
