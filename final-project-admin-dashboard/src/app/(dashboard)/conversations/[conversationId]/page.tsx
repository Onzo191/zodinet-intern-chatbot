import { Metadata } from "next";
import dynamic from "next/dynamic";
import { Suspense } from "react";

// dynamic import
const Page = dynamic(() => import("@/components/conversations/chat-page"), {
  suspense: true,
});

export const metadata: Metadata = {
  title: "Chatpage",
};

export default function ChatPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Page />
    </Suspense>
  );
}
