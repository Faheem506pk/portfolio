"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { ArrowRight, Download, Github, Linkedin, Mail, MapPin, Terminal, Loader2 } from "lucide-react"
import { SiMedium } from "react-icons/si"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { supabase } from "@/lib/supabase"
import { CountUp } from "@/components/count-up"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { LiquidEtherLazy } from "@/components/liquid-ether-lazy"
import Image from "next/image"
import { Mydata } from "@/lib/data"

export function Hero() {
  const [profile, setProfile] = useState(Mydata);
  const [loading, setLoading] = useState(true);
  const [projectCount, setProjectCount] = useState(0);
  // null until the real span is computed, so the hero never flashes a wrong, lower number.
  const [experienceYears, setExperienceYears] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch Profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .single();

        if (profileData) {
          setProfile({
            Name: profileData.name,
            Role: profileData.role,
            Summary: profileData.summary,
            Email: profileData.email,
            Socials: {
              LinkedIn: profileData.social_linkedin,
              GitHub: profileData.social_github,
              Portfolio: profileData.social_portfolio,
              Medium: profileData.social_medium || Mydata.Socials.Medium
            },
            ResumeUrl: profileData.resume_url || "/assets/PDF/CV/Muhammad_Faheem_Iqbal_CV.pdf",
            ImageUrl: profileData.image_url || "/assets/images/faheem506pk-2026.jpg"
          });
        }

        // Fetch Projects Count
        const { count: pCount } = await supabase
          .from('projects')
          .select('*', { count: 'exact', head: true });

        if (pCount !== null) setProjectCount(pCount);

        // Fetch Experience to calculate years
        const { data: expData } = await supabase
          .from('experience')
          .select('duration, is_development')
          .order('id', { ascending: false });

        if (expData && expData.length > 0) {
          const intervals = []
          const now = new Date()

          expData.forEach(exp => {
            // Skip non-development roles (default to dev if column missing)
            if (exp.is_development === false) return
            const parts = exp.duration.split(/[–—-]/).map(p => p.trim())
            if (parts.length >= 2) {
              const start = parseHeroDate(parts[0])
              const end = parts[1].toLowerCase().includes("present") ? now : parseHeroDate(parts[1])
              if (start && end) intervals.push({ start, end })
            }
          })

          if (intervals.length > 0) {
            const merged = mergeHeroIntervals(intervals)
            let totalMonths = 0
            merged.forEach(interval => {
              const diff = (interval.end.getFullYear() - interval.start.getFullYear()) * 12 +
                (interval.end.getMonth() - interval.start.getMonth()) + 1
              totalMonths += Math.max(0, diff)
            })
            const yearsExp = Math.floor(totalMonths / 12)
            setExperienceYears(yearsExp > 0 ? yearsExp : 1)
          }
        }
      } catch (err) {
        console.error("Error loading data:", err);
      } finally {
        setLoading(false);
      }
    }

    function parseHeroDate(dateStr) {
      if (!dateStr) return null
      const monthsMap = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
      const parts = dateStr.toLowerCase().replace(/,/g, "").trim().split(/\s+/)
      let month = 0
      let year = 0
      if (parts.length >= 2) {
        const mIdx = monthsMap.findIndex(m => parts[0].startsWith(m))
        month = mIdx !== -1 ? mIdx : 0
        year = parseInt(parts[parts.length - 1])
      } else if (parts.length === 1) {
        year = parseInt(parts[0])
      }
      if (isNaN(year) || year < 1900) return null
      return new Date(year, month, 1)
    }

    function mergeHeroIntervals(intervals) {
      if (intervals.length <= 1) return intervals
      const sorted = [...intervals].sort((a, b) => a.start - b.start)
      const result = [sorted[0]]
      for (let i = 1; i < sorted.length; i++) {
        const last = result[result.length - 1]
        const current = sorted[i]
        if (current.start <= last.end) {
          last.end = new Date(Math.max(last.end, current.end))
        } else {
          result.push(current)
        }
      }
      return result
    }

    fetchData();
  }, []);

  // GSAP: the profile card drifts slightly slower than the page while scrolling. Only the inner wrapper moves,
  // so it never fights the card's own tilt or the entrance animation. Skipped for reduced motion.
  const heroRef = useRef(null)
  useEffect(() => {
    const root = heroRef.current
    if (!root) return
    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.to(root.querySelector("[data-hero-card]"), {
        y: -48,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
      })
    })
    return () => mm.revert()
  }, [])

  if (loading && !profile.Name) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  }

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 },
  }

  return (
    <section id="home" ref={heroRef} className="relative min-h-[calc(100vh-4rem)] w-full py-12 md:py-24 lg:py-32 flex items-center justify-center">
      {/* Interactive WebGL ether — the hero's one authored moment. */}
      <LiquidEtherLazy className="absolute inset-0 z-0 h-full w-full" />

      {/* Scrim: keeps the text column readable over the fluid, and blends the
          canvas into the section below instead of ending on a hard edge. */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-background from-20% via-background/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-40 bg-gradient-to-b from-transparent to-background" />

      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 opacity-[0.03] dark:opacity-[0.05]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "40px 40px"
        }}
      />

      <div className="container relative z-10 px-4 md:px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">

          {/* Left Column: Text Content */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="flex flex-col gap-6"
          >


            <motion.h1 variants={item} className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
              Hi, I&apos;m <span className="text-primary">{profile.Name}</span>
            </motion.h1>

            <motion.div variants={item} className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-medium text-muted-foreground">
                <span className="text-primary">&lt;Dev&gt;</span> {profile.Role} <span className="text-primary">/&gt;</span>
              </h2>
              <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                {experienceYears
                  ? profile.Summary?.replace(/over \d+ year(s?)/, `over ${experienceYears} year${experienceYears > 1 ? 's' : ''}`)
                  : profile.Summary}
              </p>
            </motion.div>

            <motion.div variants={item} className="flex flex-col gap-3 min-[400px]:flex-row">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold" asChild>
                <a href="/projects">View Projects <ArrowRight className="ml-2 h-4 w-4" /></a>
              </Button>
              <Button size="lg" variant="outline" className="border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground dark:border-primary dark:text-primary dark:hover:bg-primary dark:hover:text-primary-foreground bg-transparent" asChild>
                <a href={profile.ResumeUrl || "/assets/PDF/CV/Muhammad_Faheem_Iqbal_CV.pdf"} download="Muhammad_Faheem_Iqbal_CV.pdf">Download CV <Download className="ml-2 h-4 w-4" /></a>
              </Button>
            </motion.div>

            {/* What a recruiter or client needs in one glance, in plain text that search engines read too. */}
            <motion.div variants={item} className="max-w-[600px] space-y-1 border-l-2 border-primary/60 pl-4 text-sm text-muted-foreground">
              <p>
                <span className="font-medium text-foreground">Software Engineer and Web Developer</span> at MicroMerger (Pvt.) Ltd.,
                Islamabad, Pakistan.
              </p>
              <p>
                Open to remote full-time roles and freelance web development (React, Next.js, Node.js) for clients in the
                US, UK, Australia and worldwide.{" "}
                <Link href="/contact" className="font-medium text-primary underline underline-offset-4">
                  Get in touch
                </Link>{" "}
                or{" "}
                <Link href="/about" className="font-medium text-primary underline underline-offset-4">
                  read more about me
                </Link>
                .
              </p>
            </motion.div>

            <motion.div variants={item} className="flex gap-4 text-muted-foreground">
              <a href={profile.Socials?.GitHub || "#"} target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-primary transition-colors">
                <Github className="h-6 w-6" />
              </a>
              <a href={profile.Socials?.LinkedIn || "#"} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-primary transition-colors">
                <Linkedin className="h-6 w-6" />
              </a>
              <a href={profile.Socials?.Medium || Mydata.Socials.Medium} target="_blank" rel="noreferrer" aria-label="Medium blog" className="hover:text-primary transition-colors">
                <SiMedium className="h-6 w-6" aria-hidden="true" />
              </a>
              <a href={`mailto:${profile.Email}`} aria-label="Email" className="hover:text-primary transition-colors">
                <Mail className="h-6 w-6" />
              </a>
            </motion.div>
          </motion.div>

          {/* Right Column: Visual/Profile */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center justify-center lg:justify-end"
          >
            <div className="relative group" data-hero-card>
              {/* Red glow behind the card */}
              <div className="absolute -inset-4 rounded-xl bg-primary/10 blur-2xl group-hover:bg-primary/20 transition-all duration-500" />

              <Card className="relative p-0 overflow-hidden border border-border bg-card/80 backdrop-blur-xl w-full max-w-md rotate-3 hover:rotate-0 transition-transform duration-300 shadow-2xl">
                <CardContent className="p-0">
                  <div className="relative aspect-square overflow-hidden bg-muted">
                    {/* Image with Grayscale Filter */}
                    <div className="absolute inset-0 flex h-full w-full items-center justify-center bg-muted text-muted-foreground transition-transform duration-500 hover:scale-[1.03]">
                      {/* Priority: this photo is the largest thing above the fold, so it must not wait in line.
                          next/image resizes it and serves a modern format. Unknown hosts fall back to a plain img. */}
                      {!profile.ImageUrl ? (
                        <span className="text-4xl font-display opacity-20">&lt; /&gt;</span>
                      ) : profile.ImageUrl.startsWith("/") || profile.ImageUrl.includes(".supabase.co/") ? (
                        <Image
                          src={profile.ImageUrl}
                          alt="Muhammad Faheem Iqbal"
                          fill
                          priority
                          sizes="(min-width: 448px) 448px, 90vw"
                          className="object-cover"
                        />
                      ) : (
                        <img
                          src={profile.ImageUrl}
                          alt="Muhammad Faheem Iqbal"
                          width={448}
                          height={448}
                          fetchPriority="high"
                          className="object-cover w-full h-full"
                        />
                      )}
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span className="whitespace-nowrap">Islamabad, PK</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                        </span>
                        <span className="text-xs font-medium text-primary ml-1 whitespace-nowrap">Available to Work</span>
                      </div>
                    </div>

                    <div className="space-y-2 font-mono text-sm border-t border-border pt-4">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Experience:</span>
                        <span className="text-foreground">{experienceYears ? <CountUp value={experienceYears} suffix="+ Years" /> : "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Projects:</span>
                        <CountUp value={projectCount} suffix="+" className="text-foreground" />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-foreground">Stack:</span>
                        <span className="text-foreground">MERN / Next.js</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
