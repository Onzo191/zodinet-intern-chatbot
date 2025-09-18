import { DocumentsPage } from "@/components/documents";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Documents",
};

export default function Documents() {
  return <DocumentsPage />;
}
