import { Contact } from "@/components/contact";
import { PageWrapper } from "@/components/page-wrapper";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Hire Muhammad Faheem Iqbal for remote full-time roles or freelance React and Next.js development. Clients in the US, UK, Australia and worldwide.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PageWrapper title="Get in Touch">
      <div className="prose dark:prose-invert max-w-none mb-8">
        <p className="text-xl text-muted-foreground">Have a project in mind or want to discuss collaboration? I'd love to hear from you.</p>
      </div>
      <Contact />
    </PageWrapper>
  );
}
