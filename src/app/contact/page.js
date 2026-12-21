import { Contact } from "@/components/contact";
import { PageWrapper } from "@/components/page-wrapper";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Get in touch with Muhammad Faheem Iqbal, a full stack software engineer and web developer working with React, Next.js, TypeScript and Node.js.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PageWrapper title="Get in Touch">
      <div className="prose dark:prose-invert max-w-none mb-8">
        <p className="text-xl text-muted-foreground">Have a question or want to connect? I'd love to hear from you.</p>
      </div>
      <Contact isPage />
    </PageWrapper>
  );
}
