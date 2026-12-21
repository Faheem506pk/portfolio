import { Skills } from "@/components/skills";
import { createClient } from "@supabase/supabase-js";
import { PageWrapper } from "@/components/page-wrapper";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Skills & Expertise",
  description:
    "Skills of Muhammad Faheem Iqbal: React, Next.js, TypeScript, Node.js, Supabase and Tailwind CSS for production web platforms, built for clients worldwide.",
  path: "/skills",
});

export default function SkillsPage() {
  return (
    <PageWrapper title="Technical Expertise" className="bg-background/50">
      <div className="prose dark:prose-invert max-w-none mb-8">
        <p className="text-xl text-muted-foreground">My technical toolkit and proficiency levels across various domains.</p>
      </div>
      <Skills isPage={true} />
    </PageWrapper>
  );
}
