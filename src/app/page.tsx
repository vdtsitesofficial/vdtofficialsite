"use client";

/* ───────────────────────────────────────────────────────────────
 * Homepage — mounts the laptop-zoom-v2 lab as a static experience.
 *
 * The lab's body markup is rendered here as JSX. The lab's CSS,
 * fonts, GSAP, importmap, and JS modules are loaded from /lab/*
 * (mirrored from C:/Websites/VDT/laptop-zoom-v2/ by an xcopy on
 * disk into public/lab/). Lab JS expects all of its DOM nodes to
 * exist before it runs, so we mount the scripts with
 * strategy="afterInteractive".
 *
 * The dev-only #cp tuning panel from the lab is intentionally
 * omitted from this JSX; main.js's bindTuningPanel() bails out
 * cleanly when #cp isn't present (guarded in /lab/main.js).
 * ─────────────────────────────────────────────────────────────── */

import Script from "next/script";
import MobileActionBar from "@/components/MobileActionBar";
import MobileHomeHero from "@/components/MobileHomeHero";
import { LAB_V } from "@/lib/labVersion";
import { TESTIMONIALS, GOOGLE_REVIEWS_URL } from "@/lib/testimonials";
import { HOME_FAQS } from "@/lib/faqs";
import { PRICE_BUILD_FROM, PRICE_MONTHLY } from "@/lib/pricing";
import ZohoPartnerBadge from "@/components/ZohoPartnerBadge";
import TurnstileField from "@/components/TurnstileField";

// Three.js / polygon-clipping importmap — shared by hero.js and main.js.
const IMPORTMAP = JSON.stringify({
  imports: {
    three: "https://unpkg.com/three@0.160.0/build/three.module.js",
    "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/",
    "polygon-clipping": "https://esm.sh/polygon-clipping@0.15.3",
  },
});

// Reviews for the marquee, injected rather than left to the copy baked
// into public/lab/testimonials.js. That copy had drifted to 6 of the 18
// reviews with one of them misquoted; lib/testimonials.ts is the single
// source now and the lab array is only a standalone fallback.
//
// `<` is escaped because this string is interpolated into an inline
// <script type="module">, where a literal `</script` inside a JS string
// would still close the tag.
const CAROUSEL_REVIEWS = JSON.stringify(
  TESTIMONIALS.map((t) => ({
    name: t.author,
    rating: 5,
    quote: t.quote,
    avatar: t.avatar,
  })),
).replace(/</g, "\\u003c");

// Module-script body for the post-DOM lab init. Keeping this as a
// template string (rather than scattered <script> tags) ensures the
// imports resolve in a single module graph and the order is fixed.
const LAB_MODULES = `
  import { initVdtTestimonials } from '/lab/testimonials.js?v=${LAB_V}';
  import { initVdtHero }         from '/lab/hero.js?v=${LAB_V}';
  import { initVdtPortfolio }    from '/lab/portfolio.js?v=${LAB_V}';
  import { initFluidFooter }     from '/lab/footer.js?v=${LAB_V}';

  const tRoot = document.querySelector('[data-vdt-testimonials]');
  if (tRoot) initVdtTestimonials({ root: tRoot, testimonials: ${CAROUSEL_REVIEWS} });

  // The laptop-screen hero only exists on desktop now (the .zoom-hero is
  // display:none ≤720px) — skip its Three.js init on phones so a hidden
  // canvas doesn't spin the GPU.
  if (window.innerWidth > 720) {
    document.querySelectorAll('.vdt-hero').forEach((el) => {
      initVdtHero({ root: el, enableCursor: !el.closest('#screen-overlay') });
    });
  }

  document.querySelectorAll('[data-vdt-portfolio]').forEach((el) => {
    initVdtPortfolio({ root: el, enableKeyboard: true, enableDrag: true });
  });

  // Skip the GPU-heavy Navier-Stokes wordmark sim on phones — the
  // cursor-driven effect never gets used on touch devices, the canvas
  // burns battery, and the @media (max-width: 720px) rule in
  // footer.css promotes the static fallback wordmark in its place.
  const flBand     = document.querySelector('[data-vdt-fl-band]');
  const flCanvas   = document.querySelector('[data-vdt-fl-canvas]');
  const flFallback = document.querySelector('[data-vdt-fl-fallback]');
  if (flBand && flCanvas && window.innerWidth > 720) {
    initFluidFooter({ wrap: flBand, canvas: flCanvas, fallback: flFallback, word: 'VDTSITES' });
  }

  const yearEl = document.querySelector('[data-vdt-fl-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Signal to the anchor-link interceptor below that every lab module
  // has finished its first applyLayout()/render(). Header nav clicks
  // that fire before this flag will queue and wait for it.
  window.__vdtLabReady = true;
  window.dispatchEvent(new Event('vdt-lab-ready'));
`;

// Anchor-link interceptor. Catches clicks on [href^="#"] and waits for
// window.__vdtLabReady (set at the end of LAB_MODULES above) before
// scrolling. Without this, clicking Portfolio in the header during the
// first ~300ms after page load lands on a carousel whose JS hasn't
// applied its 3D-transform CSS variables yet — the cards appear stacked
// instead of unfolded.
const ANCHOR_DEFER = `
  (function () {
    const MAX_WAIT_MS = 2000;
    const POLL_MS = 50;

    function smoothScrollTo(hash) {
      const id = hash.replace(/^#/, '');
      if (!id) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.location.hash = hash;
    }

    function awaitReady(then) {
      if (window.__vdtLabReady) { then(); return; }
      let waited = 0;
      const iv = setInterval(() => {
        waited += POLL_MS;
        if (window.__vdtLabReady || waited >= MAX_WAIT_MS) {
          clearInterval(iv);
          then();
        }
      }, POLL_MS);
    }

    document.addEventListener('click', (e) => {
      // Only handle plain left-clicks on anchor links pointing at this
      // page's sections. Let cmd/ctrl-click, middle-click, etc. through
      // (so "open in new tab" still works).
      if (e.defaultPrevented) return;
      if (e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      // Same-page anchors: '#xxx' or '/#xxx' (this page is /)
      let hash = '';
      if (href.startsWith('#')) hash = href;
      else if (href === '/' || href === '') hash = '';
      else if (href.startsWith('/#')) hash = href.slice(1);
      else return; // external/other-route, let browser handle it

      e.preventDefault();
      awaitReady(() => smoothScrollTo(hash));
    });

    // Initial-load hash handling: when the homepage is hit with a hash
    // already in the URL (e.g., user followed /#portfolio from /blog),
    // the browser instantly jumps to the anchor before lab JS has had
    // a chance to render the destination. We reset scroll to top right
    // away, then smooth-scroll to the hash once __vdtLabReady is set.
    if (window.location.hash) {
      const initialHash = window.location.hash;
      window.scrollTo(0, 0);
      // Suppress any further default browser scroll-restoration to the hash.
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      awaitReady(() => smoothScrollTo(initialHash));
    }
  })();
`;

export default function Home() {
  return (
    <>
      {/* Lab head deps — Next hoists <link>/<script> elements into <head>.
          Font preconnects are NOT repeated here (they're already in
          app/layout.tsx's <head>); the browser dedupes them but it bloats
          the HTML otherwise. */}
      <link
        href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Roboto:wght@300..900&family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Archivo+Black&family=Space+Mono:wght@400;700&display=swap"
        rel="stylesheet"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=JetBrains+Mono:wght@700&display=swap"
        rel="stylesheet"
      />
      {/* Zoom-hero image preloads. These live HERE, not in the root layout,
          so only the homepage pays for them — every other route was fetching
          two large images it never renders. They're the biggest assets above
          the fold and the lab JS waits for both before fading out the loading
          overlay, so preloading shaves the perceived blank window on slow
          networks. Media-gated so phones don't pull the desktop asset.
          ⚠️ The href here MUST match the <picture>/<img> below exactly —
          same file AND same ?v= — or the preload is wasted and the image
          downloads twice. */}
      {/* Mobile no longer preloads the zoom-hero assets: phones get the
          editorial red-line hero (MobileHomeHero) instead of the laptop
          zoom (2026-08-03), so background-mobile.png / laptop-mobile.png
          preloads were dropped along with the #m-intro overlay. */}
      <link
        rel="preload"
        as="image"
        href={`/lab/assets/background.webp?v=${LAB_V}`}
        media="(min-width: 721px)"
      />
      <link
        rel="preload"
        as="image"
        href={`/lab/assets/laptop.webp?v=${LAB_V}`}
        media="(min-width: 721px)"
      />

      <link rel="stylesheet" href={`/lab/style.css?v=${LAB_V}`} />
      <link rel="stylesheet" href={`/lab/hero.css?v=${LAB_V}`} />
      <link rel="stylesheet" href={`/lab/portfolio.css?v=${LAB_V}`} />
      <link rel="stylesheet" href={`/lab/footer.css?v=${LAB_V}`} />
      <link rel="stylesheet" href={`/lab/testimonials.css?v=${LAB_V}`} />
      <link rel="stylesheet" href={`/lab/contact-card.css?v=${LAB_V}`} />
      <link rel="stylesheet" href={`/lab/faq.css?v=${LAB_V}`} />
      <link rel="stylesheet" href={`/lab/process-scroll.css?v=${LAB_V}`} />
      {/* The laptop zoom is desktop-only now — phones get MobileHomeHero.
          mobile-intro.css/.js and the #m-intro overlay were removed with
          the swap (2026-08-03; see git history to restore). */}
      <style>{`
        @media (max-width: 720px) {
          #zoom-header, .zoom-hero { display: none; }
          /* The real site header. main.js used to fade it in by writing
             an inline opacity as the zoom progressed, but it no longer
             runs on phones — so pin it visible here. !important beats
             that inline style if a stale main.js ever does run. */
          #site-chrome {
            opacity: 1 !important;
            pointer-events: auto;
          }
        }
      `}</style>

      {/* GSAP CDN. App Router only allows beforeInteractive in the
          root layout, so we use afterInteractive here. contact-card.js
          (also afterInteractive) loads after GSAP regardless of strategy
          order because Next inlines them on the page in DOM order. */}
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"
        strategy="afterInteractive"
      />

      {/* importmap MUST appear before any module script that uses
          its bare specifiers. next/script with type="importmap"
          doesn't work; render as raw JSX so it lands in <head>. */}
      <script
        type="importmap"
        dangerouslySetInnerHTML={{ __html: IMPORTMAP }}
      />

      {/* WebSite entity — declared once here so /work and /blog pages can
          reference it via isPartOf {"@id": ".../#website"} without dangling. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": "https://vdtsites.com/#website",
            url: "https://vdtsites.com",
            name: "VDT Sites",
            publisher: { "@id": "https://vdtsites.com/#business" },
          }),
        }}
      />

      {/* Local-business structured data — the machine-readable card Google
          uses for local rankings ("website design Nanaimo / Vancouver Island").
          NAP matches the public contact card (vault: Projects/VDT/Contact Card). */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            "@id": "https://vdtsites.com/#business",
            name: "VDT Sites",
            description:
              "Custom website design for small businesses in Nanaimo and across Vancouver Island, BC.",
            url: "https://vdtsites.com",
            telephone: "+1-250-616-2087",
            email: "vdtsites@gmail.com",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Nanaimo",
              addressRegion: "BC",
              addressCountry: "CA",
            },
            // Mirrors the Google Business Profile service areas exactly —
            // if you change one, change the other. VDT serves all of Canada,
            // but the listed area is deliberately narrowed to Vancouver
            // Island + the Lower Mainland (Sem's call, 2026-07-26): a tight
            // radius ranks better than a broad one, and GBP caps at 20 areas.
            areaServed: [
              { "@type": "Place", name: "Vancouver Island" },
              { "@type": "City", name: "Nanaimo" },
              { "@type": "City", name: "Lantzville" },
              { "@type": "City", name: "Parksville" },
              { "@type": "City", name: "Qualicum Beach" },
              { "@type": "City", name: "Nanoose Bay" },
              { "@type": "City", name: "Ladysmith" },
              { "@type": "City", name: "Chemainus" },
              { "@type": "City", name: "Duncan" },
              { "@type": "City", name: "Port Alberni" },
              { "@type": "City", name: "Courtenay" },
              { "@type": "City", name: "Comox" },
              { "@type": "City", name: "Campbell River" },
              { "@type": "City", name: "Tofino" },
              { "@type": "City", name: "Victoria" },
              { "@type": "Place", name: "Metro Vancouver" },
              { "@type": "City", name: "Vancouver" },
              { "@type": "City", name: "Richmond" },
              { "@type": "City", name: "Burnaby" },
              { "@type": "City", name: "Surrey" },
            ],
            // Ties this site to the Google Business Profile ("VDT Sites",
            // Website designer, Nanaimo) so Google treats the two as ONE
            // entity instead of guessing. Stable CID URL — deliberately NOT
            // a share.google/… short link, those rot (see vault: UniSol
            // Accounting/Decisions).
            //
            // Facebook added 2026-08-15. The Page had no username until that
            // day, so its only address was facebook.com/profile.php?id=615903…
            // which is not a stable public identifier and was not worth
            // claiming here. It is now facebook.com/VDTSites, and the Page,
            // the Instagram account and the Business Profile all read
            // "VDT Sites", so all three can be asserted as one entity.
            // If the Facebook username is ever changed, change it here too or
            // this becomes a 404 that Google reads as a bad entity claim.
            //
            // Directory profiles added 2026-10-11 (each URL opened and
            // confirmed live that day). Clutch and GoodFirms are the two
            // sources AI answers cite most for "web designer Nanaimo", so
            // tying them to this entity is the point. Same rule as above:
            // a profile that moves or dies comes out of this list.
            sameAs: [
              "https://www.instagram.com/vdtsites",
              "https://www.facebook.com/VDTSites",
              "https://maps.google.com/?cid=10419426377693999665",
              "https://clutch.co/profile/vdt-sites",
              "https://www.goodfirms.co/company/vdt-sites",
              "https://www.yelp.ca/biz/vdt-sites-nanaimo",
              "https://www.bbb.org/ca/bc/nanaimo/profile/website-maintenance/vdt-sites-0047-235975986",
              "https://www.vilocal.ca/biz/34132/vdt-sites",
            ],
            logo: "https://vdtsites.com/vdt-glass-logo.png",
            image: "https://vdtsites.com/og-vdtsites.jpg",
            // The business was registered in 2026; Sem and Phillip have been
            // building sites since 2022. Listings carry the 2026 date (Sem,
            // 2026-10-11), so this must match them, not the earlier start.
            foundingDate: "2026",
            // Matches the Business Profile's "Open 24 hours" (set 2026-07-26).
            openingHoursSpecification: {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ],
              opens: "00:00",
              closes: "23:59",
            },
            hasMap: "https://maps.google.com/?cid=10419426377693999665",
            priceRange: "$$",
            knowsAbout: [
              "website design",
              "web development",
              "SEO",
              "small business websites",
            ],
          }),
        }}
      />

      {/* FAQ structured data. NOTE: Google deprecated FAQ *rich results* on
          2026-05-07, so this will NOT produce the old dropdowns under the
          search listing. The markup itself is not deprecated and is still
          read by Bingbot, PerplexityBot and the RAG crawlers behind ChatGPT
          and Copilot — which is the point now that Google's own "Ask" feature
          answers from the profile, the reviews and THIS SITE. Keep in sync
          with the visible <details> list below. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": "https://vdtsites.com/#faq",
            mainEntity: HOME_FAQS.map(({ q, a }) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            })),
          }),
        }}
      />

      {/* Pre-zoom transparent header */}
      <header id="zoom-header" className="zoom-header">
        <a className="zh-brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="zh-mark" src="/vdt-glass-logo.png" alt="VDT Sites" />
          <span>VDT&nbsp;SITES</span>
        </a>
        {/* No "Home" link at any width: the brand mark to the left is already
            the home link, and dropping the duplicate is what buys room for
            Services. Which items drop at which width is in style.css. */}
        {/* "Work" points at /work (the eight written case studies), not at
            the #portfolio carousel below. The carousel is a glance; /work is
            the proof, and it used to be reachable only from the footer.
            It also happens to be narrower than "Portfolio", which is what
            keeps this row fitting on a phone. */}
        <nav className="zh-nav">
          <a href="/work" data-nav="work">Work</a>
          <a href="/services" data-nav="services">Services</a>
          <a href="/reviews" data-nav="reviews">Reviews</a>
          <a href="/about" data-nav="about">About</a>
          <a href="/blog" data-nav="blog">Blog</a>
          <a href="/contact">Contact&nbsp;Us</a>
          {/* Collapses the row to Contact + burger and opens <MobileDrawer>,
              which carries all six. See layout.tsx. */}
          <button
            className="vdt-burger"
            type="button"
            data-vdt-burger
            aria-label="Menu"
            aria-expanded="false"
            aria-controls="vdt-drawer"
          >
            <span /><span /><span />
          </button>
        </nav>
      </header>

      {/* Mobile laptop tuner — appears only when ?tune is in the URL
          (e.g. vdtsites.com/?tune). Lets you live-drag the laptop's Y
          (vertical), W (size), and X (horizontal) on a phone, see the
          numbers, then Copy them as JSON to paste back. Hidden in the
          DOM by default — the anchor-defer script below shows it. */}
      <div
        id="mobile-tuner"
        style={{
          position: "fixed",
          top: 12,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 1000,
          width: "min(360px, calc(100vw - 24px))",
          padding: "14px 16px 12px",
          background: "rgba(13,13,13,0.92)",
          color: "#f4efe6",
          borderRadius: 14,
          fontFamily: "'JetBrains Mono', ui-monospace, monospace",
          fontSize: 12,
          letterSpacing: "0.02em",
          boxShadow: "0 18px 40px -12px rgba(0,0,0,0.5)",
          backdropFilter: "blur(12px)",
          display: "none",
          pointerEvents: "auto",
          touchAction: "manipulation",
        }}
        aria-hidden="true"
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
            paddingBottom: 8,
            borderBottom: "1px solid rgba(244,239,230,0.15)",
          }}
        >
          <span
            style={{
              fontSize: 10,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              opacity: 0.7,
            }}
          >
            Laptop tuner
          </span>
          <button
            id="mt-copy"
            type="button"
            style={{
              padding: "5px 10px",
              fontFamily: "inherit",
              fontSize: 10,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              background: "#dc2626",
              color: "#fff",
              border: "none",
              borderRadius: 999,
              cursor: "pointer",
            }}
          >
            Copy
          </button>
        </div>
        {/* Y slider */}
        <label style={{ display: "block", marginBottom: 8 }}>
          <span style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>Y · vertical</span>
            <span id="mt-y-val" style={{ opacity: 0.8 }}>—</span>
          </span>
          <input
            id="mt-y"
            type="range"
            min="0"
            max="140"
            step="0.5"
            style={{ width: "100%", accentColor: "#dc2626" }}
          />
        </label>
        {/* W slider */}
        <label style={{ display: "block", marginBottom: 8 }}>
          <span style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>W · size</span>
            <span id="mt-w-val" style={{ opacity: 0.8 }}>—</span>
          </span>
          <input
            id="mt-w"
            type="range"
            min="40"
            max="180"
            step="0.5"
            style={{ width: "100%", accentColor: "#dc2626" }}
          />
        </label>
        {/* X slider */}
        <label style={{ display: "block", marginBottom: 8 }}>
          <span style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>X · horizontal</span>
            <span id="mt-x-val" style={{ opacity: 0.8 }}>—</span>
          </span>
          <input
            id="mt-x"
            type="range"
            min="0"
            max="100"
            step="0.5"
            style={{ width: "100%", accentColor: "#dc2626" }}
          />
        </label>
        {/* Screen-Y slider — moves the cream SCREEN up/down ON the laptop,
            independent of the laptop body. +up / -down. */}
        <label style={{ display: "block" }}>
          <span style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>Screen · up / down</span>
            <span id="mt-sy-val" style={{ opacity: 0.8 }}>—</span>
          </span>
          <input
            id="mt-sy"
            type="range"
            min="-20"
            max="20"
            step="0.25"
            style={{ width: "100%", accentColor: "#dc2626" }}
          />
        </label>
      </div>

      {/* Fixed post-zoom site chrome */}
      <header id="site-chrome" className="site-chrome">
        <a className="dest-brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="dest-mark" src="/vdt-glass-logo.png" alt="VDT Sites" />
          <span>VDT&nbsp;SITES</span>
        </a>
        <nav className="dest-nav">
          <a href="/work" data-nav="work">Work</a>
          <a href="/services" data-nav="services">Services</a>
          <a href="/reviews" data-nav="reviews">Reviews</a>
          <a href="/about" data-nav="about">About</a>
          <a href="/blog" data-nav="blog">Blog</a>
          <a href="/contact" className="dest-cta">Contact&nbsp;Us</a>
          <button
            className="vdt-burger"
            type="button"
            data-vdt-burger
            aria-label="Menu"
            aria-expanded="false"
            aria-controls="vdt-drawer"
          >
            <span /><span /><span />
          </button>
        </nav>
      </header>

      {/* Section 1: ZOOM HERO */}
      <section className="zoom-hero">
        {/* Loading overlay — fades out once main.js has confirmed
            both bg-image and laptop.png are .complete. Without this,
            slow mobile networks saw a transparent zoom-stage with the
            cream body bleeding through for ~3 seconds before the
            photo painted. Static dark base (#0f0c09) matches the
            photo's wood floor so the fade is seamless. */}
        {/* suppressHydrationWarning is load-bearing, not cosmetic. The
            failsafe script below adds .is-ready to this node during HTML
            parsing, which is BEFORE React hydrates. React then found the
            live DOM ("zoom-loading is-ready") disagreeing with what it
            rendered ("zoom-loading"), logged a hydration mismatch on every
            homepage load, and explicitly refused to patch the difference.
            Telling React this one node is externally managed is the correct
            fix: the alternative, moving the reveal into an effect, would
            lose the whole point of the failsafe, which is to clear the
            overlay even if the React/main.js path never runs. */}
        <div className="zoom-loading" aria-hidden="true" suppressHydrationWarning>
          <svg
            className="zoom-loading__mark"
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path
              d="M6,18 L84,18 L45,91 Z
                 M16,24 L84,24 L80,30 L19,30 Z
                 M48,30 L48,90 L45,94 L42,89 L42,30 Z
                 M54,36 L68,36 L60,50 L60,65 L54,76 Z
                 M36,63 L36,36 L14,36 L17,42 L25,42 Z"
            />
          </svg>
        </div>

        {/* Failsafe overlay clearer. This inline script runs during HTML
            parsing — BEFORE main.js loads — so it's immune to any crash
            in main.js or the other lab modules. Codex traced the
            "infinite loading" bug to main.js throwing at an unguarded
            DOM query before it ever reaches its own image-load gate, so
            the overlay's reveal logic never ran. This guarantees the
            overlay always clears: on window 'load' (all images in) and,
            as a hard cap, after 5s no matter what. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
              function reveal(){
                var el = document.querySelector('.zoom-loading');
                if (el) el.classList.add('is-ready');
              }
              if (document.readyState === 'complete') { reveal(); }
              else { window.addEventListener('load', reveal, { once: true }); }
              setTimeout(reveal, 5000);
            })();`,
          }}
        />

        {/* style.css hides .screen-overlay/.hero-text/.scroll-cue until
            main.js adds .is-init ("pre-init visibility gate"), so a JS
            failure shows a clean static scene instead of the parked
            mid-animation state. True no-JS browsers would never get
            .is-init at all — reveal everything statically for them. */}
        <noscript>
          <style>{`.zoom-stage .screen-overlay,.zoom-stage .hero-text,.zoom-stage .scroll-cue{visibility:visible !important}`}</style>
        </noscript>

        <div className="zoom-stage">
          {/* Background plate. Browser picks the right asset by media query;
              the fallback <img.bg-image> stays in the DOM either way so
              main.js's document.querySelector('.bg-image') keeps working
              (it sets transform/objectPosition/opacity each frame). */}
          <picture>
            <source
              media="(max-width: 720px)"
              srcSet={`/lab/assets/background-mobile.png?v=${LAB_V}`}
            />
            {/* loading="lazy" is what stops PHONES from downloading this:
                the whole .zoom-hero is display:none ≤720px, and lazy
                images inside a display:none subtree are never fetched.
                Desktop is unaffected — the media-gated preload above has
                the bytes in cache before this img resolves. */}
            <img
              className="bg-image"
              src={`/lab/assets/background.webp?v=${LAB_V}`}
              alt="VDT Sites: custom website design for small businesses, set in a warm modern workspace"
              loading="lazy"
              decoding="async"
            />
          </picture>
          {/* "BUILT FOR YOU" is a visual poster, not the page's semantic
              heading. The real H1 lives inside the post-zoom hero (Website
              Design). Demoting this from <h1> to a presentational <div>
              avoids the multi-H1 SEO ding. */}
          <div className="hero-text" role="presentation" aria-hidden="true">
            <span className="hero-text__main">BUILT&nbsp;FOR&nbsp;YOU</span>
            <span className="hero-text__tag">
              Student&nbsp;Pricing, <em>Agency&nbsp;Quality</em>
            </span>
          </div>

          <div className="laptop-wrap">
            {/* Mobile gets a smaller laptop PNG (820px vs 1536px). The
                zoom scales the laptop ~10x on mobile; at 1536px the
                scaled texture crossed the GPU's 4096px max around 30%
                progress, which is where the zoom started dropping
                frames. 820px pushes that crossing to ~50% and halves
                the texture memory. Aspect is identical (820×547 =
                1536×1024 ratio) so main.js's hardcoded LAPTOP_IMAGE_
                ASPECT is unaffected. The <img.laptop-image> stays in
                the DOM either way so main.js's querySelector works. */}
            <picture>
              <source
                media="(max-width: 720px)"
                srcSet={`/lab/assets/laptop-mobile.png?v=${LAB_V}`}
              />
              <img
                className="laptop-image"
                src={`/lab/assets/laptop.webp?v=${LAB_V}`}
                alt="Laptop displaying a website built by VDT Sites, modern and fast website design"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </div>

          <div id="screen-overlay" className="screen-overlay is-preview" aria-hidden="false">
            <div className="screen-inner">
              <div className="vdt-hero" data-vdt-hero>
                <svg className="vdt-hero__cursor" viewBox="0 0 20 28" fill="none" aria-hidden="true">
                  <polygon points="10,1 19,11 10,14 1,11" fill="#ef4444" opacity=".9" />
                  <polygon points="10,14 19,11 10,27" fill="#dc2626" opacity=".85" />
                  <polygon points="10,14 1,11 10,27" fill="#7f1d1d" opacity=".8" />
                  <polygon points="10,1 19,11 10,14 1,11" fill="white" opacity=".18" />
                </svg>

                <div className="vdt-hero__ghost" aria-hidden="true">
                  <span>WEBSITES</span>
                  <span>WORTH</span>
                  <span>OWNING</span>
                </div>

                <main className="vdt-hero__stage">
                  <div className="vdt-hero__gem">
                    <div className="vdt-hero__halo vdt-hero__halo--lg" aria-hidden="true"></div>
                    <div className="vdt-hero__halo vdt-hero__halo--xl" aria-hidden="true"></div>
                    <canvas
                      className="vdt-hero__canvas"
                      width={520}
                      height={480}
                      aria-label="VDT logo"
                    ></canvas>
                  </div>

                  <div className="vdt-hero__text">
                    {/* The {" "} between the spans is load-bearing: JSX strips
                        the newline, and without it crawlers read the H1 as the
                        single word "WebsiteDesign". Whitespace text nodes are
                        invisible in this flex container (gap = w2 margin). */}
                    {/* "in Nanaimo, BC" joined the H1 on 2026-10-11. The
                        homepage is the page ranking for "website design
                        nanaimo" (avg 9.2 in GSC), and its H1 was the two
                        words alone, with the city only in the title tag and
                        the locale line. It sits on its own row in the
                        locale line's small mono caps so the two big words
                        keep the look; flexBasis 100% forces the wrap at
                        every width (inline, so the lab CSS and its
                        laptop-zoom-v2 mirror stay untouched). */}
                    <h1
                      className="vdt-hero__title"
                      style={{ flexWrap: "wrap", justifyContent: "center" }}
                    >
                      <span className="vdt-hero__w1">Website</span>{" "}
                      <span className="vdt-hero__w2">Design</span>{" "}
                      <span
                        style={{
                          flexBasis: "100%",
                          textAlign: "center",
                          marginTop: ".55em",
                          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                          fontSize: ".66rem",
                          fontWeight: 700,
                          letterSpacing: ".22em",
                          textTransform: "uppercase",
                          color: "var(--vdt-hero-ink)",
                          opacity: 0.75,
                        }}
                      >
                        in Nanaimo, BC
                      </span>
                    </h1>

                    <p className="vdt-hero__pitch">
                      Custom Websites. <em>Built to Convert.</em>
                    </p>
                    <p className="vdt-hero__locale">
                      <svg className="vdt-hero__locale-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"
                          fill="currentColor"
                        />
                      </svg>
                      <span>
                        Professional website design studio · Serving <strong>Vancouver Island</strong> &amp; beyond
                      </span>
                    </p>
                  </div>

                  <div className="vdt-hero__ctas">
                    {/* In-page anchors — relative href and no target so the
                        anchor-defer interceptor catches them and smooth-
                        scrolls (it only matches /#X patterns, not absolute
                        URLs). target="_blank" was opening these in a new
                        tab which was never the intent. */}
                    <a
                      className="vdt-hero__btn vdt-hero__btn--primary"
                      href="tel:+12506162087"
                    >
                      <svg className="vdt-hero__btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Call Us Now
                    </a>
                    <a className="vdt-hero__btn" href="/#portfolio">
                      <svg className="vdt-hero__btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      View Our Work
                    </a>
                  </div>
                </main>
              </div>
            </div>

            <div id="screen-glare" className="screen-glare" aria-hidden="true"></div>
          </div>

          <div id="zoom-mask" className="zoom-mask"></div>

          <div className="scroll-cue">
            <span>scroll to enter</span>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 5 L12 19 M6 13 L12 19 L18 13" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

      </section>

      {/* Mobile hero (≤720px) — the red-line editorial hero (2026-08-03).
          Replaces the swipe-up intro + laptop zoom on phones; hands off
          into #portfolio below. */}
      <MobileHomeHero />

      {/* Section 2: REAL LANDING (portfolio) */}
      <section className="real-landing">
        <section id="portfolio" className="vdt-portfolio" data-vdt-portfolio>
          <div className="vdt-portfolio__intro">
            {/* Deliberately vague ("some of") — reads as a sample of a larger
                body of work, not the entire portfolio (Sem, 2026-08-03). */}
            <p className="vdt-portfolio__eyebrow">Selected Portfolio</p>
            <h2 className="vdt-portfolio__title">
              Some of our <em>projects.</em>
            </h2>
          </div>

          <div className="vdt-portfolio__stage">
            <div className="vdt-portfolio__carousel" data-vdt-carousel role="list">
              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/junk-matters"
                aria-label="Junk Matters case study"
                data-name="Junk Matters"
                data-tags="Junk Removal · SEO Migration"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/junkmatters.webp"
                      alt="Junk Matters website by VDT Sites, junk removal in Nanaimo, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/matts-island-construction"
                aria-label="Matts Island Construction case study"
                data-name="Matts Island Construction"
                data-tags="Logo · Website · Job App"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/mattsisland.webp"
                      alt="Matts Island Construction website by VDT Sites, deck builder in Shawnigan Lake, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/chameleon-hair-salon"
                aria-label="Chameleon Hair Salon case study"
                data-name="Chameleon Hair Salon"
                data-tags="Hair Salon · Self-Serve Editing"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/chameleon.webp"
                      alt="Chameleon Hair Salon website by VDT Sites, hair salon in Nanaimo, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/the-second-horizon"
                aria-label="The Second Horizon case study"
                data-name="The Second Horizon"
                data-tags="Author · Book Website"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/secondhorizon.webp"
                      alt="The Second Horizon book website by VDT Sites, for Nanaimo author Paul F. Van Ryssel"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/smugglers-cove"
                aria-label="Smugglers' Cove Pub case study"
                data-name="Smugglers' Cove Pub"
                data-tags="Pub & Restaurant · Self-Serve Menu"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/smugglers-cove.webp"
                      alt="Smugglers' Cove Pub website by VDT Sites, neighbourhood pub in Cadboro Bay, Victoria, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/unisol-accounting"
                aria-label="UniSol Accounting case study"
                data-name="UniSol Accounting"
                data-tags="Accounting · Tax Tools"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/unisol.webp"
                      alt="UniSol Accounting website by VDT Sites, accounting in Nanaimo, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/westro"
                aria-label="Westro Construction case study"
                data-name="Westro Construction"
                data-tags="Home Improvement · Hosting Migration"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/westro.webp"
                      alt="Westro Construction website by VDT Sites, home improvement supplier in Nanaimo, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/sherri-kozubal"
                aria-label="Sherri Kozubal case study"
                data-name="Sherri Kozubal"
                data-tags="Hypnotherapy · Bookings"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/sherrikozubal.webp"
                      alt="Sherri Kozubal website by VDT Sites, clinical hypnotherapy in Nanaimo, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/mo-coffee"
                aria-label="MO Coffee case study"
                data-name="MO Coffee"
                data-tags="Hospitality · E-Commerce"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/mocoffee.webp"
                      alt="MO Coffee website by VDT Sites, coffee roaster in Nanaimo, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/horizon-hues"
                aria-label="Horizon Hues case study"
                data-name="Horizon Hues"
                data-tags="Electrical · Brand Kit"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/horizonhues.webp"
                      alt="Horizon Hues website by VDT Sites, electrical contractor in Nanaimo, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/isle-air-chicken"
                aria-label="Isle Air Chicken case study"
                data-name="Isle Air Chicken"
                data-tags="Food Truck · Menu"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/isleair.webp"
                      alt="Isle Air Chicken website by VDT Sites, food truck on Vancouver Island, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/morky-auto-imports"
                aria-label="Morky Auto Imports case study"
                data-name="Morky Auto Imports"
                data-tags="Automotive · Inventory"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/morky.webp"
                      alt="Morky Auto Imports website by VDT Sites, vehicle imports in Parksville, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/therapeutic-value"
                aria-label="Therapeutic Value case study"
                data-name="Therapeutic Value"
                data-tags="Wellness · Bookings"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/therapeuticvalue.webp"
                      alt="Therapeutic Value website by VDT Sites, counselling in British Columbia"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/ceva-volleyball"
                aria-label="CEVA Volleyball case study"
                data-name="CEVA Volleyball"
                data-tags="Athletics · Programs"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/ceva.webp"
                      alt="CEVA Volleyball website by VDT Sites, sports organization in Calgary, AB"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>

              <a
                className="vdt-portfolio__card"
                role="listitem"
                href="/work/paul-van-ryssel"
                aria-label="Paul Van Ryssel case study"
                data-name="Paul Van Ryssel"
                data-tags="Civic · Campaign"
              >
                <div className="vdt-portfolio__card-frame">
                  <div className="vdt-portfolio__card-bezel">
                    <span className="vdt-portfolio__card-cam"></span>
                  </div>
                  <div className="vdt-portfolio__card-screen">
                    <img
                      className="vdt-portfolio__card-shot"
                      src="/lab/shots/paulvanryssel.webp"
                      alt="Paul Van Ryssel website by VDT Sites, campaign website in Nanaimo, BC"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </a>
            </div>
            <div className="vdt-portfolio__reflection" aria-hidden="true"></div>
          </div>

          <div className="vdt-portfolio__controls" aria-label="Carousel controls">
            <button className="vdt-portfolio__nav-btn" data-vdt-dir="prev" aria-label="Previous project">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M15 5 L8 12 L15 19" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="vdt-portfolio__counter" aria-live="polite">
              <span className="vdt-portfolio__counter-current" data-vdt-counter-current>01</span>
              <span className="vdt-portfolio__counter-sep">/</span>
              <span className="vdt-portfolio__counter-total" data-vdt-counter-total>07</span>
            </div>

            <button className="vdt-portfolio__nav-btn" data-vdt-dir="next" aria-label="Next project">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M9 5 L16 12 L9 19" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="vdt-portfolio__meta" aria-live="polite">
            <p className="vdt-portfolio__meta-tags" data-vdt-meta-tags>
              Hypnotherapy · Bookings
            </p>
            <h3 className="vdt-portfolio__meta-name" data-vdt-meta-name>
              Sherri Kozubal
            </h3>
            <p className="vdt-portfolio__meta-hint">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M7 17 L17 7 M9 7 L17 7 L17 15" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Click to read the case study
            </p>
          </div>
        </section>
      </section>

      {/* Mid-page CTA — the only call/contact prompt between the hero and
          the footer card was 5+ screens of scrolling away; this catches
          visitors who are sold by the portfolio alone. Cream-on-cream with
          the standard red CTA so it reads as a beat, not a banner. */}
      <section
        aria-label="Get in touch"
        className="bg-[#f4efe6] px-6 pb-20 pt-2 text-center"
      >
        <p
          className="text-[15px] font-medium text-[#0d0d0d]/70"
          style={{ fontFamily: "'Roboto', system-ui, sans-serif" }}
        >
          Like what you see? Let&rsquo;s build yours.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
          <a
            href="tel:+12506162087"
            className="rounded-full bg-[#dc2626] px-7 py-3 text-[14px] font-bold text-white transition-transform hover:scale-[1.03]"
            style={{ fontFamily: "'Roboto', system-ui, sans-serif" }}
          >
            Call 250-616-2087
          </a>
          <a
            href="#contact"
            className="rounded-full border border-[#0d0d0d]/25 px-7 py-3 text-[14px] font-semibold text-[#0d0d0d] transition-colors hover:border-[#0d0d0d]/60"
            style={{ fontFamily: "'Roboto', system-ui, sans-serif" }}
          >
            Start a conversation
          </a>
        </div>
        {/* In-body anchor for the SEO landing page. The footer blurb links it
            as "Nanaimo SEO"; this is the exact-match phrase, in body prose,
            rather than one more footer row. */}
        <p
          className="mx-auto mt-6 max-w-[54ch] text-[13px] leading-relaxed text-[#0d0d0d]/55"
          style={{ fontFamily: "'Roboto', system-ui, sans-serif" }}
        >
          Building the site is one half of it. If you also need customers to
          find you on Google, we offer{" "}
          <a
            href="/seo-nanaimo"
            className="underline underline-offset-2 hover:text-[#dc2626]"
          >
            local SEO services in Nanaimo
          </a>{" "}
          alongside the build.
        </p>
      </section>

      {/* VDT Our Process · horizontal scroll-story */}
      <div className="vdt-process-shell">
        <section className="process" id="process" aria-label="Our process journey">
          <div className="process__pin">
            <div className="process__track" id="process-track">

              {/* SLIDE 0 · TITLE */}
              <div className="slide slide--title">
                <aside className="title-guide" aria-hidden="true">
                  <p className="title-guide__eyebrow">The line is your guide.</p>
                  <p className="title-guide__text">
                    Scroll to follow the path
                    <br />
                    through each stage.
                  </p>
                  <span className="title-guide__arrow">
                    <svg viewBox="0 0 28 12" width="34" height="14" fill="none" stroke="currentColor" strokeWidth="1.4">
                      <path d="M1 6 L26 6 M20 1 L26 6 L20 11" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </aside>
                <div className="title-card">
                  <p className="title-card__eyebrow">A four-stage journey</p>
                  <h2 className="title-card__heading">OUR PROCESS</h2>
                </div>
              </div>

              {/* SLIDE 1 · DISCOVER */}
              <article className="slide slide--stage slide--1" data-stage="1" data-line="top">
                <div className="slide__text">
                  <div className="stage__title-row">
                    <div className="stage__num">01</div>
                    <h3 className="stage__title">Discover</h3>
                  </div>
                  <p className="stage__subtitle">We learn what makes your business different.</p>
                  <p className="stage__desc">
                    Before a single page is designed, we take the time to understand your goals, customers,
                    and vision. Every website we build starts with a conversation, not a template.
                  </p>
                  <ul className="stage__points">
                    <li>Learn about your business</li>
                    <li>Understand your customers</li>
                    <li>Identify your goals</li>
                    <li>Plan the project roadmap</li>
                  </ul>
                </div>
                <div className="slide__visual">
                  <div className="mock mock--brief" aria-hidden="true">
                    <div className="mock-brief__head">
                      <span className="mock-brief__tag">DISCOVERY BRIEF</span>
                      <span className="mock-brief__date">DAY 1</span>
                    </div>
                    <div className="mock-brief__title-row">
                      <h4 className="mock-brief__title">
                        Project
                        <br />
                        Vision
                      </h4>
                      <svg
                        className="mock-brief__underline"
                        viewBox="0 0 120 8"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M 2 5 Q 30 1 60 4 T 118 4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <section className="mock-brief__section">
                      <div className="mock-brief__label">BUSINESS</div>
                      <ul className="mock-brief__list">
                        <li>Brand story</li>
                        <li>Core offering</li>
                      </ul>
                    </section>
                    <section className="mock-brief__section">
                      <div className="mock-brief__label">AUDIENCE</div>
                      <ul className="mock-brief__list">
                        <li>Who you serve</li>
                        <li>What they value</li>
                      </ul>
                    </section>
                    <section className="mock-brief__section">
                      <div className="mock-brief__label">GOALS</div>
                      <ul className="mock-brief__list">
                        <li>Success defined</li>
                        <li>What&rsquo;s next</li>
                      </ul>
                    </section>
                  </div>
                </div>
              </article>

              {/* SLIDE 2 · DESIGN */}
              <article className="slide slide--stage slide--2" data-stage="2" data-line="bottom">
                <div className="slide__text">
                  <div className="stage__title-row">
                    <div className="stage__num">02</div>
                    <h3 className="stage__title">Design</h3>
                  </div>
                  <p className="stage__subtitle">Designed around your business, not a template.</p>
                  <p className="stage__desc">
                    Once we understand your business, we create a custom design built around your brand. Every
                    layout, colour, and detail is crafted to help you stand out and earn trust.
                  </p>
                  <ul className="stage__points">
                    <li>Custom layouts</li>
                    <li>Modern visual design</li>
                    <li>Mobile-first experience</li>
                    <li>Built around your brand</li>
                  </ul>
                </div>
                <div className="slide__visual">
                  <div className="mock mock--browser" aria-hidden="true">
                    <div className="mock-browser__chrome">
                      <span></span>
                      <span></span>
                      <span></span>
                      <div className="mock-browser__address">vdtsites.com</div>
                    </div>
                    <div className="mock-browser__body">
                      <div className="mock-browser__topbar">
                        <div className="mock-browser__brand">VDT&nbsp;SITES</div>
                        <div className="mock-browser__nav">
                          <span>HOME</span>
                          <span>SERVICES</span>
                          <span>ABOUT</span>
                          <span>CONTACT</span>
                        </div>
                      </div>
                      <div className="mock-browser__hero">
                        <div className="mock-browser__copy">
                          <div className="mock-browser__h1">
                            Modern&nbsp;websites that help your business&nbsp;grow.
                          </div>
                          <div className="mock-browser__sub"></div>
                          <div className="mock-browser__sub mock-browser__sub--short"></div>
                          <div className="mock-browser__cta">GET STARTED</div>
                        </div>
                        <div className="mock-browser__art">
                          <div className="mock-browser__art-lamp"></div>
                          <div className="mock-browser__art-plant"></div>
                          <div className="mock-browser__art-floor"></div>
                        </div>
                      </div>
                      <div className="mock-browser__strip">
                        <span>
                          <i></i>Fast
                        </span>
                        <span>
                          <i></i>Responsive
                        </span>
                        <span>
                          <i></i>SEO Friendly
                        </span>
                        <span>
                          <i></i>Modern
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mock mock--phone" aria-hidden="true">
                    <div className="mock-phone__screen">
                      <div className="mock-phone__brand">VDT SITES</div>
                      <div className="mock-phone__h1">Modern websites that help your business grow.</div>
                      <div className="mock-phone__sub"></div>
                      <div className="mock-phone__sub mock-phone__sub--short"></div>
                      <div className="mock-phone__cta">GET STARTED</div>
                      <div className="mock-phone__art"></div>
                    </div>
                  </div>
                  <div className="mock mock--palette" aria-hidden="true">
                    <div className="mock-card__label">COLOUR PALETTE</div>
                    <div className="mock-palette__row">
                      <span style={{ background: "#dc2626" }}></span>
                      <span style={{ background: "#0d0d0d" }}></span>
                      <span style={{ background: "#c8a96a" }}></span>
                      <span style={{ background: "#e8e1cf" }}></span>
                      <span style={{ background: "#6b6660" }}></span>
                    </div>
                    <div className="mock-card__caption">Strong. Modern. Timeless.</div>
                  </div>
                  <div className="mock mock--type" aria-hidden="true">
                    <div className="mock-card__label">TYPOGRAPHY</div>
                    <div className="mock-type__sample">Aa</div>
                    <div className="mock-type__name">Bebas Neue</div>
                    <div className="mock-card__caption">
                      Bold headlines.
                      <br />
                      Clean and confident.
                    </div>
                  </div>
                </div>
              </article>

              {/* SLIDE 3 · BUILD */}
              <article className="slide slide--stage slide--3" data-stage="3" data-line="top">
                <div className="slide__text">
                  <div className="stage__title-row">
                    <div className="stage__num">03</div>
                    <h3 className="stage__title">Build</h3>
                  </div>
                  <p className="stage__subtitle">Fast. Modern. Built to perform.</p>
                  <p className="stage__desc">
                    We transform the approved design into a fast, responsive website that works seamlessly
                    across desktop, tablet, and mobile devices.
                  </p>
                  <ul className="stage__points">
                    <li>Fast loading speeds</li>
                    <li>Responsive on all devices</li>
                    <li>SEO-friendly structure</li>
                    <li>Modern build practices</li>
                  </ul>
                </div>
                <div className="slide__visual">
                  <div className="mock mock--code" aria-hidden="true">
                    <div className="mock-code__bar">
                      <span></span>
                      <span></span>
                      <span></span>
                      <em>index.html</em>
                    </div>
                    <div className="mock-code__body">
                      <pre
                        dangerouslySetInnerHTML={{
                          __html:
                            '<span class="cm">&lt;<span class="ct">section</span> <span class="ca">class</span>=<span class="cs">"hero"</span>&gt;</span>\n  <span class="cm">&lt;<span class="ct">h1</span>&gt;</span><span class="cv">Built for speed.</span>\n   <span class="cv">Designed to grow.</span><span class="cm">&lt;/<span class="ct">h1</span>&gt;</span>\n  <span class="cm">&lt;<span class="ct">a</span> <span class="ca">class</span>=<span class="cs">"cta"</span>&gt;</span>\n<span class="cv">    Get started</span>\n  <span class="cm">&lt;/<span class="ct">a</span>&gt;</span>\n<span class="cm">&lt;/<span class="ct">section</span>&gt;</span>',
                        }}
                      />
                    </div>
                  </div>
                  <div className="mock mock--qa" aria-hidden="true">
                    <div className="mock-card__label">PRE-FLIGHT</div>
                    <ul className="mock-qa__list">
                      <li>Responsive verified</li>
                      <li>Lighthouse 95+</li>
                      <li>SEO meta complete</li>
                      <li>Forms tested</li>
                      <li>Cross-browser QA</li>
                    </ul>
                    <div className="mock-qa__ship">
                      <span className="mock-qa__ship-dot"></span>
                      READY TO SHIP
                    </div>
                  </div>
                  <div className="mock mock--build-phone" aria-hidden="true">
                    <div className="mock-build-phone__screen">
                      <div className="mock-build-phone__hero"></div>
                      <div className="mock-build-phone__row"></div>
                      <div className="mock-build-phone__row mock-build-phone__row--short"></div>
                    </div>
                  </div>
                  <div className="mock mock--speed" aria-hidden="true">
                    <div className="mock-speed__big">
                      0.4<small>s</small>
                    </div>
                    <div className="mock-card__label">PAGE LOAD</div>
                    <div className="mock-card__caption">Global edge · mobile-first</div>
                  </div>
                </div>
              </article>

              {/* SLIDE 4 · LAUNCH */}
              <article className="slide slide--stage slide--4" data-stage="4" data-line="bottom">
                <div className="slide__text">
                  <div className="stage__title-row">
                    <div className="stage__num">04</div>
                    <h3 className="stage__title">Launch</h3>
                  </div>
                  <p className="stage__subtitle">Ready for customers from day one.</p>
                  <p className="stage__desc">
                    After final review, we launch your website and make sure everything is running smoothly.
                    We&rsquo;re available to support updates, hosting, and future growth.
                  </p>
                  <ul className="stage__points">
                    <li>Stress-free launch</li>
                    <li>Secure hosting options</li>
                    <li>Ongoing support</li>
                    <li>Ready for growth</li>
                  </ul>
                </div>
                <div className="slide__visual">
                  <div className="mock mock--live" aria-hidden="true">
                    <span className="mock-live__dot"></span>
                    <span className="mock-live__label">LIVE · vdtsites.com</span>
                    <span className="mock-live__ms">Online</span>
                  </div>
                  <div className="mock mock--analytics" aria-hidden="true">
                    <div className="mock-card__label">CONVERSIONS · 30 DAYS</div>
                    <div className="mock-analytics__big">↑ 67%</div>
                    <div className="mock-analytics__chart">
                      <div className="mock-analytics__bar" style={{ ["--h" as never]: "36%" }}></div>
                      <div className="mock-analytics__bar" style={{ ["--h" as never]: "52%" }}></div>
                      <div className="mock-analytics__bar" style={{ ["--h" as never]: "48%" }}></div>
                      <div className="mock-analytics__bar" style={{ ["--h" as never]: "67%" }}></div>
                      <div className="mock-analytics__bar" style={{ ["--h" as never]: "58%" }}></div>
                      <div className="mock-analytics__bar" style={{ ["--h" as never]: "80%" }}></div>
                      <div className="mock-analytics__bar" style={{ ["--h" as never]: "92%" }}></div>
                    </div>
                    <div className="mock-analytics__legend">
                      <span>
                        <b>1,248</b>
                        <i>visitors</i>
                      </span>
                      <span>
                        <b>184</b>
                        <i>leads</i>
                      </span>
                      <span>
                        <b>14.7%</b>
                        <i>rate</i>
                      </span>
                    </div>
                  </div>
                  <div className="mock mock--launch-devices" aria-hidden="true">
                    <div className="mock-launch__laptop">
                      <div className="mock-launch__laptop-screen"></div>
                      <div className="mock-launch__laptop-base"></div>
                    </div>
                    <div className="mock-launch__phone">
                      <div className="mock-launch__phone-notch"></div>
                      <div className="mock-launch__phone-screen"></div>
                    </div>
                  </div>
                </div>
              </article>

              {/* The river path */}
              <svg className="process__river-svg" viewBox="0 0 5000 1000" preserveAspectRatio="none" aria-hidden="true">
                <path
                  className="process__river process__river--glow"
                  d="M 100 540 L 920 540 C 1220 495, 1405 249, 1669 304 C 1947 361, 2051 830, 2309 826 C 2606 822, 2817 256, 3091 282 C 3340 305, 3429 690, 3646 951"
                />
                <path
                  className="process__river process__river--stroke"
                  d="M 100 540 L 920 540 C 1220 495, 1405 249, 1669 304 C 1947 361, 2051 830, 2309 826 C 2606 822, 2817 256, 3091 282 C 3340 305, 3429 690, 3646 951"
                />
              </svg>
            </div>

            <ol className="process__pips" aria-hidden="true">
              <li className="process__pip" data-pip="0"></li>
              <li className="process__pip" data-pip="1"></li>
              <li className="process__pip" data-pip="2"></li>
              <li className="process__pip" data-pip="3"></li>
              <li className="process__pip" data-pip="4"></li>
            </ol>
          </div>
        </section>
      </div>

      {/* VDT Testimonials marquee */}
      <section className="vdt-testimonials" data-vdt-testimonials>
        <div className="vdt-testimonials__intro">
          <p className="vdt-testimonials__eyebrow">
            <svg
              className="vdt-testimonials__google-g"
              viewBox="0 0 48 48"
              width="14"
              height="14"
              aria-hidden="true"
            >
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            {/* Links to the Google Business Profile (stable CID URL) so a
                skeptical visitor can verify the reviews are real. */}
            <a
              href="https://maps.google.com/?cid=10419426377693999665"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-transparent underline-offset-4 transition hover:decoration-current"
              style={{ color: "inherit" }}
            >
              5.0 ★★★★★ on Google · 18 reviews
            </a>
          </p>
          <h2 className="vdt-testimonials__title">
            Don&rsquo;t take <em>our</em> word for it.
          </h2>
        </div>

        <div className="vdt-testimonials__stage" aria-label="Customer reviews">
          <div className="vdt-testimonials__perspective">
            <div className="vdt-testimonials__rotor">
              <div className="vdt-testimonials__columns">
                <div className="vdt-testimonials__column" data-direction="up" data-vdt-testimonials-col></div>
                <div className="vdt-testimonials__column" data-direction="down" data-vdt-testimonials-col></div>
                <div className="vdt-testimonials__column" data-direction="up" data-vdt-testimonials-col></div>
                <div className="vdt-testimonials__column" data-direction="down" data-vdt-testimonials-col></div>
                <div className="vdt-testimonials__column" data-direction="up" data-vdt-testimonials-col></div>
                <div className="vdt-testimonials__column" data-direction="down" data-vdt-testimonials-col></div>
              </div>
            </div>
          </div>
          <div className="vdt-testimonials__fade vdt-testimonials__fade--top" aria-hidden="true"></div>
          <div className="vdt-testimonials__fade vdt-testimonials__fade--bottom" aria-hidden="true"></div>
          <div className="vdt-testimonials__fade vdt-testimonials__fade--left" aria-hidden="true"></div>
          <div className="vdt-testimonials__fade vdt-testimonials__fade--right" aria-hidden="true"></div>
        </div>
      </section>

      {/* FAQ — sits between testimonials and contact so objections are
          answered right before the form. Native <details>: no JS, keyboard
          accessible, and the answers stay in the DOM whether open or not so
          crawlers and AI retrieval can read them. */}
      <section id="faq" className="vdt-faq">
        <div className="faq-inner">
          <p className="faq-eyebrow">Questions</p>
          <h2 className="faq-title">Before you get in touch</h2>

          <div className="faq-list">
            <details className="faq-item">
              <summary className="faq-q">
                How much does a small business website cost?
                <span className="faq-sign" aria-hidden="true"></span>
              </summary>
              <div className="faq-a">
                <p>
                  We build small business websites{" "}
                  <strong>from {PRICE_BUILD_FROM}</strong>, plus {PRICE_MONTHLY} a
                  month for hosting, updates and support. Bigger builds cost more
                  and you get a <strong>fixed price up front</strong>, so there are no
                  hourly surprises. Most small business sites include design, build, hosting setup
                  and launch. Get in touch and we&rsquo;ll put a quote together for free.
                </p>
              </div>
            </details>

            <details className="faq-item">
              <summary className="faq-q">
                Do you work with businesses outside Nanaimo?
                <span className="faq-sign" aria-hidden="true"></span>
              </summary>
              <div className="faq-a">
                <p>
                  Yes. We work with businesses right across Vancouver Island (Parksville,
                  Qualicum Beach, Ladysmith, Duncan, Courtenay, Campbell River and Victoria),
                  as well as the Vancouver area. Everything can be handled remotely by phone, email
                  and video call, so distance is never an issue.
                </p>
              </div>
            </details>

            <details className="faq-item">
              <summary className="faq-q">
                Can I edit my own website after it&rsquo;s built?
                <span className="faq-sign" aria-hidden="true"></span>
              </summary>
              <div className="faq-a">
                <p>
                  Yes. We build in an editor that lets you change text and images directly on your
                  live page: click the text, type the new version, save. No technical
                  knowledge and no separate dashboard to learn. For bigger changes we are one
                  message away.
                </p>
              </div>
            </details>

            <details className="faq-item">
              <summary className="faq-q">
                How long does it take to build a website?
                <span className="faq-sign" aria-hidden="true"></span>
              </summary>
              <div className="faq-a">
                <p>
                  Once we have your content, most sites are live in{" "}
                  <strong>three to four days</strong>. That is the {PRICE_BUILD_FROM}{" "}
                  website package; extra work bought alongside it, like a brand kit or
                  custom features, is quoted and scheduled separately and is not part of
                  that window. The main variable is how quickly we get
                  your text, photos and feedback, not the build. Projects that run longer are
                  almost always waiting on something from the business rather than something
                  from us.
                </p>
              </div>
            </details>

            <details className="faq-item">
              <summary className="faq-q">
                What does the monthly fee cover?
                <span className="faq-sign" aria-hidden="true"></span>
              </summary>
              <div className="faq-a">
                <p>
                  Hosting, your domain name, SSL security, backups, monitoring and ongoing
                  support, all in one flat monthly fee. No separate hosting bill, no renewal
                  surprises, and no chasing three different companies when something breaks.
                  The details are on our{" "}
                  <a href="/website-hosting-nanaimo">hosting and domains page</a>.
                </p>
              </div>
            </details>

            <details className="faq-item">
              <summary className="faq-q">
                Do I own my website?
                <span className="faq-sign" aria-hidden="true"></span>
              </summary>
              <div className="faq-a">
                <p>
                  Yes. Once your project is paid in full the website is yours: the design,
                  the content and everything on it. It was built for your business and it
                  is not a template we resell to anyone else.
                </p>
              </div>
            </details>
          </div>

          <p className="faq-foot">
            Still wondering about something? <a href="#contact">Ask us directly</a>. No
            pressure, no sales pitch.
          </p>
        </div>
      </section>

      {/* VDT Contact Card */}
      <section id="contact" className="vdt-contact-card">
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs>
            <linearGradient id="cc-accent-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff4d4d" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
          </defs>
        </svg>

        <div className="cc-bg"></div>

        <div className="cards-row">
          <div className="cc-card">
            <div className="cc-color-splash"></div>
            <div className="cc-name">
              <span>VDT</span>
              <span>SITES</span>
            </div>
            <div className="cc-role">Website Designer</div>
            <div className="cc-divider"></div>

            <div className="cc-info">
              <div className="cc-item">
                <svg className="cc-icon" viewBox="0 0 24 24">
                  <path d="M4 6h16v12H4z" />
                  <path d="M4 6l8 7 8-7" />
                </svg>
                <span>vdtsites@gmail.com</span>
              </div>
              {/* tel: anchor (not a copy-to-clipboard span) — tappable on
                  mobile, and the Analytics listener counts it as a
                  phone_call_click conversion. */}
              <a className="cc-item cc-item--link" href="tel:+12506162087">
                <svg className="cc-icon" viewBox="0 0 24 24">
                  <path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
                </svg>
                <span>250-616-2087</span>
              </a>
              <div className="cc-item">
                <svg className="cc-icon" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke="none" />
                </svg>
                <span>@vdtsites</span>
              </div>
              <a
                className="cc-item cc-item--link"
                href="https://maps.google.com/?cid=10419426377693999665"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg className="cc-icon" viewBox="0 0 24 24">
                  <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" />
                  <circle cx="12" cy="10" r="2.6" />
                </svg>
                <span>Read our Google reviews</span>
              </a>
            </div>

            <div className="cc-watermark cc-watermark--sites">SITES</div>
          </div>

          <div className="cc-card cc-form-card">
            <div className="cc-color-splash"></div>
            <div className="cc-name">
              <span>Contact</span>
              <span>Us</span>
            </div>
            <div className="cc-role">Start a conversation</div>
            <div className="cc-divider"></div>

            {/* action/method = no-JS fallback to a native POST; see
                components/ContactCard.tsx for the full rationale. */}
            <form className="cc-form" action="/api/contact" method="POST">
              <div className="cc-field">
                <label htmlFor="cc-name-input">Name</label>
                <input id="cc-name-input" name="name" type="text" required autoComplete="name" />
              </div>
              <div className="cc-field">
                <label htmlFor="cc-email-input">Email</label>
                <input id="cc-email-input" name="email" type="email" required autoComplete="email" />
              </div>
              <div className="cc-field">
                <label htmlFor="cc-phone-input">Phone (optional)</label>
                <input id="cc-phone-input" name="phone" type="tel" autoComplete="tel" />
              </div>
              <div className="cc-field">
                <label htmlFor="cc-msg-input">Message</label>
                <textarea id="cc-msg-input" name="message" rows={3} required></textarea>
              </div>

              {/* honeypot */}
              <input
                type="text"
                name="website"
                className="cc-hp"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              {/* Turnstile; see components/TurnstileField.tsx. */}
              <TurnstileField />

              <button type="submit" className="cc-send-btn">
                <span className="cc-send-label">Send message</span>
                <svg className="cc-send-arrow" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                  <path
                    d="M5 12 L19 12 M13 6 L19 12 L13 18"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </form>

            <div className="cc-watermark">VDT</div>
          </div>
        </div>
      </section>

      {/* Fluid Footer */}
      <footer className="vdt-fl" id="vdt-footer">
        <div className="vdt-fl__top">
          <div className="vdt-fl__brand">
            <span className="vdt-fl__brand-name">VDT&nbsp;Sites</span>
            {/* City names double as the homepage's only links into the local
                landing pages (internal-link mesh, SEO Plan Phase 0). Styles
                are inline on purpose: footer.css lives in the hand-synced
                /lab mirror, so no new classes there. */}
            <span className="vdt-fl__brand-blurb">
              Professional website design studio in{" "}
              Nanaimo, BC. We build fast, modern websites for small businesses across{" "}
              <a
                href="/web-design-vancouver-island"
                style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                Vancouver Island
              </a>
              :{" "}
              <a
                href="/web-design-parksville"
                style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                Parksville
              </a>
              , Ladysmith, the{" "}
              <a
                href="/web-design-comox-valley"
                style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                Comox Valley
              </a>
              ,{" "}
              <a
                href="/web-design-victoria"
                style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                Victoria
              </a>
              , and beyond. We also do{" "}
              <a
                href="/seo-nanaimo"
                style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                Nanaimo SEO
              </a>{" "}
              and{" "}
              <a
                href="/logo-design-nanaimo"
                style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}
              >
                logo design
              </a>
              .
            </span>
          </div>
          <ul className="vdt-fl__nav">
            <li>
              <a href="/">Home</a>
            </li>
            <li>
              <a href="/work">Work</a>
            </li>
            {/* /services and /about are footer links on phones: the header
                row only had 31px of clearance left at 360px wide, and one
                extra item ate all of it (measured 2026-07-31). Both show in
                the header from 721px up. */}
            <li>
              <a href="/services">Services</a>
            </li>
            <li>
              <a href="/pricing">Pricing</a>
            </li>
            <li>
              <a href="/about">About</a>
            </li>
            <li>
              <a href="/blog">Blog</a>
            </li>
            <li>
              <a href="/contact">Contact</a>
            </li>
            <li>
              <a href="mailto:vdtsites@gmail.com">Email</a>
            </li>
          </ul>
        </div>

        <div className="vdt-fl__band" data-vdt-fl-band>
          <canvas className="vdt-fl__canvas" data-vdt-fl-canvas></canvas>
          <div className="vdt-fl__fallback" data-vdt-fl-fallback aria-hidden="true">
            <span className="vdt-fl__fallback-text">VDTSITES</span>
          </div>
          <div className="vdt-fl__band-fade" aria-hidden="true"></div>
        </div>

        <div className="vdt-fl__bottom">
          <span id="vdt-fl-copy">
            © <span data-vdt-fl-year></span> VDT Sites · Built in Nanaimo, BC
          </span>
          <nav aria-label="Legal" style={{ display: "flex", gap: "1.25em" }}>
            <a className="vdt-fl__credit" href="/terms-of-service">Terms</a>
            <a className="vdt-fl__credit" href="/privacy-policy">Privacy</a>
            <a className="vdt-fl__credit" href="/cookie-policy">Cookies</a>
          </nav>
          {/* Visible site→GBP link (schema sameAs already points at Maps;
              this is the human-clickable trust/entity signal). */}
          <a
            className="vdt-fl__credit"
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noreferrer"
          >
            Find us on Google
          </a>
          <ZohoPartnerBadge className="vdt-fl__credit" />
          <a className="vdt-fl__credit" href="https://vdtsites.com" target="_blank" rel="noreferrer">
            Site by VDTSITES.COM
          </a>
        </div>
      </footer>

      {/* Sticky mobile call/message bar (≤720px) — appears after the hero,
          hides while the contact card is on screen. */}
      <MobileActionBar />

      {/* Zoom engine — DESKTOP ONLY. main.js locks scroll on phones while
          it waits for the (now removed) tap-to-enter flow, so at ≤720px it
          must not load at all: MobileHomeHero owns the phone hero and the
          page scrolls freely. mobile-intro.js was removed with #m-intro.
          Crossing the 720px boundary swaps which hero exists, so reload —
          the same trick main.js's own mode-bucket resize handler uses. */}
      <Script id="lab-desktop-loader" strategy="afterInteractive">
        {`
        (function () {
          var mq = window.matchMedia('(max-width: 720px)');
          if (!mq.matches) {
            var s = document.createElement('script');
            s.src = '/lab/main.js?v=${LAB_V}';
            document.body.appendChild(s);
          }
          var wasMobile = mq.matches;
          var onChange = function (e) {
            if (e.matches !== wasMobile) window.location.reload();
          };
          if (mq.addEventListener) mq.addEventListener('change', onChange);
          else mq.addListener(onChange);
        })();
        `}
      </Script>
      <Script src={`/lab/contact-card.js?v=${LAB_V}`} strategy="afterInteractive" />
      <Script src={`/lab/process-scroll.js?v=${LAB_V}`} strategy="afterInteractive" />
      <Script id="lab-modules" type="module" strategy="afterInteractive">
        {LAB_MODULES}
      </Script>

      {/* Defer anchor-link scrolls until lab JS has finished initial
          layout. Prevents Portfolio/Contact clicks landing on a
          pre-init carousel or pre-render Three.js logo. */}
      <Script id="anchor-defer" strategy="afterInteractive">
        {ANCHOR_DEFER}
      </Script>

      {/* Mobile laptop tuner activator. Only runs if the URL has
          ?tune (any value). Wires the 3 sliders to T.laptopY /
          T.laptopW / T.laptopX, displays live values, and provides
          a Copy button that writes a JSON snippet to the clipboard
          so the user can paste the dialed-in numbers back into
          main.js's applyViewportTuning. */}
      <Script id="mobile-tuner-activator" strategy="afterInteractive">
        {`
        (function () {
          const usp = new URLSearchParams(window.location.search);
          if (!usp.has('tune')) return;
          // Set the flag IMMEDIATELY (before main.js may have polled)
          // so applyViewportTuning() bails out on the very first resize.
          window.__vdtTunerActive = true;
          const panel = document.getElementById('mobile-tuner');
          if (!panel) return;
          panel.style.display = 'block';
          panel.setAttribute('aria-hidden', 'false');

          function wait(then) {
            if (window.__vdtT) { then(); return; }
            const iv = setInterval(() => {
              if (window.__vdtT) { clearInterval(iv); then(); }
            }, 50);
          }

          const LS_KEY = 'vdtMobileTuner';

          wait(function () {
            const T = window.__vdtT;
            const ySlider  = document.getElementById('mt-y');
            const wSlider  = document.getElementById('mt-w');
            const xSlider  = document.getElementById('mt-x');
            const sySlider = document.getElementById('mt-sy');
            const yVal  = document.getElementById('mt-y-val');
            const wVal  = document.getElementById('mt-w-val');
            const xVal  = document.getElementById('mt-x-val');
            const syVal = document.getElementById('mt-sy-val');
            const copyBtn = document.getElementById('mt-copy');

            // Bail cleanly if any control is missing (e.g. markup changed)
            // so a null deref can't crash the whole activator.
            if (!ySlider || !wSlider || !xSlider || !sySlider ||
                !yVal || !wVal || !xVal || !syVal || !copyBtn) return;

            // Restore any previously-saved drag so tuning survives reloads.
            try {
              const saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
              if (saved) {
                if (typeof saved.laptopY === 'number') T.laptopY = saved.laptopY;
                if (typeof saved.laptopW === 'number') T.laptopW = saved.laptopW;
                if (typeof saved.laptopX === 'number') T.laptopX = saved.laptopX;
                if (typeof saved.screenY === 'number') T.screenY = saved.screenY;
              }
            } catch (e) {}

            function persist() {
              try {
                localStorage.setItem(LS_KEY, JSON.stringify({
                  laptopY: T.laptopY, laptopW: T.laptopW,
                  laptopX: T.laptopX, screenY: T.screenY,
                }));
              } catch (e) {}
            }

            function syncUI() {
              ySlider.value  = T.laptopY;
              wSlider.value  = T.laptopW;
              xSlider.value  = T.laptopX;
              sySlider.value = T.screenY || 0;
              yVal.textContent  = (+T.laptopY).toFixed(1);
              wVal.textContent  = (+T.laptopW).toFixed(1);
              xVal.textContent  = (+T.laptopX).toFixed(1);
              syVal.textContent = (+(T.screenY || 0)).toFixed(2);
            }
            syncUI();

            ySlider.addEventListener('input', () => {
              T.laptopY = parseFloat(ySlider.value);
              yVal.textContent = T.laptopY.toFixed(1); persist();
            });
            wSlider.addEventListener('input', () => {
              T.laptopW = parseFloat(wSlider.value);
              wVal.textContent = T.laptopW.toFixed(1); persist();
            });
            xSlider.addEventListener('input', () => {
              T.laptopX = parseFloat(xSlider.value);
              xVal.textContent = T.laptopX.toFixed(1); persist();
            });
            sySlider.addEventListener('input', () => {
              T.screenY = parseFloat(sySlider.value);
              syVal.textContent = T.screenY.toFixed(2); persist();
            });

            copyBtn.addEventListener('click', () => {
              const snippet = 'T.laptopY = ' + T.laptopY.toFixed(1) +
                              '; T.laptopW = ' + T.laptopW.toFixed(1) +
                              '; T.laptopX = ' + T.laptopX.toFixed(1) +
                              '; T.screenY = ' + (+(T.screenY || 0)).toFixed(2) + ';';
              if (navigator.clipboard) {
                navigator.clipboard.writeText(snippet).then(() => {
                  const old = copyBtn.textContent;
                  copyBtn.textContent = 'Copied';
                  setTimeout(() => { copyBtn.textContent = old; }, 1200);
                });
              } else {
                alert(snippet);
              }
            });
          });
        })();
        `}
      </Script>
    </>
  );
}
