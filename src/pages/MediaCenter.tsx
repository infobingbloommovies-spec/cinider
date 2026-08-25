import LegalPage from "@/components/LegalPage";
const sections = [
  { heading: "About Cinider", paragraphs: ["Cinider is a free, ad-supported streaming platform offering movies, TV shows, live channels, music, and podcasts. We are building the future of accessible entertainment."] },
  { heading: "Media Kit", bullets: ["Cinider Logo (PNG, SVG)", "Cinider Icon (PNG, SVG)", "Cinider Wordmark (PNG, SVG)", "Brand Guidelines PDF available on request"] },
  { heading: "Company Facts", bullets: ["Founded: 2025", "Headquarters: Wilmington, DE", "Business Model: Ad-Supported Free Streaming", "Platform: Web, Mobile PWA"] },
  { heading: "Press Contact", paragraphs: ["Email: press@bingbloom.com — we aim to respond within 24 hours."] },
];
export default function MediaCenter() {
  return <LegalPage title="Media Center" description="Press releases, company information, and media resources for Cinider." intro="Welcome to the Cinider Media Center. Here you'll find press releases, company information, and media resources." sections={sections} />;
}
