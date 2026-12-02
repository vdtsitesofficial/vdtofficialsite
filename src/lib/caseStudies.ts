/**
 * Case-study content for /work and /work/[slug].
 *
 * Voice rules (Sem, 2026-07-28): plain and confident, first person "we",
 * professional but sounds like a person. NO em dashes or en dashes anywhere.
 * Every fact here is either visible on the live site or an engineering
 * detail that is ours to tell. No client pricing, no private context.
 */

import { getTestimonialByAuthor, type Testimonial } from "./testimonials";

export type CaseStat = { value: string; label: string };
export type CaseFeature = { title: string; body: string };
export type CaseImage = { src: string; alt: string; width: number; height: number };
export type CaseFaq = { q: string; a: string };
export type CaseLink = { href: string; label: string };

/**
 * Optional chapters for a project that was more than a website (Matts Island:
 * logo + business cards, website, job app). A case study without them renders
 * exactly as before.
 */
export type CaseBrand = {
  heading: string;
  intro: string;
  /** The logo on its light and dark grounds (SVGs carry their own background). */
  logos: CaseImage[];
  /** Small-size mark, e.g. the browser tab icon. */
  icon?: CaseImage & { caption: string };
  /** One entry per colourway; the back sits behind the front. */
  cards: { label: string; front: CaseImage; back: CaseImage }[];
  notes: CaseFeature[];
};

export type CaseApp = {
  heading: string;
  intro: string;
  desktop?: CaseImage;
  phones: (CaseImage & { caption: string })[];
  features: CaseFeature[];
  /** Small print under the screens, e.g. that they show sample data. */
  note?: string;
};

export type CaseStudy = {
  slug: string;
  name: string;
  /** Short kicker under the eyebrow, e.g. "Clinical hypnotherapy · Nanaimo, BC" */
  kicker: string;
  /** H1 for the page */
  headline: string;
  /** Lede paragraph directly under the H1 */
  intro: string;
  /** Omit once the client's site is offline: the page drops the visit button */
  liveUrl?: string;
  /** Shown where the visit button would sit, for a site that has been retired */
  retiredNote?: string;
  year: string;
  /** e.g. "Custom build · Self-serve editing · Booking" */
  stackLine: string;
  metaTitle: string;
  metaDescription: string;
  client: string;
  needed: string;
  builtIntro: string;
  built: CaseFeature[];
  design: string;
  stats: CaseStat[];
  result: string;
  /**
   * The Business Profile reviewer who is this project's client, matched on
   * `author` in lib/testimonials.
   *
   * The mapping lives here rather than on the review because most reviewers
   * are not case-study clients: friends and family have left us reviews
   * without ever getting a website built, so a review pointing at a project
   * would be the wrong default. A project knows who its client is; a review
   * does not know whether it belongs to one. Absent means the case study
   * renders no review block rather than borrowing someone else's words.
   */
  reviewAuthor?: string;
  /**
   * Name to show the review under, when the client signed it with another
   * business they own. Root 86 Coffee and Morky Auto Imports are one owner,
   * and on the Morky page the review reads as Morky's.
   */
  reviewAuthorAs?: string;
  /** Heading for the website chapter when brand/app chapters exist (default "What we built"). */
  websiteHeading?: string;
  brand?: CaseBrand;
  app?: CaseApp;
  /** Visible FAQ plus FAQPage structured data. */
  faq?: CaseFaq[];
  /** The service pages this project used, linked from the page. */
  services?: CaseLink[];
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "junk-matters",
    name: "Junk Matters",
    // Signed "Shawn Wheldon" on Google; printed as the business, per the
    // refer-to-the-business rule for this client.
    reviewAuthor: "Shawn Wheldon",
    reviewAuthorAs: "Junk Matters",
    kicker: "Junk removal · Nanaimo, BC",
    headline: "A junk removal site moved off Wix without losing a search result",
    intro:
      "Junk Matters had years of Google rankings sitting on a Wix site with 174 addresses. We rebuilt the whole thing custom and moved the domain across with every one of those addresses accounted for.",
    liveUrl: "https://junkmatters.ca",
    year: "2026",
    stackLine: "Custom build · SEO migration · Self-serve editing · AI site assistant",
    metaTitle: "Junk Removal Website Design in Nanaimo, BC",
    metaDescription:
      "How we rebuilt a Nanaimo junk removal company's Wix site as a fast custom website and moved 178 URLs across without losing a search result.",
    client:
      "Junk Matters runs junk removal, donation and recycling out of Nanaimo across central Vancouver Island. They have built a 5.0 rating on more than 130 Google reviews doing it, and the site had to earn the same trust before anyone picks up the phone.",
    needed:
      "The old site was on Wix, and it ranked. That is the hard part of a job like this: 174 addresses had years of search history behind them, and a careless move wipes that out overnight. They also wanted out of the template, pages for each town they serve, pricing that reads the way they actually charge, and the ability to change any of it themselves without waiting on a developer.",
    builtIntro:
      "We rebuilt the site from scratch, mapped the old one address by address, and only then moved the domain.",
    built: [
      {
        title: "The migration, checked before it happened",
        body: "We inventoried every address on the old site, decided one at a time whether it stayed or pointed somewhere new, and had the map signed off before anything moved. Then we crawled the old site and the new one side by side and proved it: 178 out of 178 correct, 151 redirects returning a literal 301 rather than the 308 most frameworks emit by default, and 27 ranking pages kept exactly where they were.",
      },
      {
        title: "Services and towns, structured to be found",
        body: "An A to Z index of everything they take, feeding into full service pages for the big jobs: appliances, mattresses, hot tubs, estate and hoarding cleanouts, construction debris. Each town they serve has its own page, with the honest version of what is covered there rather than a promise nobody could keep in Port Alberni.",
      },
      {
        title: "An estimate that matches how they really price",
        body: "A junk quote is not a menu price. The final charge comes from what actually ends up in the trailer, so the calculator gives an estimate and says so plainly, with the surcharges that can sit on top named up front. It took a couple of passes to get the wording right, because the easy version of this page promises things a junk hauler cannot promise.",
      },
      {
        title: "Every word on the site, editable by them",
        body: "They sign in with a code emailed to them, click any text on the live page and retype it. Around twelve hundred pieces of copy across the whole site, plus their own before and after photo gallery and a scheduled blog post editor, so a post written today can publish itself next Tuesday morning. Nothing on the site needs us to change it.",
      },
      {
        title: "A site assistant that only knows their site",
        body: "Visitors can ask a question in plain English and get an answer drawn from their own pages, never invented. It refuses to quote a price the site does not publish, and it keeps a log of what people asked, including the questions it could not answer, which is a list of the pages the site still needs.",
      },
    ],
    design:
      "Junk removal sites mostly look like clip art. This one is built on their own jobs: their trailers, their customers' driveways, their before and afters, with the type doing the heavy lifting. The line we designed the whole thing around is their own, You Matter, We Matter, Junk Matters, and the landfill being the last stop rather than the first.",
    stats: [
      { value: "178 / 178", label: "addresses verified in a side by side crawl before the domain moved" },
      { value: "151 / 151", label: "redirects returning a literal 301 to the right page" },
      { value: "750 / 750", label: "responsive checks passing across browsers and screen sizes" },
    ],
    result:
      "The site went live on their own domain in one afternoon with nothing broken behind it, and the search history they spent years building came with it. They run the site now, and we are still the ones who make it faster.",
  },
  {
    slug: "matts-island-construction",
    // "Matts", no apostrophe: the owner's spelling (2026-10-11). No
    // reviewAuthor until Matt leaves a Google review. No ranking claims: we
    // have no record of where he ranked before launch (Sem, 2026-11-13). App screens are captured from a local
    // copy with seeded sample customers, never his live data.
    name: "Matts Island Construction",
    kicker: "Construction company · Shawnigan Lake, BC",
    headline: "A logo, website and job app for a Shawnigan Lake construction company",
    intro:
      "Matts Island Construction builds decks and renovates homes around Shawnigan Lake and the Cowichan Valley. We designed the logo and business cards, rebuilt the website around a room by room tour of a house, and built the app Matt now runs the business from, from the first quote request to the paid invoice.",
    liveUrl: "https://mattsislandconstruction.ca",
    year: "2026",
    stackLine: "Logo and business cards · Custom website · Job app · SEO migration",
    metaTitle: "Construction Website, Logo & App · Shawnigan Lake",
    metaDescription:
      "The logo, business cards, website and job app we made for Matts Island Construction, a deck builder and contractor in Shawnigan Lake, BC.",
    client:
      "Matts Island Construction is Matt Williamson, a deck builder and general contractor in Shawnigan Lake who has worked across the Cowichan Valley since 2013. Decks are the core of it, vinyl decks and glass railings especially, alongside bathrooms, renovations, additions, garages, siding and fences. He is rated 4.9 stars on Google, holds a BBB A+ rating, and sees every job through from the quote to the finish.",
    needed:
      "His old site was a template of more than forty pages, many of them near copies of each other for different towns, and his logo was due for a refresh. He needed one look across his cards, his site and everything he sends, a site that sells decks first with a page for each service that can rank on its own, and a way to change his own words and photos. Behind the scenes, his estimates and invoices lived in one app and every quote request landed in his inbox, so running a job meant juggling several places. He wanted all of it in one place on his phone.",
    services: [
      { href: "/logo-design-nanaimo", label: "Logo design" },
      { href: "/branding-nanaimo", label: "Branding and business cards" },
      { href: "/web-design-duncan", label: "Web design in the Cowichan Valley" },
      { href: "/web-development-nanaimo", label: "Custom web apps" },
    ],
    brand: {
      heading: "The brand",
      intro:
        "We drew the logo from where he works: a lake house under a mountain and a setting sun, with the treeline and the lake below. Matt chose it from several rounds of options, and we carried it onto his business cards, his website and his app, so every place a customer meets him looks like the same company.",
      logos: [
        {
          src: "/work-case/matts-island-construction-logo-light.svg",
          alt: "Matts Island Construction logo on a light background: a lake house, mountain and sun above MATTS ISLAND CONSTRUCTION, designed by VDT Sites",
          width: 932,
          height: 660,
        },
        {
          src: "/work-case/matts-island-construction-logo-dark.svg",
          alt: "Matts Island Construction logo on a black background, the version for dark surfaces",
          width: 932,
          height: 660,
        },
      ],
      icon: {
        src: "/work-case/matts-island-construction-icon.svg",
        alt: "Matts Island Construction icon: a house in a ring on orange",
        width: 512,
        height: 512,
        caption: "The small-size icon, for the browser tab and the app on his home screen.",
      },
      cards: [
        {
          label: "Light",
          front: {
            src: "/work-case/matts-island-construction-card-light-front.webp",
            alt: "Matts Island Construction business card, light version, front: the name above a lakeside scene",
            width: 1050,
            height: 600,
          },
          back: {
            src: "/work-case/matts-island-construction-card-light-back.webp",
            alt: "Matts Island Construction business card, light version, back: Matt Williamson's contact details above a treeline",
            width: 1050,
            height: 600,
          },
        },
        {
          label: "Black",
          front: {
            src: "/work-case/matts-island-construction-card-black-front.webp",
            alt: "Matts Island Construction business card, black version, front",
            width: 1050,
            height: 600,
          },
          back: {
            src: "/work-case/matts-island-construction-card-black-back.webp",
            alt: "Matts Island Construction business card, black version, back with contact details",
            width: 1050,
            height: 600,
          },
        },
      ],
      notes: [
        {
          title: "A hammer in the name",
          body: "The second T in MATTS is a framing hammer, kept from an earlier, simpler option because it says what he does before anyone reads a word.",
        },
        {
          title: "A second mark for small sizes",
          body: "A detailed logo turns to mush at the size of a browser tab, so instead of shrinking it we drew a separate icon, the house in a ring on his orange.",
        },
        {
          title: "Cards ready for any printer",
          body: "Two colourways, light and black, with the name in the sky on the front and his details over the treeline on the back, delivered as print-ready files with bleed.",
        },
      ],
    },
    websiteHeading: "The website",
    builtIntro:
      "We built the site around the work he does most, then moved everything he already had onto it one piece at a time.",
    built: [
      {
        title: "A front page you tour room by room",
        body: "The homepage opens on an illustrated lakeside house with the walls cut away. Scroll and the camera moves through it one stop at a time: the bathroom, the garage, the kitchen, the siding and finally the deck, each with a short line about that trade and a link to its service page. On a phone the picture fills the whole screen instead of sitting in a letterbox.",
      },
      {
        title: "A page for every service",
        body: "Deck building, vinyl decks, deck repair, bathrooms, home renovations, additions and garages, siding, and fences each have their own page, written for Shawnigan Lake and the towns around it, with the structured data Google reads for the business, each service and its common questions.",
      },
      {
        title: "His words and his photos, in his hands",
        body: "Matt signs in with a code emailed to him, clicks any text on the live page and retypes it, and changes photos the same way. The projects gallery is built from his own job photos, and a photo only names a town when Matt has confirmed that is where the job was.",
      },
      {
        title: "A quote form that feeds the app",
        body: "Customers can add photos to a quote request, bots are filtered by an invisible check instead of a puzzle, and every request is saved before anything else happens, so none can go missing. The person asking gets an instant reply, and the request lands in Matt's job app ready to quote.",
      },
      {
        title: "The old addresses, carried across",
        body: "We mapped all 116 addresses from the old site and pointed each one at the page that replaced it, including the old town pages, which now land on the matching service. Links, bookmarks and search results that pointed at the old site still arrive somewhere useful.",
      },
      {
        title: "Email and Google, set up properly",
        body: "His business email moved off the old host onto Zoho with his old mail brought across, and the messages he sends now pass the checks that keep them out of spam folders. We also rebuilt his Google Business Profile: categories, services, service areas and description, plus two months of posts scheduled ahead.",
      },
    ],
    app: {
      heading: "The app",
      intro:
        "Matt runs the jobs from an app we built for him, on his own address at app.mattsislandconstruction.ca. It sits on his phone's home screen like any other app, and everything from the first quote request to the paid invoice happens in it, built around the way he already quoted and invoiced.",
      desktop: {
        src: "/work-case/matts-island-construction-app-desktop.webp",
        alt: "Matts Island Construction job app on a computer: new requests, estimates out, money owed and income by month",
        width: 1600,
        height: 1000,
      },
      phones: [
        {
          src: "/work-case/matts-island-construction-app-home.webp",
          alt: "Job app home screen on a phone with new quote requests and estimates waiting on a yes",
          width: 600,
          height: 1298,
          caption: "Home: new requests, estimates out and money owed.",
        },
        {
          src: "/work-case/matts-island-construction-app-estimate.webp",
          alt: "An estimate in the job app with its status, price and next step",
          width: 600,
          height: 1298,
          caption: "An estimate and its next step, on one screen.",
        },
        {
          src: "/work-case/matts-island-construction-app-customer-page.webp",
          alt: "The customer's own page for their project, where they send photos without logging in",
          width: 600,
          height: 1298,
          caption: "The customer's page: photos in, no login needed.",
        },
        {
          src: "/work-case/matts-island-construction-app-job-website.webp",
          alt: "Making a website project page from a job in the app: photos, page title, town and type of job",
          width: 600,
          height: 1298,
          caption: "A finished job becomes a page on his website.",
        },
      ],
      features: [
        {
          title: "Quote requests arrive ready to quote",
          body: "A request from the website lands in the app with the customer's details and photos already filled in, with a push alert to his phone.",
        },
        {
          title: "Estimates with options, signed online",
          body: "He writes estimates with wood, composite or vinyl options. The customer picks one and signs on their phone, and the deposit request goes out when they accept.",
        },
        {
          title: "Invoices the way he already did them",
          body: "Deposit and final invoices with GST added on top, a No GST tick for any line, and payments marked as card, e-transfer, cash or cheque.",
        },
        {
          title: "Warranties filled in for him",
          body: "The right supplier warranty and deck care sheet go out with the final invoice, with the customer's name, address and install date already in place and his signature on it.",
        },
        {
          title: "His calendar and to-dos",
          body: "Site visits, appointments and to-dos with reminders on his phone, and a calendar feed that shows his bookings in his phone's own calendar.",
        },
        {
          title: "Reviews and new website pages",
          body: "Once a job is paid the customer is asked for a review, and Matt can turn the job photos into a new project page on his website in a few taps.",
        },
      ],
      note: "Screens shown with sample customers, not Matt's.",
    },
    design:
      "The logo sets everything else. Its sun orange, lake blue, charcoal and bone run through the cards, the website and the app, and the stencil lettering of ISLAND CONSTRUCTION becomes the website's headline, with an architect's dimension line reading Shawnigan Lake, Est. 2013. The website opens on an illustrated lakeside house as warm as the logo, then steps back below the hero, because on a trade site the job photos do the selling. The app keeps the same orange and charcoal in a quieter layout, light or dark, that reads easily on a phone at the end of a long day.",
    stats: [
      { value: "116 / 116", label: "old site addresses redirected to the page that replaced them" },
      { value: "8", label: "service pages, each written for Shawnigan Lake and the towns around it" },
      { value: "4 in 1", label: "logo, business cards, website and job app, one look across all of them" },
    ],
    result:
      "The website went live on mattsislandconstruction.ca on October 22, and the app followed in November. Quote requests from the site now arrive in the app, his estimates, invoices, warranties and schedule all run from his phone, and he changes the words and photos on his website himself. The same logo is on his cards, his site and the app, so every place a customer meets him looks like one company.",
    faq: [
      {
        q: "Do you build websites for construction companies in Shawnigan Lake and the Cowichan Valley?",
        a: "Yes. Matts Island Construction is in Shawnigan Lake, and we build for trades across the Cowichan Valley, Duncan, Mill Bay and the rest of Vancouver Island from our base in Nanaimo. Every site is custom built, with a page for each service so each one can rank on its own.",
      },
      {
        q: "Can you design a logo and business cards for a construction company?",
        a: "Yes. For Matts Island we drew the logo from his own surroundings, made a simple icon for small sizes, and delivered business cards in two colourways as print-ready files. The logo files for print, web and social media are his to keep.",
      },
      {
        q: "What can a custom job app do for a contractor?",
        a: "It puts the paperwork of a job in one place on your phone. Matt's app takes quote requests from his website, sends estimates customers sign online, sends deposit and final invoices, fills in supplier warranties, keeps his calendar and to-dos, and asks for a review once a job is paid. We build it around how you already quote and invoice, so there is no new system to learn.",
      },
      {
        q: "Will a new website keep my Google rankings?",
        a: "It should, if the old addresses are carried across. On this project we redirected all 116 addresses from the old site to the pages that replaced them, so links, bookmarks and search results that pointed at the old site still land on the right page.",
      },
      {
        q: "Can I update the website myself after it is built?",
        a: "Yes. Matt signs in with a code sent to his email, clicks any text on his live site to change it, and swaps photos the same way. His job app can also publish a new project page from a finished job's photos.",
      },
    ],
  },
  {
    slug: "chameleon-hair-salon",
    // The business is named throughout, never the owner. No reviewAuthor
    // until the salon reviews us on Google. No ranking claims (launched
    // 2026-11-13, nothing to measure yet). The hero is a styled salon
    // scene, not a photo of their room (they are renovating), so the copy
    // never calls it their salon; the stylist and work photos are theirs.
    // The domain story stays generic: no previous provider named.
    name: "Chameleon Hair Salon",
    kicker: "Hair salon · Nanaimo, BC",
    headline: "A calm, easy website for a Nanaimo hair salon",
    intro:
      "Chameleon Hair Salon has been cutting and colouring hair on Departure Bay Road in north Nanaimo for 17 years. We rebuilt their site from scratch around one brief, easy for every client to use, put every price, hour and photo in the salon's hands, and moved chameleonhairsalon.com into their own name without a minute offline.",
    liveUrl: "https://chameleonhairsalon.com",
    year: "2026",
    stackLine: "Custom design · Self-serve editing · FAQ schema · Domain migration",
    metaTitle: "Hair Salon Website Design in Nanaimo, BC",
    metaDescription:
      "How we rebuilt a north Nanaimo hair salon's website: easy to read, edited by the salon itself, with Google reviews and the domain moved into their own name.",
    client:
      "Chameleon Hair Salon is a small team of Red Seal stylists on Departure Bay Road in north Nanaimo, rated 4.8 stars on Google. Cuts, colour with Wella, hair tattoos and Ayurvedic head massage, from a salon that does its own recycling and calls itself green.",
    needed:
      "The old site was a template that someone else controlled. Its homepage was mostly the cancellation policy, every service sat on one long page, and changing a price meant asking somebody else. Many of the salon's clients are older, so the brief was simple: clean, calm, not text heavy, and very easy to find your way around. The salon had also just moved to hourly pricing, so the prices had to explain themselves. And the domain was held by their previous web provider, so it had to come home before anything could launch.",
    builtIntro:
      "We kept every page short and obvious, then handed the salon the keys to everything that changes.",
    built: [
      {
        title: "A first screen that answers the first question",
        body: "The homepage opens on a full screen salon scene with the three things a new client checks first: what the salon is, where it is, and how to book. The scene is cropped separately for four screen shapes, from a phone held upright to an ultrawide monitor, so the chair and the plants are never cut off, and on a phone the text sits on a soft charcoal fade at the bottom where a thumb reaches it.",
      },
      {
        title: "Prices that read the way they charge",
        body: "The salon prices by time, so the services page says so plainly: a haircut is a range with the time it takes, colour is by the hour, and a short note explains why. Each group carries a photo of the salon's own recent work, and a small Products we use spot names the colour and retail lines they trust.",
      },
      {
        title: "Every word and photo in the salon's hands",
        body: "More than 250 pieces of text edit in place, along with 17 photos and every list on the site. The salon signs in with a one time code sent to their email, clicks the text on the page and types, and the change is public within seconds. Prices, hours, stylist write ups, the FAQ and the photos all change without a call to us.",
      },
      {
        title: "Their reviews, word for word, and straight answers",
        body: "Twelve Google reviews are quoted word for word on the homepage, never trimmed into something the client did not say. Below them, the questions the salon hears every day, from what a cut costs to how to cancel, are answered in a few lines, with the top five showing and the rest one tap away. The same answers are published as structured data, so search engines can read them too.",
      },
      {
        title: "A team page that makes booking easy",
        body: "Each stylist has a photo, a short write up and what they love doing, from blondes and curly hair to hair tattoos and grey hair. Every stylist card has a Book online button and the phone number, because the booking system asks clients to pick their stylist after they sign in, and the front desk gets its own call button.",
      },
      {
        title: "A domain move with nothing dropped",
        body: "We got chameleonhairsalon.com released into the salon's own name, then attached the new site on Cloudflare before the switch, so the old site answered right up until the new one did. The old addresses, from the services page to the gallery, redirect to their new homes, and the www address and plain http both land on the one secure address.",
      },
    ],
    design:
      "Charcoal and sage, taken straight from the salon's new business cards, with white space doing most of the work and Jost for every word. Sections tuck into each other with soft rounded shoulders, and faded ivy and ferns sit behind the busier sections for depth without noise. The chameleon from their logo sits in the header, the footer and the browser tab.",
    stats: [
      { value: "250+", label: "pieces of text the salon edits itself, prices and hours included" },
      { value: "4", label: "screen shapes, each with its own crop of the homepage scene" },
      { value: "12", label: "Google reviews quoted word for word on the homepage" },
    ],
    result:
      "chameleonhairsalon.com is calm, quick to read and easy to book from, on a phone or a desktop. The prices, hours and photos are the salon's to change, the questions clients ask are answered before they call, and the domain is registered in the salon's own name.",
    services: [
      { href: "/website-redesign", label: "Website redesign" },
      { href: "/web-design-nanaimo", label: "Web design in Nanaimo" },
      { href: "/seo-nanaimo", label: "Local SEO" },
      { href: "/website-hosting-nanaimo", label: "Hosting and domains" },
    ],
  },
  {
    slug: "the-second-horizon",
    // Paul's second site with us (the first was his council campaign). His
    // Google review is about that campaign site, so no reviewAuthor here.
    // Went public on thesecondhorizon.ca 2026-12-01.
    name: "The Second Horizon",
    kicker: "Book website · Nanaimo, BC",
    headline: "A quiet website for a reflective book",
    intro:
      "The Second Horizon is Nanaimo author Paul F. Van Ryssel's book for men about identity, loss and change. Paul had drafted a website for it himself. We rebuilt it as one calm page in his own colours, where readers can read a full passage, ask for a signed copy or write to him, and every word and photo is his to change.",
    liveUrl: "https://thesecondhorizon.ca",
    year: "2026",
    stackLine: "Custom build · Self-serve editing · Signed copy requests · Domain setup",
    metaTitle: "Book Website Design for a Nanaimo Author",
    metaDescription:
      "How we rebuilt a Nanaimo author's book website: one calm page in his colours, signed copy requests with pickup or shipping, a letter form and self-serve editing.",
    client:
      "Paul F. Van Ryssel is a Nanaimo writer, and The Second Horizon: A Quiet Call To Remember What Was Never Lost is his book, written for men who have carried a lot for a long time. He sells signed copies himself, for pickup in Nanaimo or shipped, and bookstores can order the paperback by its ISBN. He came back to us after we built his council campaign website.",
    needed:
      "Paul had already drafted a site for the book and liked how it felt: cream paper, deep navy and sunset gold. He needed it rebuilt so it loads fast, shows up when people search the book's name, and stays easy for him to keep current. Readers had to be able to ask for a signed copy without paying a card fee, choosing pickup or shipping, and to write to him privately. Partway through he sent us a design guide of his own, and the finished page had to match it.",
    builtIntro:
      "We kept the look Paul chose, then built the few things a self-published author uses every week.",
    built: [
      {
        title: "One calm page, laid out the way Paul drew it",
        body: "The page opens on a west coast beach at sunset with the book standing in the light, his dedication above the title and two buttons below. Every section after that sits on the same warm ivory, stacked like panels with a soft shadow, following the design guide Paul sent us. The sea moves, but quietly: a slow drift toward the sun and light catching the water, switched off for anyone whose device asks for less motion.",
      },
      {
        title: "Signed copies without a checkout",
        body: "A short form asks how many copies and whether the reader will pick up in Nanaimo or have it shipped. Pickup offers Interac e-Transfer or cash; shipping asks for the city, and Paul replies with the total before anyone pays. Nothing is charged on the site, every request is saved before the email goes out, and the reader gets a note saying it arrived.",
      },
      {
        title: "A private way to write to Paul",
        body: "The book invites readers to share what stayed with them, so the page ends with an open invitation and a letter form that goes to its own inbox. Only the words are required. A name and email are there for anyone who would like a reply.",
      },
      {
        title: "Every word and photo, his to change",
        body: "Paul signs in with a code sent to his email, then clicks any heading, paragraph or reader quote on the live page and retypes it, swaps a photo, or adds an announcement when he has a signing coming up. Changes show a moment after he stops typing.",
      },
      {
        title: "Found by the book's name",
        body: "Google reads the page as a book with its author, ISBN and price, the excerpt sits on the page in full with its line breaks, and a shared link shows the cover. Readers and bookstores can copy the ISBN with a single tap.",
      },
      {
        title: "His address, in his name",
        body: "We registered thesecondhorizon.ca and moved it into Paul's name, so the address belongs to him. Both forms are guarded by a bot check that runs out of sight, so readers are not asked to solve a puzzle.",
      },
    ],
    design:
      "The palette is Paul's: warm ivory, deep navy and sunset gold, with the words set in a classic book serif. His guide asked for less, so we took things away: no logo, no decoration between sections, four links across the top, and the passage laid out the way it sits in print. The footer is solid navy, as quiet as a back cover.",
    stats: [
      { value: "100%", label: "of the book's words on the page, changed by Paul in place" },
      { value: "$0", label: "in card fees: readers pay Paul directly by e-Transfer or cash" },
      { value: "0", label: "puzzles for readers: the bot check on both forms runs out of sight" },
    ],
    result:
      "The site went public on thesecondhorizon.ca on December 1, matching the design guide Paul sent us. Readers can find the book, read a full passage, ask for a signed copy or write to Paul from one page, and Paul keeps it current himself, from a new reader quote to the next signing.",
  },
  {
    slug: "smugglers-cove",
    // "Pub", not "Tavern": the owners settled the name on 2026-09-28 and it
    // matches their Business Profile, the domain and the logo. The business
    // is named throughout, never the owners.
    name: "Smugglers' Cove Pub",
    kicker: "Neighbourhood pub · Victoria, BC",
    headline: "A heritage pub site the pub keeps up to date itself",
    intro:
      "Smugglers' Cove has been Cadboro Bay's neighbourhood pub since 2005. We designed them a custom site in navy and brass around their own photography, put every price, hour and special in their hands, and moved smugglerscovepub.com off WordPress without touching their email.",
    liveUrl: "https://smugglerscovepub.com",
    year: "2026",
    stackLine: "Custom design · Self-serve editing · Menu schema · Domain migration",
    metaTitle: "Pub & Restaurant Website Design in Victoria, BC",
    metaDescription:
      "A custom website for Smugglers' Cove Pub in Cadboro Bay, Victoria: a menu the pub edits itself, menu data Google can read, and email untouched by the move.",
    client:
      "Smugglers' Cove is a cozy British style pub in seaside Cadboro Bay, Victoria, open since 2005. Global comfort fare, fish and chips, weekly specials, a covered terrace and a second floor deck, and in their own words, the friendliest room in Victoria.",
    needed:
      "People check a pub's website for three things: the hours, the menu and tonight's special. All three change far more often than anyone wants to call a web designer, and the old WordPress site did not even agree with itself about when the kitchen closed. The same domain also carries the pub's Google Workspace email, so the move could not cost them a single message.",
    builtIntro:
      "We designed around the room itself, then handed the pub the keys to everything that changes.",
    built: [
      {
        title: "A homepage that opens like a door",
        body: "The site opens on a framed photograph of the pub that widens to fill the screen as you scroll, the name giving way to an invitation to the menu while the photo's colour comes back. It follows the scroll rather than a timer, so it moves at the visitor's pace. The text contrast was measured against every photo instead of judged by eye, with headroom left over, because the pub can swap in brighter photos of its own.",
      },
      {
        title: "Every price and hour in the pub's hands",
        body: "More than 140 parts of the site edit in place. Staff sign in with a one-time code sent to their email, click the text on the page and type. The full menu across four tabs, the weekly specials, the tap feature, the hours and the photos all change without a call to us, and an edit is public within seconds.",
      },
      {
        title: "A menu Google can read",
        body: "Behind the page, the menu is published as structured data: 37 dishes in four sections, each with its price, and the two size dishes as a proper price range. It reads straight from what the pub edits, so a price change on the page reaches Google's copy without anyone remembering to update it. Search engines are told once a day when something has changed, and left alone when nothing has.",
      },
      {
        title: "Their own photography, sized for a phone",
        body: "The pub's professional shoot and their own photos became a 62 photo board with Food, Drinks, The Rooms and Sweets filters and a lightbox that works from the keyboard. Every image comes in three sizes matched to the space it fills, so a phone downloads the one it needs rather than the full print file.",
      },
      {
        title: "Built for the phone at the door",
        body: "An Open now badge knows the difference between the kitchen closing and the doors closing, so it never tells someone the pub is shut while it is still pouring. On a phone, Call, Directions and Order stay pinned to the bottom of the screen, and Order goes straight to the online ordering the pub already used. Enquiries from the contact form are saved before the email goes out, so none can be lost on the way to the inbox.",
      },
      {
        title: "A domain move with nothing dropped",
        body: "smugglerscovepub.com moved to Cloudflare with the Google Workspace mail records rebuilt first and left alone. All 20 addresses from the old WordPress site, from the gallery to the weekly specials, redirect to their new home, and the old site stayed one switch away as a fallback until the new one had proven itself.",
      },
    ],
    design:
      "Heritage navy, cream and brass, the colours of an old harbour pub sign, set in engraved Cinzel capitals over Cormorant Garamond. Sections are joined by hand drawn dividers: rolling swells, a rope and compass, and a square rigged ship that sails across the page between the taps and the story. The pub's own seal, recoloured from their original artwork, sits in the header, the footer and the browser tab.",
    stats: [
      { value: "140+", label: "parts of the site the pub edits itself, menu prices included" },
      { value: "20 / 20", label: "old WordPress addresses redirected to their new home" },
      { value: "464 / 464", label: "responsive checks passing across browsers and screen sizes" },
    ],
    result:
      "smugglerscovepub.com now looks the way the pub feels, and it stays right without us. The hours, the menu and the specials are the pub's to change, Google reads the same menu the customers see, the email carried on through the move untouched, and every enquiry lands in the pub's inbox.",
  },
  {
    slug: "sherri-kozubal",
    name: "Sherri Kozubal",
    kicker: "Clinical hypnotherapy · Nanaimo, BC",
    headline: "A hypnotherapy website that feels like the work itself",
    intro:
      "Sherri came to us on Squarespace and left with a custom site that moves like light on water. Here is what went into it.",
    liveUrl: "https://sherrikozubal.com",
    year: "2026",
    stackLine: "Custom build · Motion design · Online booking · Blog",
    metaTitle: "Hypnotherapist Website Design in Nanaimo, BC",
    metaDescription:
      "How we rebuilt a Nanaimo clinical hypnotherapist's Squarespace site as a fast, custom website with calm motion design, online booking and her full blog.",
    client:
      "Sherri Kozubal is a Medical Intuitive and Clinical Hypnotherapist based right here in Nanaimo, working with clients around the world by phone and video. Her practice is calm, personal and precise, and her website needed to feel the same way.",
    needed:
      "Her previous site ran on Squarespace. It held her content, but it was slow on phones, locked to a template, and it did not feel like her. Her ask was specific: blues, silver and black, soft and interactive, an opening animation, and a site that works beautifully on every device.",
    builtIntro:
      "We rebuilt everything from scratch as a custom site and migrated every word of her content, so nothing was lost in the move.",
    built: [
      {
        title: "A living, breathing front page",
        body: "The site opens with a breath of light and settles into an aurora hero that drifts behind her introduction. Sections reveal themselves as you scroll, service cards tilt and glow as you move across them, and none of it gets in the way of reading.",
      },
      {
        title: "Booking built in",
        body: "Her Calendly booking calendar is embedded and themed to match the site, so booking a session never feels like leaving it.",
      },
      {
        title: "Her whole blog, moved over",
        body: "All seven of her posts came across word for word, with clean URLs search engines can keep ranking.",
      },
      {
        title: "The boring stuff, done properly",
        body: "Contact form with direct email delivery, her domain moved onto modern infrastructure, and www quietly redirecting to the main address so there is only one version of the site for Google to index.",
      },
    ],
    design:
      "The concept we designed around was a river of light: the whole site flows downward like a current, and the motion is always slow, soft and deliberate. Wellness sites often end up either sterile or sparkly. The goal here was calm with a pulse.",
    stats: [
      { value: "4.0MB → 2.3MB", label: "hero images, re-encoded for phones" },
      { value: "259KB → 165KB", label: "initial page weight after our mobile pass" },
      { value: "7 / 7", label: "blog posts migrated with nothing lost" },
    ],
    result:
      "A site that finally matches the experience of working with her, loads quickly on a phone in a parking lot, and runs on infrastructure she owns. Her old template subscription is gone for good.",
    reviewAuthor: "Sherri K",
  },
  {
    slug: "horizon-hues",
    name: "Horizon Hues",
    kicker: "Electrical contractor · Nanaimo, BC",
    headline: "A brand and a website for an electrician starting from nothing",
    intro:
      "Horizon Hues Installations is one electrician on Vancouver Island. There was no logo, no domain and no website when we started. We built the brand and the site together, and he changes every word on it himself.",
    liveUrl: "https://horizonhues.ca",
    year: "2026",
    stackLine: "Custom build · Full brand kit · Self-serve editing",
    metaTitle: "Electrician Website Design in Nanaimo, BC",
    metaDescription:
      "How we built a Nanaimo electrical contractor a logo, a brand and a five page website, with his trade certifications up front and every word editable by him.",
    client:
      "Horizon Hues Installations is Eric Pizzingrilli, a licensed electrical contractor working out of Nanaimo across Vancouver Island from Victoria up to Campbell River. Residential, commercial, service repair and EV chargers, and he is the person who quotes your job and the person who turns up to do it.",
    needed:
      "Everything. A new trade business has no logo, no domain, no email on its own name and nothing for a customer to find when they search. It also has the credibility problem every new contractor has: the certifications are hard won, but nobody sees them until they are put somewhere. And the site had to be one Eric could change himself, because he is out of cell service for stretches and cannot be waiting on someone else to fix a typo.",
    builtIntro:
      "We built the brand first, then the site around it, and it has been quietly improved since without Eric having to do anything.",
    built: [
      {
        title: "The identity, from a blank page",
        body: "Logo, three concepts, delivered in every format he will need for print, web and vehicle signage. The mark is an interlocking HH that reads as a horizon line, which is where the rest of the site came from. A business card and a reusable invoice template came with it, so the paperwork looks like the website.",
      },
      {
        title: "Credentials where a customer sees them",
        body: "Licensed Electrical Contractor, Red Seal, FSR Class A and Master Electrician, all four surfaced in the hero rather than buried on an About page. For a trade nobody can assess by looking, the certifications are the product, so they go above the fold.",
      },
      {
        title: "A rebuild you cannot see",
        body: "A few months after launch we moved the site onto the same system the rest of our sites run on, so that when we improve something once, Eric's site gets it too without anyone touching it. The risk with a move like that is the design quietly shifting. We compared the new version against the old one piece by piece instead of trusting our eyes, and kept the original so we could prove nothing had moved. It looks exactly the same, which was the entire point.",
      },
      {
        title: "He edits it himself, in the browser",
        body: "Eric signs in with a code emailed to him, then clicks any words on the live page and retypes them. No dashboard, no password to lose, no ticket to us. Because the editor is shared across every site we run, a fix made once reaches his site too.",
      },
    ],
    design:
      "Electrical work happens in the dark and the sell is confidence, so the site is near black with a single amber accent and almost nothing else. The hero is a Vancouver Island treeline at dusk with one glowing line running along the horizon, which is the logo mark drawn at full width. Restraint is the point: a trade site that shouts reads as a franchise, and Horizon Hues is deliberately one person.",
    stats: [
      { value: "3 logo concepts", label: "drawn from scratch, and the one he picked is his to keep in every format he will need" },
      { value: "4 certifications", label: "the tickets that took years to earn, now the first thing a customer sees" },
      { value: "100%", label: "of the words on the site, changed by Eric himself without calling us" },
    ],
    result:
      "A new electrical contractor that looks established from the first search, with a brand he owns outright and a site he can change from a job site. The certifications that took years to earn are now the first thing anyone sees.",
  },
  {
    slug: "mo-coffee",
    name: "MO Coffee",
    kicker: "Coffee roaster · Nanaimo, BC",
    headline: "An online store for a roaster who does one coffee, properly",
    intro:
      "MO Coffee roasts one small-batch dark roast every week on Vancouver Island. We built the store, the checkout, the shipping and the back office that runs it.",
    liveUrl: "https://mocoffee.ca",
    year: "2026",
    stackLine: "E-commerce · Subscriptions · Live shipping rates · Full admin",
    metaTitle: "Ecommerce Website for a Nanaimo Coffee Roaster",
    metaDescription:
      "How we built mocoffee.ca: Stripe checkout with subscriptions, live courier rates, branded order emails and a back office for a small-batch Nanaimo coffee roaster.",
    client:
      "MO Coffee is a small-batch roastery on Vancouver Island with one product and a strong opinion: a bag of coffee should be a full pound, always. Every bag of Hello Darkness is 454 grams, roasted weekly and shipped fresh.",
    needed:
      "Selling coffee online is more than a buy button. They needed a proper checkout with subscriptions, honest shipping prices instead of a flat guess, order emails that look like the brand, and a back office the owner could run alone without phoning us every week.",
    builtIntro:
      "We built the whole pipeline, from the first click to the box leaving the warehouse.",
    built: [
      {
        title: "Checkout that handles one-time and weekly",
        body: "Stripe powers single purchases and recurring subscriptions, with a branded confirmation and tracking email for every order. No marketplace fees, no third-party storefront.",
      },
      {
        title: "Live courier rates at checkout",
        body: "The store quotes live shipping prices from the couriers at the moment of purchase, cheapest option first. Customers see what shipping actually costs, and the roaster stops losing money on guesses.",
      },
      {
        title: "A back office that runs the business",
        body: "Orders, manual and wholesale orders, a wholesale client roster, and a monthly sales report with revenue by channel and exportable spreadsheets. When the owner picked up his first retail stockist, adding the store to the site took a few clicks, not a phone call to us.",
      },
      {
        title: "Owner-edited copy",
        body: "The owner edits his own site text directly on the page. He has made more than fifty edits himself since launch, which is exactly the point.",
      },
    ],
    design:
      "The brand stance drove the design. There is a whole page dedicated to the 454 gram promise, and the store keeps the focus on one product done well instead of a grid of options. Dark, warm and direct, like the roast.",
    stats: [
      { value: "31", label: "public pages, every one audited for phones and tablets" },
      { value: "3,720", label: "screen configurations tested clean before handoff" },
      { value: "454g", label: "always. The site is built around the promise" },
    ],
    result:
      "A store that sells while the roaster roasts. Orders come in, labels get printed, the monthly report adds itself up, and the site now backs a growing wholesale side alongside retail.",
  },
  {
    slug: "isle-air-chicken",
    name: "Isle Air Chicken",
    kicker: "Food truck · Vancouver Island, BC",
    headline: "A food truck website the owner runs from his phone",
    intro:
      "Air-fried chicken deserves better than a link in bio. We built Isle Air Chicken a site that shows the food huge, and gave the owner the keys.",
    liveUrl: "https://isleairchicken.ca",
    year: "2026",
    stackLine: "Custom build · Menu management · Self-serve editing · Light and dark",
    metaTitle: "Food Truck Website Design on Vancouver Island",
    metaDescription:
      "How we built isleairchicken.ca: a single-page food truck website with a menu slider and an on-page editor the owner uses to update his own menu.",
    client:
      "Isle Air Chicken is a Vancouver Island food truck doing something genuinely different: crispy chicken that is air-fried and seed-oil free. Like most food trucks, the business lived entirely on social media.",
    needed:
      "A food truck site has two jobs: make people hungry and tell them where the truck is. It also has to survive a menu that changes with the seasons without the owner needing a developer every time a sandwich gets renamed.",
    builtIntro:
      "We skipped the frameworks entirely and built this one from scratch, which keeps it tiny and quick.",
    built: [
      {
        title: "A full-screen hero built around the food",
        body: "The site opens on a full-screen slider where each dish floats over the page with its name and price. It is the closest a website gets to standing at the window.",
      },
      {
        title: "The owner edits everything",
        body: "Through a password-protected editor, the owner clicks any text on his live site and changes it: menu items, whole menu categories, hero slides, prices, contact details. There is undo and redo, and nothing to install.",
      },
      {
        title: "Light and dark themes",
        body: "The site follows the visitor's preference with a manual toggle, so it looks right at noon at the truck window and at midnight on a couch.",
      },
      {
        title: "The full legal set",
        body: "Terms, privacy and cookie pages tailored to the business, including a proper food allergen disclaimer. Small businesses skip this constantly. Ours do not.",
      },
    ],
    design:
      "No template could do this. The dish photography is the entire design, and everything else stays out of its way. Because the site is built from scratch with no framework, there is nothing heavy to download and nothing to slow it down.",
    stats: [
      { value: "0", label: "frameworks. Custom code, nothing wasted" },
      { value: "1 page", label: "that does the work of five" },
      { value: "100%", label: "of the menu editable by the owner, on the page" },
    ],
    result:
      "The truck has a home that makes people hungry, ranks for its own name, and never goes stale, because updating it is easier than posting to Instagram.",
  },
  {
    slug: "morky-auto-imports",
    name: "Morky Auto Imports",
    kicker: "Vehicle imports · Parksville, BC",
    headline: "A Japanese import service with a website to match the cars",
    intro:
      "Morky Auto Imports bids on Japanese auctions and lands hand-picked cars in BC driveways. The site had to carry that trust, and an entire inventory system.",
    liveUrl: "https://morkyautoimports.ca",
    year: "2026",
    stackLine: "Inventory system · Photo galleries · Local SEO · Self-serve admin",
    metaTitle: "Car Importer Website Design in Parksville, BC",
    metaDescription:
      "How we built morkyautoimports.ca: a Japanese-inspired design, a self-managed car inventory with photo galleries, and vehicle structured data for search.",
    client:
      "Morky Auto Imports is a one-at-a-time Japanese auction import service based in Parksville. Buyers describe the car they want, Morky bids at the source auctions in Japan, then handles shipping, paperwork and BC compliance until the car is in the driveway.",
    needed:
      "Importing a car sight-unseen takes trust, so the site had to feel considered rather than salesy. It also needed a working inventory: cars arrive, sell and change price weekly, and all of that had to be manageable without touching code.",
    builtIntro:
      "We built it as two things in one: a brand site that earns the deposit, and an inventory platform behind it.",
    built: [
      {
        title: "A living inventory",
        body: "Every car gets its own page with a full photo gallery and lightbox viewer. Listings can show a price, show as sold, or invite an inquiry, switchable per car from the admin.",
      },
      {
        title: "Photos that upload themselves properly",
        body: "The admin compresses photos to a modern format automatically on upload, so thirty photos of an arrival go up in one batch and the pages stay fast.",
      },
      {
        title: "A car-finder instead of a contact form",
        body: "The contact page asks the question buyers actually have: what car are you looking for? Requests arrive structured, ready to act on before the next auction week.",
      },
      {
        title: "Local search, done thoroughly",
        body: "Nine city pages across the Island and Lower Mainland, vehicle structured data that lets Google understand each listing, breadcrumbs and a full sitemap.",
      },
    ],
    design:
      "The design borrows from sumi-e ink painting: warm paper, deep ink and a single vermilion accent, like a seal stamp on a document. It reads Japanese without a single cliche, and it makes a used-car inventory feel like a curated collection, which is exactly what it is.",
    stats: [
      { value: "229ms → single digits", label: "server compute per page after our caching work" },
      { value: "9", label: "local landing pages for Island and Lower Mainland buyers" },
      { value: "30", label: "photos per upload batch, compressed automatically" },
    ],
    result:
      "A site that sells a considered service the way it deserves, with an inventory the owner updates in minutes. The whole thing serves from cache in milliseconds.",
  },
  {
    slug: "therapeutic-value",
    name: "Therapeutic Value",
    kicker: "Counselling · British Columbia",
    headline: "A counselling site that left Squarespace and never looked back",
    intro:
      "Therapeutic Value Counselling Services needed off an expiring trial and onto something owned, fast and calm. We made the move painless.",
    liveUrl: "https://therapeuticvalue.ca",
    year: "2026",
    stackLine: "Custom build · Self-serve editing · Protected contact · Deliverability",
    metaTitle: "Counselling Website Design in BC",
    metaDescription:
      "How we moved a BC counselling practice off Squarespace onto a fast custom website with on-page editing, a bot-protected form and fixed email deliverability.",
    client:
      "Therapeutic Value is the counselling practice of Stephanie Dubinsky, BA, RTC, serving clients across British Columbia. The practice is warm and professional, and its website is often the first step a nervous client takes.",
    needed:
      "Her Squarespace trial was expiring, which was the push to stop renting. She wanted her existing site shape carried over, the ability to edit her own copy, and a site that would not make a person in a hard moment wait for a page to load.",
    builtIntro:
      "We rebuilt the site custom, kept her structure and voice, and fixed a few things nobody could see.",
    built: [
      {
        title: "Her site, but hers now",
        body: "Home, modalities, about and contact, rebuilt clean with her content and a calm visual rhythm. No template constraints, no subscription clock.",
      },
      {
        title: "Edit-in-place",
        body: "She asked to update her own copy, so every visible string on the site is editable by clicking it on the live page. Change, save, done.",
      },
      {
        title: "A contact form that filters bots, not people",
        body: "The form is protected by an invisible challenge instead of those squinting letter puzzles, and submissions land reliably in her inbox.",
      },
      {
        title: "Email that actually arrives",
        body: "We found and fixed her domain's email authentication along the way. Messages she sends now pass the checks that keep them out of spam folders. Not glamorous, quietly important.",
      },
    ],
    design:
      "Counselling sites should lower a visitor's shoulders. Soft space, unhurried type and no motion for motion's sake. The craft here is restraint.",
    stats: [
      { value: "145ms → 5-10ms", label: "server time per page after our performance rework" },
      { value: "100%", label: "of page copy editable by the owner, in place" },
      { value: "$0", label: "per month owed to a template platform" },
    ],
    result:
      "An owned, fast, self-serve site for a fraction of a platform subscription, with email deliverability fixed as a bonus. The practice controls its own front door now.",
  },
  {
    slug: "ceva-volleyball",
    name: "CEVA Volleyball",
    kicker: "Sports organization · Calgary, AB",
    headline: "A tournament platform, not just a team website",
    intro:
      "The Calgary Elite Volleyball Association needed more than a brochure. We built a database-backed platform that runs tournaments and still looks like a program you want to join.",
    liveUrl: "https://cevavolleyball.vdtsites.workers.dev",
    year: "2026",
    stackLine: "Web application · Database · Admin dashboards · Scoreboard-ready",
    metaTitle: "Sports Club and Tournament Website Design",
    metaDescription:
      "How we built a tournament management platform for a Calgary volleyball association: a full database, admin dashboards, and a scoreboard-ready structure.",
    client:
      "CEVA is the Calgary Elite Volleyball Association, a competitive volleyball organization running multi-team tournaments. This is our proof that VDT goes past brochure sites: when a client needs a full application, we build one.",
    needed:
      "Tournaments generate structure: divisions, pools, teams, games, standings, news, photos. All of it changes live on event weekends, and none of it can depend on a developer being on call. The association needed a hub its own admins could drive.",
    builtIntro:
      "We designed the data first and the pages second, which is the difference between a site and a platform.",
    built: [
      {
        title: "A proper tournament database",
        body: "Tournaments, divisions, pools, teams, games, news and photo galleries all live in a proper database with an admin interface over top. Nothing is hard-coded.",
      },
      {
        title: "One featured tournament, always",
        body: "Admins pick which tournament leads the homepage, and the site enforces that exactly one is featured at a time. Small rule, no broken homepage ever.",
      },
      {
        title: "Admin dashboards",
        body: "Create and edit tournaments, manage the calendar and control the public site from a protected dashboard built for volunteers, not developers.",
      },
      {
        title: "Built ahead for live scores",
        body: "The schema already models games and results, so live public scoreboards and standings are a phase two, not a rebuild.",
      },
    ],
    design:
      "Crest-led and proud of it. The site opens with the CEVA crest dropping into place, the hero tilts subtly with your mouse, and the crimson-and-white palette carries through every page. Athletics branding works when it feels earned rather than decorated.",
    stats: [
      { value: "~4ms", label: "typical page serve time from cache" },
      { value: "10+", label: "database tables modelling the sport properly" },
      { value: "1", label: "featured tournament, enforced by the platform itself" },
    ],
    result:
      "An association hub that its own people operate, with the structure already in place for live scoreboards. Brochure sites tell people about the program. This one runs it.",
  },
  {
    slug: "paul-van-ryssel",
    name: "Paul Van Ryssel",
    kicker: "Campaign website · Nanaimo, BC",
    headline: "A campaign website with the whole toolkit built in",
    intro:
      "A city council campaign needs to collect volunteers, take donations properly and change messaging fast. We gave Paul Van Ryssel's campaign all three.",
    retiredNote: "Campaign complete. This website was retired after the 2026 election.",
    year: "2026",
    stackLine: "Campaign forms · Donations · Mailing list · Self-serve editing",
    metaTitle: "Campaign Website Design in Nanaimo, BC",
    metaDescription:
      "Paul Van Ryssel's campaign website: volunteer and lawn sign forms, donations by card and e-transfer, a mailing list and on-page editing for a Nanaimo council campaign.",
    client:
      "Paul Van Ryssel was a candidate for Nanaimo City Council. A campaign site is a sprint with a hard deadline: it has to inform, recruit and fundraise from day one, and stay current as the campaign evolves.",
    needed:
      "Five pages of platform and story, forms for every way a supporter can help, donations handled properly under BC campaign finance rules, and the ability for the campaign to edit its own message without waiting on anyone.",
    builtIntro:
      "We shipped the full campaign toolkit, not just the pages.",
    built: [
      {
        title: "Every door a supporter can knock on",
        body: "Volunteer, lawn sign, invite Paul to speak, contact and newsletter signup. Every form is protected against bots and delivers straight to the campaign inbox.",
      },
      {
        title: "Donations on two rails",
        body: "Supporters can give by card or by Interac e-transfer, and the campaign has a donations board with a reconciliation panel for matching e-transfers as they arrive. The required authorization statement sits exactly where the rules say it should.",
      },
      {
        title: "A mailing list the campaign owns",
        body: "Signups flow into a built-in list with a sender for campaign updates. No third-party newsletter subscription, no exported spreadsheets.",
      },
      {
        title: "Edit the message on the page",
        body: "The campaign edits its own copy directly on the live site, right down to picking the icons on the priority cards from a searchable picker. When messaging shifts, the site shifts the same hour.",
      },
    ],
    design:
      "Navy, gold and paper, with Paul photographed properly and framed consistently across every hero. Campaign sites drift toward clip art and clutter. This one stays disciplined, because the candidate's brand is steadiness.",
    stats: [
      { value: "4", label: "supporter forms, all bot-protected" },
      { value: "2", label: "donation rails: card and Interac e-transfer" },
      { value: "~200ms → single digits", label: "server time per page after caching" },
    ],
    result:
      "A campaign that runs its own website: edits its message, grows its list and takes donations cleanly, with the compliance details handled. All we do is watch it deploy itself.",
    reviewAuthor: "Paul Van Ryssel",
  },
  {
    slug: "unisol-accounting",
    name: "UniSol Accounting",
    kicker: "Accounting · Nanaimo, BC",
    headline: "An accounting website as clear as the advice behind it",
    intro:
      "UniSol Accounting was on WordPress and Elementor. We rebuilt it custom, moved the domain across without losing a single search result, and left them able to edit every word themselves.",
    liveUrl: "https://unisolaccounting.ca",
    year: "2026",
    stackLine: "Custom build · Self-serve editing · Service pages · Tax tools",
    metaTitle: "Accounting Website Design in Nanaimo, BC",
    metaDescription:
      "How we rebuilt a Nanaimo accounting firm's WordPress site as a fast custom website with click-to-edit copy, and moved the domain with every URL redirected.",
    client:
      "UniSol Accounting Services is a Nanaimo accounting firm led by Rimpy Mahal, working with businesses and individuals across Vancouver Island on bookkeeping, corporate tax, personal income tax and financial consulting.",
    needed:
      "The old site was a WordPress and Elementor build: slower than it needed to be, awkward to change, and reading more like a brochure than like the person clients actually meet. They wanted something faster, clearer and genuinely theirs, without losing the search rankings the old site had earned.",
    builtIntro:
      "We rebuilt the whole site, then moved the domain onto it in a single afternoon with nothing lost on the way across.",
    built: [
      {
        title: "Every word editable, by them",
        body: "Sign in and click any text on the live page to change it. No dashboard to learn, no page builder, no ticket to us. Sign-in is a code emailed to them, so there is no shared password to keep track of.",
      },
      {
        title: "Four service pages that carry their own weight",
        body: "Bookkeeping, corporate tax, personal income tax and financial consulting each got a proper page, restructured from the old text-heavy versions into checklists, steps and outcomes. We kept the original URLs so a decade of links and rankings pointed at the new pages on day one.",
      },
      {
        title: "A GST calculator that gets the cents right",
        body: "We ported the calculator from their old site and found its maths quietly wrong: it rounded to whole numbers and dropped the cents on every result. Same tool, ten countries of current rates, correct answers now.",
      },
      {
        title: "A move with no broken links",
        body: "Cutting a live domain over is where sites usually lose their search rankings. We inventoried every old URL first and redirected the ones that no longer existed, so the old blog posts and pages all still land somewhere useful.",
      },
    ],
    design:
      "Accounting sells calm. Deep teal and paper, a serif that behaves like a person rather than a bank, and drone footage of Nanaimo instead of the stock handshake every accounting site reaches for. The hero is their actual town.",
    stats: [
      { value: "17 MB → 1.7 MB", label: "hero video, recompressed so phones are not punished for it" },
      { value: "116/116", label: "responsive checks passing across browsers and screen sizes" },
      { value: "100%", label: "of page copy editable by the firm, in place" },
    ],
    result:
      "A firm that owns its website, edits it without calling anyone, and kept every bit of search equity it had built up. The old site was something they paid for. This one works for them.",
  },
  {
    slug: "westro",
    // SEO surfaces use "Westro Construction" (the name on their Business
    // Profile and in their schema); the site itself brands as
    // "Westro | Home Improvements", which the client paragraph carries.
    name: "Westro Construction",
    kicker: "Home improvement supplier · Nanaimo, BC",
    headline: "A supplier site taken off WordPress with nothing left behind",
    intro:
      "Westro supplies cabinets, windows, doors, fencing and baths across Vancouver Island. Their site ran on WordPress on a host they wanted to leave. We cloned it until it owed that host nothing, redesigned it, and moved the domain across without their email missing a message.",
    liveUrl: "https://westro.ca",
    year: "2026",
    stackLine: "Static rebuild · Hosting migration · Domain cutover · Redesign",
    metaTitle: "Home Improvement Website Design in Nanaimo, BC",
    metaDescription:
      "How we cloned Westro Construction's WordPress site into a static site, redesigned it, and moved westro.ca onto Cloudflare with their email and their ads tag intact.",
    client:
      "Westro is a Nanaimo home improvement supplier serving Vancouver Island, branded on its own site as Westro | Home Improvements. They import direct, and they supply seven different product lines: custom kitchen cabinets, aluminum windows, folding doors, garage doors, composite fencing, bathtubs and vanities. That is seven things to explain properly before anyone picks up the phone.",
    needed:
      "The site was WordPress, sitting on a host they wanted off, and the design was carrying more of the template than the business. Leaving a host is where sites break. The old pages had years of addresses behind them, and the same domain runs the company's Google Workspace email, so a careless move takes the mail down alongside the website.",
    builtIntro:
      "We made the site self-contained first, redesigned it on top of that, and only then touched the domain.",
    built: [
      {
        title: "A copy that owes the old host nothing",
        body: "We pulled the WordPress site down asset by asset until the copy ran entirely on its own, with no call back to the old server for a stylesheet, a script or a photograph. That is the step that makes everything after it safe: once the site is genuinely self-contained, the old host can be switched off on any day without a single page changing.",
      },
      {
        title: "Seven product pages out of one system",
        body: "Every product page is generated from one source, so a layout change reaches all seven at once and none of them can quietly drift apart. The words came across from the original page by page, checked by machine against the archived WordPress versions rather than by eye, because the fastest way to damage a supplier is to reword a specification without noticing.",
      },
      {
        title: "The cutover, checked before it happened",
        body: "Before the nameservers moved we read the live records off the domain's own authoritative server instead of a public one, which was still handing out stale answers and would have said the move had not happened. All five Google mail records, the sender policy and both Search Console records were rebuilt first. Then the addresses: every old WordPress URL redirects, and 172 out of 172 old image addresses still answer, so nothing anyone had ever linked to went dark.",
      },
      {
        title: "Hosting with no server doing work",
        body: "The site serves as plain files from Cloudflare with nothing computing a page per visit, which is the fastest and the least breakable shape a site like this can have. Their existing Google Ads tag came across and kept firing through the move, so the campaigns pointing at the site never noticed it had changed hands.",
      },
      {
        title: "Made quick on a phone",
        body: "Every photograph got smaller modern versions written alongside it, sized against the space it actually fills rather than a guess, and the originals were left untouched so the old addresses keep answering. A product page that used to cost a phone 5.8MB now costs it around a fifth of a megabyte.",
      },
    ],
    design:
      "The old site was the theme they bought. The new one is a dark editorial showroom: near black and graphite with a single gold accent, their own project photography at full width, and diagonal seams between sections rather than a flat change of colour. Specifications are set as spec sheet rows keyed by the word that matters, pricing or hardware or sizing, because that is how a supplier's information is actually read.",
    stats: [
      { value: "172 / 172", label: "old image addresses still answering after the host change" },
      { value: "5.8MB → 0.2MB", label: "what a product page costs a phone after our image pass" },
      { value: "812 / 812", label: "responsive checks passing across browsers and screen sizes" },
    ],
    result:
      "westro.ca runs on files now, with no old host behind it and no server doing work on each visit. Seven product lines each have a page that loads immediately on a phone, the company's email never dropped a message on the way across, and the enquiry form reaches their sales inbox directly instead of hoping the visitor has a mail app.",
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}

/** A review as a case study should show it: verbatim words, project's label. */
export type CaseReview = Testimonial & { displayAuthor: string };

/**
 * This project's client review, if the client left one. `displayAuthor` is
 * what the page prints; `author` stays the name the review is signed with on
 * Google, so the two never silently drift apart.
 */
export function getCaseReview(cs: CaseStudy): CaseReview | undefined {
  if (!cs.reviewAuthor) return undefined;
  const t = getTestimonialByAuthor(cs.reviewAuthor);
  if (!t) return undefined;
  return { ...t, displayAuthor: cs.reviewAuthorAs ?? t.author };
}

/**
 * The case study a reviewer is the client of, for the "See their site" link on
 * /reviews. Returns undefined for the friends and family who reviewed us
 * without ever having a site built, which is most of the list.
 */
export function getCaseForAuthor(author: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.reviewAuthor === author);
}
