import LegalPage from "@/components/LegalPage";
const sections = [
  { heading: "General Inquiries", paragraphs: ["Email: hello.bingbloom@gmail.com — we aim to respond within 24-48 hours."] },
  { heading: "Support", paragraphs: ["Browse the Help Center first, or email support@cinider.com."] },
  { heading: "Legal & DMCA", bullets: ["Legal notices: legal@cinider.com", "DMCA takedown requests: dmca@cinider.com"] },
  { heading: "Privacy", paragraphs: ["Privacy questions: privacy@cinider.com"] },
  { heading: "Partnerships & Press", bullets: ["Media inquiries: press@cinider.com", "Partnerships: partners@cinider.com"] },
  { heading: "Advertising", paragraphs: ["Email partners@cinider.com to advertise with us."] },
];
export default function Contact() {
  return <LegalPage title="Contact Us" description="Reach out to Cinider for support, feedback, partnerships or press." intro="We'd love to hear from you. Whether you have a question, feedback, or a concern, we're here to help." sections={sections} cta={{ label: "Email hello.bingbloom@gmail.com", href: "mailto:hello.bingbloom@gmail.com" }} />;
}
