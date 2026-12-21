"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { motion } from "framer-motion"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ModeToggle } from "@/components/mode-toggle"

const navItems = [
  { name: "About", href: "/about" },
  { name: "Skills", href: "/skills" },
  { name: "Experience", href: "/experience" },
  { name: "Projects", href: "/projects" },
  { name: "Blog", href: "/blog" },
  { name: "Achievements", href: "/achievements" },
  { name: "Contact", href: "/contact" },
]

export function Navbar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = React.useState(false)

  // Every item goes to its own page. Real URLs (/experience, not /#experience) can rank on their own in search,
  // can be shared and bookmarked, and work with the back button.
  const handleNavClick = () => setIsOpen(false)

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div className="container flex h-16 items-center justify-between">
        {/* MFI ligature mark plus the full name. The mark is decorative (the name next to it, or the link label on
            small screens, says who this is), so the images have empty alt text. */}
        <Link
          href="/"
          aria-label="Muhammad Faheem Iqbal, home"
          className="mr-8 flex items-center gap-3"
          onClick={handleNavClick}
        >
          <img src="/assets/mylogo/mfi-mark-light.svg" alt="" width={58} height={36} className="h-9 w-auto dark:hidden" />
          <img src="/assets/mylogo/mfi-mark-dark.svg" alt="" width={58} height={36} className="hidden h-9 w-auto dark:block" />
          {/* Stacked, spaced capitals read as a logo lockup and are narrower than the one-line name, so the name can
              show from large screens up. */}
          <span className="hidden flex-col leading-[1.15] lg:flex">
            <span className="font-display text-[0.8125rem] font-bold uppercase tracking-[0.18em] text-foreground">Muhammad</span>
            <span className="font-display text-[0.8125rem] font-medium uppercase tracking-[0.18em] text-foreground/65">Faheem Iqbal</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              className={cn(
                "transition-colors hover:text-foreground/80 text-foreground/60 relative group inline-flex items-center py-2",
                pathname === item.href
                  ? "text-foreground font-semibold"
                  : ""
              )}
            >
              {item.name}
              <span className={cn(
                "absolute bottom-0.5 left-0 w-full h-[2px] bg-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left",
                pathname === item.href
                  ? "scale-x-100 bg-primary"
                  : ""
              )} />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <ModeToggle />

          {/* Mobile Navigation */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden hover:bg-transparent">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px] border-l border-border dark:border-primary/30">
              <SheetHeader>
                <SheetTitle className="font-display text-left text-2xl font-bold text-foreground">
                  Menu
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-4 mt-8">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "text-lg font-medium transition-all hover:translate-x-2",
                      pathname === item.href
                        ? "text-primary font-bold translate-x-2"
                        : "text-foreground"
                    )}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  )
}
