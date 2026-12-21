import { Achievements } from "@/components/achievements";
import { PageWrapper } from "@/components/page-wrapper";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Achievements & Media",
  description:
    "Awards and media coverage for Muhammad Faheem Iqbal, including smart home projects featured by UrduPoint, ARY News and PNN News.",
  path: "/achievements",
});

export default function AchievementsPage() {
  return (
    <PageWrapper title="Awards & Recognitions">
      <Achievements isPage />
    </PageWrapper>
  );
}
