import { Metadata } from "next";
import { OrganizationList } from "../../../components/organizations/OrganizationList";

export const metadata: Metadata = {
  title: "Organizations",
};

export default function OrganizationsPage() {
  return <OrganizationList />;
}
