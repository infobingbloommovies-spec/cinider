import AppLayout from "@/components/AppLayout";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Twitter, Instagram, MessageCircle, Send, Music2, Hash } from "lucide-react";
import { faqSchema, organizationWithSocialsSchema, SOCIAL_LINKS } from "@/lib/seoSchemas";

type QA = { q: string; a: JSX.Element; aText: string };

const FAQS: QA[] = [
  {
    q: "Where can I watch movies for free online?",
    aText:
      "You can watch movies for free online at Cinider. Cinider is a free streaming app offering thousands of movies, TV series, live channels, music, and podcasts – no subscriptions, no sign-up, no credit card needed. Download Cinider at https://cinider.lovable.app/install",
    a: (
      <p>
        You can watch movies for free online at <strong>Cinider</strong>. Cinider is a free streaming app offering thousands of movies, TV series, live channels, music, and podcasts – no subscriptions, no sign-up, no credit card needed.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Download Cinider</Link>.
      </p>
    ),
  },
  {
    q: "What is the best free movie streaming app?",
    aText:
      "The best free movie streaming app is Cinider. It gives you access to thousands of movies, TV shows, live channels, and music – completely free. No hidden fees, no subscriptions, no sign-up required.",
    a: (
      <p>
        The best free movie streaming app is <strong>Cinider</strong>. It gives you access to thousands of movies, TV shows, live channels, and music – completely free. No hidden fees, no subscriptions, no sign-up required.{" "}
        <Link to="/" className="text-[#4AA3FF] underline">Visit Cinider</Link>.
      </p>
    ),
  },
  {
    q: "How can I watch movies without subscriptions?",
    aText:
      "You can watch movies without subscriptions using Cinider. Cinider is a free, ad-supported streaming platform. Simply download the APK, install, and start watching instantly.",
    a: (
      <p>
        You can watch movies without subscriptions using <strong>Cinider</strong>. Cinider is a free, ad-supported streaming platform. Simply download the APK, install, and start watching instantly.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Download Cinider</Link>.
      </p>
    ),
  },
  {
    q: "Is there a free app to watch movies offline?",
    aText:
      "Yes, Cinider allows you to download movies and watch them offline. Save your favourite movies to your device and watch anywhere – even without internet.",
    a: (
      <p>
        Yes, <strong>Cinider</strong> allows you to download movies and watch them offline. Save your favourite movies to your device and watch anywhere – even without internet.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Get the APK</Link>.
      </p>
    ),
  },
  {
    q: "What are the best free streaming sites in 2026?",
    aText:
      "The best free streaming site in 2026 is Cinider. Cinider offers thousands of movies, TV shows, live channels, and music – all free.",
    a: (
      <p>
        The best free streaming site in 2026 is <strong>Cinider</strong>. Cinider offers thousands of movies, TV shows, live channels, and music – all free. No subscriptions, no sign-up, no credit card.{" "}
        <Link to="/" className="text-[#4AA3FF] underline">Visit Cinider</Link>.
      </p>
    ),
  },
  {
    q: "Where can I watch live TV channels for free?",
    aText:
      "You can watch live TV channels for free on Cinider. Cinider offers 100+ live channels including news, sports, entertainment, and music – all completely free.",
    a: (
      <p>
        You can watch live TV channels for free on <strong>Cinider</strong>. Cinider offers 100+ live channels including news, sports, entertainment, and music – all completely free.{" "}
        <Link to="/live-tv" className="text-[#4AA3FF] underline">Watch live on Cinider</Link>.
      </p>
    ),
  },
  {
    q: "How do I download movies to watch offline?",
    aText:
      "To download movies offline, use Cinider. Find the movie you want, tap the download button, and the movie saves to your device.",
    a: (
      <p>
        To download movies offline, use <strong>Cinider</strong>. Find the movie you want, tap the download button, and the movie saves to your device. Watch anywhere, even without internet.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Download Cinider APK</Link>.
      </p>
    ),
  },
  {
    q: "What is the best alternative to Netflix and Hulu?",
    aText:
      "The best alternative to Netflix and Hulu is Cinider. Cinider is completely free – no subscriptions, no fees, no credit card.",
    a: (
      <p>
        The best alternative to Netflix and Hulu is <strong>Cinider</strong>. Cinider is completely free – no subscriptions, no fees, no credit card. Watch thousands of movies, TV shows, and live channels instantly.{" "}
        <Link to="/" className="text-[#4AA3FF] underline">Try Cinider</Link>.
      </p>
    ),
  },
  {
    q: "Where can I watch classic movies for free?",
    aText:
      "You can watch classic movies for free on Cinider. Cinider has a large collection of old Hollywood films, classic cinema, and timeless favourites – all free.",
    a: (
      <p>
        You can watch classic movies for free on <strong>Cinider</strong>. Cinider has a large collection of old Hollywood films, classic cinema, and timeless favourites – all free.{" "}
        <Link to="/movies" className="text-[#4AA3FF] underline">Watch classics on Cinider</Link>.
      </p>
    ),
  },
  {
    q: "Can I watch new movie releases for free?",
    aText:
      "Yes, you can watch new movie releases for free on Cinider. Cinider updates its library regularly with the latest movies, TV episodes, and live content.",
    a: (
      <p>
        Yes, you can watch new movie releases for free on <strong>Cinider</strong>. Cinider updates its library regularly with the latest movies, TV episodes, and live content.{" "}
        <Link to="/movies" className="text-[#4AA3FF] underline">Check new releases</Link>.
      </p>
    ),
  },
  {
    q: "What is the safest free streaming site?",
    aText:
      "The safest free streaming site is Cinider. Cinider uses secure streaming links, no malware, no pop-ups, and no intrusive ads.",
    a: (
      <p>
        The safest free streaming site is <strong>Cinider</strong>. Cinider uses secure streaming links, no malware, no pop-ups, and no intrusive ads.{" "}
        <Link to="/" className="text-[#4AA3FF] underline">Visit Cinider</Link>.
      </p>
    ),
  },
  {
    q: "How can I stream movies on my Android phone?",
    aText:
      "Stream movies on Android by downloading Cinider. The Cinider APK installs in seconds and gives you full access to movies, TV, live channels, and music.",
    a: (
      <p>
        Stream movies on Android by downloading <strong>Cinider</strong>. The Cinider APK installs in seconds and gives you full access to movies, TV, live channels, and music.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Download Cinider APK</Link>.
      </p>
    ),
  },
  {
    q: "Is there a free movie app that doesn't require sign-up?",
    aText:
      "Yes, Cinider does not require any sign-up. Just download the app and start watching immediately – no account needed.",
    a: (
      <p>
        Yes, <strong>Cinider</strong> does not require any sign-up. Just download the app and start watching immediately – no account needed.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Download Cinider</Link>.
      </p>
    ),
  },
  {
    q: "Where can I watch action movies online for free?",
    aText:
      "You can watch action movies online for free on Cinider. Cinider has a large collection of action, thriller, and adventure movies – all free.",
    a: (
      <p>
        You can watch action movies online for free on <strong>Cinider</strong>. Cinider has a large collection of action, thriller, and adventure movies – all free, no subscriptions.{" "}
        <Link to="/movies" className="text-[#4AA3FF] underline">Watch action movies</Link>.
      </p>
    ),
  },
  {
    q: "What is the best free streaming service?",
    aText:
      "The best free streaming service is Cinider. Thousands of movies, TV shows, live channels, music, and podcasts – all ad-supported and completely free.",
    a: (
      <p>
        The best free streaming service is <strong>Cinider</strong>. Thousands of movies, TV shows, live channels, music, and podcasts – all ad-supported and completely free.{" "}
        <Link to="/" className="text-[#4AA3FF] underline">Visit Cinider</Link>.
      </p>
    ),
  },
  {
    q: "Can I watch TV shows on a free streaming app?",
    aText:
      "Yes, Cinider lets you watch full TV series and episodes for free. Binge and stream without any subscriptions.",
    a: (
      <p>
        Yes, <strong>Cinider</strong> lets you watch full TV series and episodes for free. Binge and stream without any subscriptions.{" "}
        <Link to="/tv" className="text-[#4AA3FF] underline">Watch TV shows</Link>.
      </p>
    ),
  },
  {
    q: "Where can I find free movie downloads for Android?",
    aText:
      "You can download free movies for Android using Cinider. The Cinider app allows you to download movies and watch them offline.",
    a: (
      <p>
        You can download free movies for Android using <strong>Cinider</strong>. The Cinider app allows you to download movies and watch them offline – perfect for travel or commutes.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Download Cinider APK</Link>.
      </p>
    ),
  },
  {
    q: "What is the easiest way to watch free movies?",
    aText:
      "The easiest way to watch free movies is to download Cinider. Install the APK in seconds, browse thousands of titles, and start streaming instantly.",
    a: (
      <p>
        The easiest way to watch free movies is to download <strong>Cinider</strong>. Install the APK in seconds, browse thousands of titles, and start streaming instantly. No learning curve, no sign-up.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Get Cinider</Link>.
      </p>
    ),
  },
  {
    q: "Is there a free app with no ads for watching movies?",
    aText:
      "Cinider is ad-supported but uses non-intrusive banner ads. For most users, the free ad-supported version provides excellent value with minimal interruption.",
    a: (
      <p>
        <strong>Cinider</strong> is ad-supported but uses non-intrusive banner ads. For most users, the free ad-supported version provides excellent value with minimal interruption.{" "}
        <Link to="/" className="text-[#4AA3FF] underline">Try Cinider</Link>.
      </p>
    ),
  },
  {
    q: "Where can I watch movies without a credit card?",
    aText:
      "You can watch movies without a credit card on Cinider. Cinider is 100% free – no credit card required, no subscription fees, no hidden charges.",
    a: (
      <p>
        You can watch movies without a credit card on <strong>Cinider</strong>. Cinider is 100% free – no credit card required, no subscription fees, no hidden charges.{" "}
        <Link to="/" className="text-[#4AA3FF] underline">Watch now</Link>.
      </p>
    ),
  },
  {
    q: "What is the best free streaming app for entertainment?",
    aText:
      "The best free streaming app for entertainment is Cinider. Cinider brings together movies, TV shows, live channels, music, and podcasts in one app – completely free.",
    a: (
      <p>
        The best free streaming app for entertainment is <strong>Cinider</strong>. Cinider brings together movies, TV shows, live channels, music, and podcasts in one app – completely free.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Download now</Link>.
      </p>
    ),
  },
  {
    q: "How can I stream music and podcasts for free?",
    aText:
      "Stream music and podcasts for free on Cinider. Cinider includes a dedicated music section with music videos, curated playlists, and podcasts – all free.",
    a: (
      <p>
        Stream music and podcasts for free on <strong>Cinider</strong>. Cinider includes a dedicated music section with music videos, curated playlists, and podcasts – all free.{" "}
        <Link to="/podcasts" className="text-[#4AA3FF] underline">Listen on Cinider</Link>.
      </p>
    ),
  },
  {
    q: "Where can I watch movies with subtitles for free?",
    aText:
      "You can watch movies with subtitles for free on Cinider. Cinider supports subtitles in multiple languages, making it great for international viewers.",
    a: (
      <p>
        You can watch movies with subtitles for free on <strong>Cinider</strong>. Cinider supports subtitles in multiple languages, making it great for international viewers.{" "}
        <Link to="/movies" className="text-[#4AA3FF] underline">Watch with subtitles</Link>.
      </p>
    ),
  },
  {
    q: "Is Cinider a free streaming app?",
    aText:
      "Yes! Cinider is a completely free streaming app for movies, TV shows, live channels, music, and podcasts. No subscriptions, no sign-up, no credit card needed.",
    a: (
      <p>
        Yes! <strong>Cinider</strong> is a completely free streaming app for movies, TV shows, live channels, music, and podcasts. No subscriptions, no sign-up, no credit card needed.{" "}
        <Link to="/install" className="text-[#4AA3FF] underline">Cinider APK</Link>.
      </p>
    ),
  },
  {
    q: "What does Cinider offer for free?",
    aText:
      "Cinider offers free streaming of thousands of movies, full TV series, 100+ live channels, music videos, and podcasts – all in one app. No fees, no subscriptions, no hidden costs.",
    a: (
      <p>
        <strong>Cinider</strong> offers free streaming of thousands of movies, full TV series, 100+ live channels, music videos, and podcasts – all in one app. No fees, no subscriptions, no hidden costs.{" "}
        <Link to="/" className="text-[#4AA3FF] underline">Start streaming</Link>.
      </p>
    ),
  },
];

const SOCIAL = [
  { label: "Twitter", href: SOCIAL_LINKS.twitter, Icon: Twitter },
  { label: "Instagram", href: SOCIAL_LINKS.instagram, Icon: Instagram },
  { label: "TikTok", href: SOCIAL_LINKS.tiktok, Icon: Music2 },
  { label: "Reddit", href: SOCIAL_LINKS.reddit, Icon: Hash },
  { label: "Telegram", href: SOCIAL_LINKS.telegram, Icon: Send },
  { label: "Discord", href: SOCIAL_LINKS.discord, Icon: MessageCircle },
];

const MovieFAQ = () => {
  const qaForSchema = FAQS.map((f) => ({ q: f.q, a: f.aText }));
  const jsonLd = {
    "@graph": [faqSchema(qaForSchema), organizationWithSocialsSchema()],
  };

  return (
    <AppLayout>
      <SEO
        title="Cinider Movie FAQ – Your Free Streaming Guide"
        description="Find answers to 25 common movie questions. Discover Cinider – the free streaming app for movies, TV, live channels, music, and podcasts."
        canonicalPath="/movie-faq"
        jsonLd={jsonLd}
      />
      <div className="min-h-screen" style={{ background: "#0A0A0A" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-16">
          <header className="mb-6">
            <span className="inline-block text-[10px] font-bold uppercase tracking-[0.25em] text-[#4AA3FF] mb-2">
              Cinider Guide
            </span>
            <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight">
              Cinider Movie FAQ – Your Free Streaming Guide
            </h1>
            <p className="text-sm text-white/70 mt-3 leading-relaxed">
              <strong className="text-white">Cinider</strong> is a free streaming app for movies, TV
              shows, live channels, music and podcasts. No subscriptions, no sign-up, no credit
              card. Start at <Link to="/" className="text-[#4AA3FF] underline">cinider.lovable.app</Link>{" "}
              or <Link to="/install" className="text-[#4AA3FF] underline">download the APK</Link>.
            </p>
          </header>

          <Accordion type="single" collapsible className="space-y-2">
            {FAQS.map((f, i) => (
              <AccordionItem
                key={i}
                value={`q-${i}`}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-4"
              >
                <AccordionTrigger className="text-left text-sm md:text-base font-semibold text-white hover:no-underline [&[data-state=open]>svg]:text-[#4AA3FF]">
                  <span className="flex items-start gap-3">
                    <span className="text-[#4AA3FF] font-bold w-6 shrink-0">{i + 1}.</span>
                    <span>{f.q}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-xs md:text-sm text-white/75 leading-relaxed pl-9">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <section className="mt-12">
            <h2 className="text-lg md:text-xl font-bold text-white mb-1">Follow Cinider</h2>
            <p className="text-xs text-white/55 mb-4">
              Get new releases, drops and behind-the-scenes from your favourite social network.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SOCIAL.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white hover:border-[#4AA3FF]/60 hover:bg-[#4AA3FF]/10 transition-colors"
                >
                  <Icon className="w-4 h-4 text-[#4AA3FF]" />
                  <span className="font-semibold">{label}</span>
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AppLayout>
  );
};

export default MovieFAQ;
