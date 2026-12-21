import "./admin.css";
import { AdminShell } from "./admin-shell";

// The admin area must never appear in search results or AI indexes. This server layout sets the robots meta tag
// for every admin page (a client layout cannot export metadata). The same rule is also sent as an X-Robots-Tag
// header from next.config.mjs and src/middleware.js, which covers redirects and non-HTML responses too.
export const metadata = {
  title: { absolute: "Admin" },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    googleBot: { index: false, follow: false, noarchive: true, nosnippet: true, noimageindex: true },
  },
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
