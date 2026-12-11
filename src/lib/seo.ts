// Link-preview (Open Graph / Twitter) tags shared by the root and home routes.
// Image URLs must be absolute, or Telegram, Facebook and LinkedIn show no thumbnail.
export const SITE_URL = "https://sarydanish.vercel.app";
export const SEO_TITLE = "Sary Danish — Junior Full-Stack Developer | Phnom Penh";
export const SEO_DESCRIPTION =
  "Junior Full-Stack Developer and 4th-year Software Development student at Norton University, looking for full-time work in Phnom Penh. 7 projects built with React, TypeScript, Laravel and PostgreSQL: secure REST APIs, KHQR payments, AI features and English/Khmer apps. 1st place, Norton project competition 2026. Email: danishsary4@gmail.com";
const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const OG_ALT =
  "Sary Danish, Junior Full-Stack Developer in Phnom Penh: React, TypeScript, Laravel, PostgreSQL";

export const SEO_META = [
  { title: SEO_TITLE },
  { name: "description", content: SEO_DESCRIPTION },
  { property: "og:site_name", content: "Sary Danish" },
  { property: "og:url", content: `${SITE_URL}/` },
  { property: "og:title", content: SEO_TITLE },
  { property: "og:description", content: SEO_DESCRIPTION },
  { property: "og:type", content: "website" },
  { property: "og:locale", content: "en_US" },
  { property: "og:image", content: OG_IMAGE },
  { property: "og:image:secure_url", content: OG_IMAGE },
  { property: "og:image:type", content: "image/jpeg" },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { property: "og:image:alt", content: OG_ALT },
  { name: "twitter:card", content: "summary_large_image" },
  { name: "twitter:title", content: SEO_TITLE },
  { name: "twitter:description", content: SEO_DESCRIPTION },
  { name: "twitter:image", content: OG_IMAGE },
  { name: "twitter:image:alt", content: OG_ALT },
];
