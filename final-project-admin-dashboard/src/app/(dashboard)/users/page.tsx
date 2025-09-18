import { Metadata } from "next";
import { UserList } from "../../../components/users";

export const metadata: Metadata = {
  title: "Users",
};

export default function UsersPage() {
  return <UserList />;
}
