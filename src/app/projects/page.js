import { Projects } from "@/components/projects";
import { PageWrapper } from "@/components/page-wrapper";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Projects & Portfolio",
  description:
    "Projects by Muhammad Faheem Iqbal: web apps and platforms built with React and Next.js.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <PageWrapper title="Featured Projects">
      <div className="prose dark:prose-invert max-w-none mb-8">
        <p className="text-xl text-muted-foreground">A selection of projects that showcase my skills and problem-solving abilities.</p>
      </div>
      <Projects isPage={true} />
    </PageWrapper>
  );
}
