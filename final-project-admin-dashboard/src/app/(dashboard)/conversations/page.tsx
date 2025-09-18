import { ConversationsPage } from "@/components/conversations";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conversations",
};

export default function Conversations() {
  return <ConversationsPage />;
}
