"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { ScrollProgress } from "@/components/scroll-progress";

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/mfiadmin");

  // The admin has its own shell (top bar and menu). It needs the full width and normal scrolling, so sticky
  // headers inside it work; the public layout centers content and clips overflow.
  if (isAdmin) {
    return <div className="w-full min-h-screen">{children}</div>;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <ScrollProgress />
      <Navbar />
      <main id="main-content" tabIndex={-1} className={`flex-1 w-full flex flex-col items-center min-h-screen overflow-hidden focus:outline-none`}>
        {children}
      </main>
    </>
  );
}
