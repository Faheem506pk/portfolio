import { Experience } from "@/components/experience";
import { PageWrapper } from "@/components/page-wrapper";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Professional Experience",
  description:
    "Career of Muhammad Faheem Iqbal, from frontend intern to full stack Software Engineer, with teams in Pakistan, Austria and the United States.",
  path: "/experience",
});

export default function ExperiencePage() {
  return (
    <PageWrapper title="Professional Journey">
      <div className="prose dark:prose-invert max-w-none mb-8">
        <p className="text-xl text-muted-foreground">A timeline of my professional career and key roles in the industry.</p>
      </div>
      <Experience isPage={true} />
    </PageWrapper>
  );
}
