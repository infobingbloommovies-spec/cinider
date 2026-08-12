import LegalPage from "@/components/LegalPage";
const sections = [
  { heading: "About MovieBox", paragraphs: ["MovieBox is a free, ad-supported streaming platform offering movies, TV shows, live channels, music, and podcasts. We are building the future of accessible entertainment."] },
  { heading: "Media Kit", bullets: ["MovieBox Logo (PNG, SVG)", "MovieBox Icon (PNG, SVG)", "MovieBox Wordmark (PNG, SVG)", "Brand Guidelines PDF available on request"] },
  { heading: "Company Facts", bullets: ["Founded: 2025", "Headquarters: Wilmington, DE", "Business Model: Ad-Supported Free Streaming", "Platform: Web, Mobile PWA"] },
  { heading: "Press Contact", paragraphs: ["Email: press@bingbloom.com — we aim to respond within 24 hours."] },
];
export default function MediaCenter() {
  return <LegalPage title="Media Center" description="Press releases, company information, and media resources for MovieBox." intro="Welcome to the MovieBox Media Center. Here you'll find press releases, company information, and media resources." sections={sections} />;
}
