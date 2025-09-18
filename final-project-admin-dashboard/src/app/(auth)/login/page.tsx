import { AuthPage } from "@refinedev/antd";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login",
};

export default async function Login() {
  return (
    <AuthPage
      type="login"
      registerLink={false}
      forgotPasswordLink={false}
      rememberMe={false}
    />
  );
}
