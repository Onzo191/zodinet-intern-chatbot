import dynamic from "next/dynamic";
import { Suspense } from "react";

// dynamic import
const TestPage = dynamic(() => import("./_page"), {
  suspense: true,
});

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TestPage />
    </Suspense>
  );
}
