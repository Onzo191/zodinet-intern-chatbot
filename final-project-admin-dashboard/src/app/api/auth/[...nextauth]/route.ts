import NextAuth from "next-auth/next";
import authOptions from "./options";

// new changes
const auth = NextAuth(authOptions);
export { auth as GET, auth as POST };
