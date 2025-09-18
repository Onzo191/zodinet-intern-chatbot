import { Metadata } from "next";
import dynamic from "next/dynamic";
import { Suspense } from "react";

const DashboardPage = dynamic(() => import("./_page"), {
  suspense: true,
});

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function Dashboard() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardPage />
    </Suspense>
  );
}
