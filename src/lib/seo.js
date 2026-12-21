// One place for page metadata, so every page gets its own title, description, canonical link, Open Graph and
// Twitter tags. Without this, a page that sets no openGraph inherits the home page's, and links to /skills or
// /projects would be shared with the home page's title and address.

export const SITE_URL = "https://faheem506pk.vercel.app"
export const SITE_NAME = "Muhammad Faheem Iqbal"

// Branded 1200x630 share image (public/assets/og/og-default.jpg). Pages without their own image use this one.
export const DEFAULT_OG_IMAGE = {
  url: "/assets/og/og-default.jpg",
  width: 1200,
  height: 630,
  alt: "Muhammad Faheem Iqbal, Software Engineer and Web Developer",
}

// `title` is the short page name. The layout's title template adds " | Muhammad Faheem Iqbal" to the browser
// title, and the same suffix is added to the share title here.
export function pageMetadata({ title, description, path, type = "website", images, alternates = {} }) {
  const url = `${SITE_URL}${path}`
  const ogImages = images && images.length ? images : [DEFAULT_OG_IMAGE]
  const shareTitle = `${title} | ${SITE_NAME}`

  return {
    title,
    description,
    alternates: { canonical: url, ...alternates },
    openGraph: {
      type,
      url,
      title: shareTitle,
      description,
      siteName: `${SITE_NAME} | Portfolio`,
      locale: "en_US",
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      creator: "@faheem506pk",
      images: ogImages.map((image) => image.url),
    },
  }
}
