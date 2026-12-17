import { FUNDING_SEED } from "@/lib/funding-seed";
import { DSO_VENUES } from "@/lib/dso-venues";
import { BLOG_POSTS, CEO_BIO_PARAGRAPHS, CEO_NAME, CEO_TAGLINE, PORTFOLIO_URL } from "@/lib/portfolio";
import { PUBLIC_MEMBERSHIP_PLANS, TIER_DETAILS, TIER_ORDER } from "@/lib/membership-plans";
import type { SearchDoc } from "@/lib/search";

function doc(
  id: string,
  href: string,
  title: string,
  category: SearchDoc["category"],
  body: string,
  kind = "page"
): SearchDoc {
  return { id, href, title, category, body, kind };
}

const PAGE_DOCS: SearchDoc[] = [
  doc(
    "page-home",
    "/",
    "Home",
    "Pages",
    "Spector Studios training career development. The film industry platform for creators. Build your profile, complete training, and connect with opportunities. Creation through collaboration, where no artist stands alone. Talent Pool, workshops, points, featured creators, Locked In, YES AND. Easy Read dyslexia friendly reading mode."
  ),
  doc(
    "page-about",
    "/about",
    "About us",
    "Pages",
    [
      "About Spector Studios and the CEO. Creation Through Collaboration.",
      "We empower talent, sponsors, and organizations in the film industry.",
      CEO_NAME,
      CEO_TAGLINE,
      ...CEO_BIO_PARAGRAPHS,
      "Portfolio",
      PORTFOLIO_URL,
    ].join(" ")
  ),
  doc(
    "page-training",
    "/training",
    "Training",
    "Training",
    "Training modules, certifications, and partner courses. AODA free online training. Actsafe Motion Picture Safety for Supervisors. Financial Literacy in Film and TV. Directing. Producing. 1st Assistant Director. Production design. Editing. Cinematography. Watch videos and earn points."
  ),
  doc(
    "page-workshops",
    "/workshops",
    "Workshops",
    "Workshops",
    "Winter 2026 workshop series alternating Saturdays and Sundays 1:00 to 2:00 PM local from January 10 to March 15. Money Survival Kit, Get Paid Right, Crew-Ready, client work, creator income, office hours, script to budget, grants and pitch lab. Ten dollars CAD each, sixty spots. Sign up on the workshops page. Past fast film workshops Locked In and YES AND. Opt in with your email to hear when a new workshop is announced."
  ),
  doc(
    "page-locked-in",
    "/workshops/locked-in",
    "Locked In",
    "Workshops",
    "Locked In was our 24 hour fast film workshop. Script development, production design, cinematography, editing, directing, and 1st Assistant Director in one production day. Spector Studios production by Riley Spector and Dvonté Atsonglo. Streaming on CGP Spotlight."
  ),
  doc(
    "page-yes-and",
    "/workshops/yes-and",
    "YES AND...",
    "Workshops",
    "YES AND... was our 48 hour fast film workshop. Day one production, camera, and directing. Day two editing session. Running a set and finishing a short."
  ),
  doc(
    "page-resources",
    "/resources",
    "Industry Safety Resource Hub",
    "Resources",
    "Official reporting channels for on set safety, unions, harassment, permits, and accessibility. Spector Studios does not investigate complaints."
  ),
  doc(
    "page-funding",
    "/funding",
    "Funding Finder",
    "Funding",
    "Canadian film grants, funds, tax credits, labs, and residencies. Anyone can browse. Approved members can save listings and see deadline countdowns."
  ),
  doc(
    "page-directory",
    "/directory",
    "Member Directory",
    "Directory",
    "Searchable crew directory sorted by points. Filter by role. Talent Pool of approved members."
  ),
  doc(
    "page-jobs",
    "/jobs",
    "Jobs",
    "Jobs",
    "Open production jobs posted by Industry / Company members. Anyone can read listings."
  ),
  doc(
    "page-equipment",
    "/equipment-vendors",
    "Equipment and Vendors",
    "Equipment",
    "List gear you own, browse member rentals, vendors, and production partners. Camera, lighting, sound, grip, electric. Accessibility kits coming soon. Spector Studios company listing."
  ),
  doc(
    "page-blog",
    "/blog",
    "Blog",
    "Blog",
    "Articles by Riley Spector on film production, networking, funding, and charitable storytelling."
  ),
  doc(
    "page-community",
    "/community",
    "Community",
    "Pages",
    "News, conversation, and resources. Blog, Facebook group, video hub, and discussions. AODA and Actsafe training are on Resources."
  ),
  doc(
    "page-hours",
    "/hours",
    "Call Sheets and Hours",
    "Pages",
    "Upload a signed call sheet with every hours entry. Hours cannot be submitted without one. An admin verifies them before they count on your profile. Each verified hour is 1 point. Approved members can use this tracker."
  ),
  ...(PUBLIC_MEMBERSHIP_PLANS
    ? [
        doc(
          "page-payment",
          "/payment",
          "Payment Tiers",
          "Pages",
          [
            "Membership Tiers and pricing.",
            ...TIER_ORDER.flatMap((id) => {
              const tier = TIER_DETAILS[id];
              return [tier.pageTitle, tier.name, tier.subtitle, ...tier.features];
            }),
          ].join(" ")
        ),
      ]
    : []),
  doc(
    "page-partners",
    "/partners",
    "Partners",
    "Partners",
    "Film organizations, charities needing media, and industry partners. Guilds, associations, rentals, post houses, festivals, and employers."
  ),
  doc(
    "page-contact",
    "/contact",
    "Contact us",
    "Pages",
    "Contact us form. The public way to reach Spector Studios. Include your email so we can reply."
  ),
  doc(
    "page-donate",
    "/donate",
    "Donate",
    "Pages",
    "Support training, workshops, and accessible production. Gifts help keep programs open for crew and cast."
  ),
  doc(
    "page-venue-map",
    "/venue-map",
    "Venue map",
    "Venues",
    "Screening and production venues with accessibility features, listed by the Disability Screen Office DSO ORPHE."
  ),
  doc(
    "page-privacy",
    "/privacy",
    "Privacy policy",
    "Pages",
    "How Spector Studios collects, uses, and protects information for training, directory, contact, and course enrollment. For adults 18 and over, not for children under 18. Reach us through the Contact us form."
  ),
  doc(
    "page-terms",
    "/terms",
    "Terms and Conditions",
    "Pages",
    "Membership, conduct, equipment rentals, payments, and governing law for the Spector Studios platform. You must be 18 or older. Reach us through the Contact us form."
  ),
  doc(
    "page-login",
    "/login",
    "Log in",
    "Pages",
    "Sign in to your Spector Studios account."
  ),
  doc(
    "page-signup",
    "/signup",
    "Sign up",
    "Pages",
    "Create a Spector Studios account and join the platform. Agree to the terms and confirm you are 18 or older."
  ),
];

const TRAINING_DOCS: SearchDoc[] = [
  doc(
    "training-aoda",
    "/training",
    "AODA free online training",
    "Training",
    "Accessibility training for Ontario. Complete on AODA, then upload your certificate for admin approval."
  ),
  doc(
    "training-actsafe",
    "/training",
    "Actsafe: Motion Picture Safety for Supervisors",
    "Training",
    "Workplace safety for motion picture supervisors. Partner certification through Actsafe."
  ),
  doc(
    "training-finance",
    "/training",
    "Financial Literacy in Film and TV",
    "Training",
    "Budgets, rates, invoices, and how money moves on a production. Coming soon."
  ),
  doc("training-directing", "/training", "Directing", "Training", "Working with cast and crew, blocking, and running a set. Coming soon."),
  doc("training-producing", "/training", "Producing", "Training", "Development, scheduling, and getting a shoot from plan to wrap. Coming soon."),
  doc(
    "training-first-ad",
    "/training",
    "1st Assistant Director",
    "Training",
    "Call sheets, run of day, and keeping the floor on time. Coming soon."
  ),
  doc("training-pd", "/training", "Production design", "Training", "Sets, props, and the look of the world on screen. Coming soon."),
  doc("training-editing", "/training", "Editing", "Training", "Assembly, pacing, and finishing a cut. Coming soon."),
  doc("training-camera", "/training", "Cinematography", "Training", "Camera, lighting, and covering a scene. Coming soon."),
];

const RESOURCE_DOCS: SearchDoc[] = [
  ["Production management", "Report safety concerns to the 1st Assistant Director, Production Manager, or designated safety officer on the call sheet."],
  ["Intimacy coordinator", "For issues regarding intimate scenes, contact the assigned intimacy coordinator."],
  ["Right to refuse work", "In Ontario, workers have the right to refuse work they believe is unsafe."],
  ["ACTRA", "Contact your Business Representative or OSLO On Set Liaison Officer for performers."],
  ["HAVEN Helpline", "Emergency and harassment helpline. Call 1 855 201 7823 or use HAVEN Online reporting."],
  ["IATSE Safety Hotline", "844 422 9273 for camera and crafts."],
  ["SAG-AFTRA safety hotline", "24 hour hotline 844 SAFER SET."],
  ["Ontario Ministry of Labour", "Health and Safety Contact Centre 1 877 202 0008."],
  ["WorkSafeBC and Actsafe", "British Columbia workplace safety and Actsafe Safety Association."],
  ["FilmSafety.ca", "Ontario film industry safety guidelines and contacts."],
  ["Telefilm Canada complaints", "For productions receiving funding, report to legal at telefilm.ca."],
  ["Time's Up Legal Defense Fund", "Legal support regarding sexual harassment."],
  ["Women in Film", "Support and reporting contacts."],
  ["RAINN", "Rape, Abuse and Incest National Network."],
  ["Toronto film permits", "Film permitting and complaints for Toronto. FilmPal portal."],
  ["Montreal film office", "Bureau du cinéma et de la télévision de Montréal."],
  ["CBSC", "Canadian Broadcast Standards Council for inappropriate content on private TV and radio."],
  ["CRTC", "Complaints regarding TV services that cannot be resolved with the provider."],
].map(([title, body], index) =>
  doc(`resource-${index}`, "/resources", title, "Resources", body, "resource")
);

const PARTNER_DOCS: SearchDoc[] = [
  doc(
    "partners-orgs",
    "/partners",
    "Film organizations",
    "Partners",
    "Guilds, associations, and regional film bodies that support training, safety, and crew development."
  ),
  doc(
    "partners-charities",
    "/partners",
    "Charities needing media",
    "Partners",
    "Non profits and community groups looking for production help, storytelling, or donated media capacity."
  ),
  doc(
    "partners-industry",
    "/partners",
    "Industry partners",
    "Partners",
    "Rentals, post houses, festivals, streamers, and employers who want access to trained talent."
  ),
];

export function buildStaticDocuments(): SearchDoc[] {
  const funding = FUNDING_SEED.filter((row) => !row.archived).map((row) =>
    doc(
      `funding-${row.slug}`,
      `/funding/${row.slug}`,
      row.title,
      "Funding",
      [row.funder, row.opportunity_type, row.region, row.career_stage, row.amount_label, row.description, row.eligibility].join(" "),
      "funding"
    )
  );

  const blog = BLOG_POSTS.map((post) =>
    doc(`blog-${post.slug}`, `/blog/${post.slug}`, post.title, "Blog", [post.author, post.dateLabel, ...post.paragraphs].join(" "), "blog")
  );

  const venues = DSO_VENUES.map((venue) =>
    doc(
      `venue-${venue.id}`,
      "/venue-map",
      venue.name,
      "Venues",
      [
        venue.address,
        venue.kinds.join(" "),
        venue.additional,
        ...venue.features.flatMap((group) => [group.group, ...group.items]),
      ]
        .filter(Boolean)
        .join(" "),
      "venue"
    )
  );

  return [...PAGE_DOCS, ...TRAINING_DOCS, ...RESOURCE_DOCS, ...PARTNER_DOCS, ...funding, ...blog, ...venues];
}
