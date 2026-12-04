import type { IconName } from "@/components/ui/Icon";

export const BRAND = {
  name: "BloomBiz",
  tagline: "Connect Smart. Grow Together.",
  email: "support@bloombiz.in",
};

export interface NavItem {
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Platform", href: "#capabilities" },
  { label: "How it works", href: "#how-it-works" },
  { label: "BLOOM AI", href: "#bloom-ai" },
  { label: "Categories", href: "#categories" },
  { label: "Join", href: "#/register" },
];

export const PROBLEM_POINTS = [
  {
    title: "The right partner is hard to find",
    body: "A supplier two cities away or a consultant one referral removed could solve your problem this quarter. Without a shared place to look, you never learn they exist.",
  },
  {
    title: "Introductions rarely land",
    body: "Warm introductions depend on who happens to know whom. Most are forgotten within a week, and the best opportunities stall in someone's inbox.",
  },
  {
    title: "Good leads slip through the gaps",
    body: "Enquiries arrive by phone, chat and email. Without one record of who asked what and when, follow-ups are late and relationships cool.",
  },
];

export interface Capability {
  id: string;
  icon: IconName;
  title: string;
  body: string;
}

export const CAPABILITIES: Capability[] = [
  {
    id: "discovery",
    icon: "discover",
    title: "Intelligent Discovery",
    body: "Search by what a business actually does, where it operates and what it needs. Verified profiles show capabilities, certifications and recent collaborations in one view.",
  },
  {
    id: "matching",
    icon: "match",
    title: "Smart Matching",
    body: "BloomBiz compares your goals with the offers and needs of other members, then suggests partners worth a conversation, with the reasons spelled out.",
  },
  {
    id: "referrals",
    icon: "referral",
    title: "AI Referrals",
    body: "When someone in your network needs what you do, or you need what they do, BloomBiz drafts the introduction and tracks it until both sides respond.",
  },
  {
    id: "connections",
    icon: "connection",
    title: "Business Connections",
    body: "Keep every relationship in one place: who introduced you, what you discussed, and which shared contacts could open the next door.",
  },
  {
    id: "leads",
    icon: "leads",
    title: "Lead Management",
    body: "Capture enquiries from every channel, assign an owner, set follow-up reminders and see what each connection has contributed over time.",
  },
  {
    id: "bloom-ai",
    icon: "spark",
    title: "BLOOM AI",
    body: "An assistant that knows your profile and network. Ask it who to meet, what to say and when to follow up, and it prepares the next step.",
  },
];

export interface Step {
  title: string;
  body: string;
}

export const STEPS: Step[] = [
  {
    title: "Build your profile",
    body: "Describe what you offer, what you are looking for and the markets you serve. It takes about ten minutes.",
  },
  {
    title: "Discover your market",
    body: "Browse verified businesses and service providers by category, location and capability.",
  },
  {
    title: "Review your matches",
    body: "Each suggestion explains why it fits, so you can decide whom to approach first.",
  },
  {
    title: "Connect and refer",
    body: "Send a request, accept an introduction or refer a peer. Every step is recorded in your network.",
  },
  {
    title: "Manage and grow",
    body: "Track leads, schedule follow-ups and see which relationships are turning into work.",
  },
];

export interface ChatTurn {
  from: "member" | "bloom";
  text: string;
}

export const BLOOM_DEMO_NOTE =
  "Illustrative preview — sample conversation showing how BLOOM AI matches verified profiles.";

export const BLOOM_CONVERSATION: ChatTurn[] = [
  {
    from: "member",
    text: "We make compostable food packaging in Pune. Who should I meet before the festival season?",
  },
  {
    from: "bloom",
    text: "Three members stand out. Coastline Cold Chain ships chilled goods across Maharashtra and has asked for sustainable packaging twice this month. Two sweet-box makers in Nashik are also expanding.",
  },
  {
    from: "member",
    text: "Introduce me to Coastline.",
  },
  {
    from: "bloom",
    text: "Drafted. I included your food-safety certificate and a sample lead time. I will remind you on Friday if they have not replied.",
  },
];

export const BLOOM_CAPABILITIES = [
  "Suggests who to meet, with reasons",
  "Drafts introductions and follow-ups for your review",
  "Summarises your network activity each week",
  "Never contacts anyone without your approval",
];

export interface Category {
  id: string;
  name: string;
  detail: string;
  subcategories: string[];
}

export const CATEGORIES: Category[] = [
  {
    id: "manufacturing-supply",
    name: "Manufacturing and Supply",
    detail: "Components, raw materials and contract production for growing brands.",
    subcategories: [
      "Packing Materials",
      "Tiles & Ceramics",
      "Footwear",
      "Precision Components",
      "Textiles & Apparel",
    ],
  },
  {
    id: "logistics-distribution",
    name: "Logistics and Distribution",
    detail: "Moving goods reliably, from first mile to the customer's door.",
    subcategories: [
      "Courier Services",
      "Packers & Movers",
      "Commercial Transport",
      "Cold-Chain Carriers",
      "Warehousing",
    ],
  },
  {
    id: "professional-services",
    name: "Professional Services",
    detail: "Specialists who keep a business compliant, funded and well advised.",
    subcategories: [
      "Chartered Accountants",
      "Corporate Lawyers",
      "Tax & GST Consultants",
      "HR & Recruitment",
      "Insurance Advisors",
    ],
  },
  {
    id: "technology-software",
    name: "Technology and Software",
    detail: "Teams that build, integrate and secure the systems a business runs on.",
    subcategories: [
      "Web & App Development",
      "ERP & CRM Integrators",
      "IT Infrastructure",
      "Cybersecurity",
      "Data & AI Solutions",
    ],
  },
  {
    id: "marketing-creative",
    name: "Marketing and Creative",
    detail: "Brand, content and performance partners for every stage of growth.",
    subcategories: [
      "Digital Marketing",
      "Brand & Graphic Design",
      "Video Production",
      "Printing & Signage",
      "Events & Exhibitions",
    ],
  },
  {
    id: "food-hospitality",
    name: "Food and Hospitality",
    detail: "Producers, caterers, venues and the equipment that supports them.",
    subcategories: [
      "Corporate Catering",
      "Food & Beverage Producers",
      "Restaurants & Cloud Kitchens",
      "Banquets & Event Venues",
      "Commercial Kitchen Equipment",
    ],
  },
  {
    id: "construction-real-estate",
    name: "Construction and Real Estate",
    detail: "Builders, designers and suppliers for commercial and industrial spaces.",
    subcategories: [
      "Civil Contractors",
      "Architects & Interior Designers",
      "Building Materials",
      "Commercial Real Estate",
      "Facility Management",
    ],
  },
  {
    id: "health-wellness",
    name: "Health and Wellness",
    detail: "Clinics, diagnostics and specialists serving businesses and their people.",
    subcategories: [
      "Physiotherapy",
      "Pharmacy",
      "Diagnostic Centre",
      "Dermatologist",
      "Dental & Specialty Clinics",
    ],
  },
  {
    id: "education-training",
    name: "Education and Training",
    detail: "Corporate learning and certification for teams that need new skills.",
    subcategories: [
      "Corporate & Leadership Training",
      "Technical & IT Training",
      "Skill Development Institutes",
      "Coaching & EdTech",
      "Certification Bodies",
    ],
  },
  {
    id: "energy-sustainability",
    name: "Energy and Sustainability",
    detail: "Partners that cut energy costs and help businesses meet their targets.",
    subcategories: [
      "Rooftop Solar Installers",
      "Electrical Contractors",
      "Waste Management & Recycling",
      "Water Treatment",
      "Energy Auditors",
    ],
  },
];

export const SECTOR_SUBCATEGORIES: Record<string, string[]> = Object.fromEntries(
  CATEGORIES.map((category) => [category.name, category.subcategories])
);

export const INDUSTRIES = CATEGORIES.map((category) => category.name);

export interface RegistrationPath {
  id: "business" | "provider";
  label: string;
  icon: IconName;
  headline: string;
  body: string;
  benefits: string[];
  cta: string;
}

export const REGISTRATION_PATHS: RegistrationPath[] = [
  {
    id: "business",
    label: "Business",
    icon: "building",
    headline: "For businesses looking for partners and customers",
    body: "Register your company to be found by suppliers, distributors, and buyers who match what you offer and what you need.",
    benefits: [
      "A verified company profile with your products, markets and certifications",
      "Match suggestions based on your stated goals",
      "A private workspace for leads and introductions",
    ],
    cta: "Register your business",
  },
  {
    id: "provider",
    label: "Service provider",
    icon: "handshake",
    headline: "For consultants, agencies and specialists",
    body: "List your services so growing businesses can find you at the moment they need your expertise, and refer peers you trust.",
    benefits: [
      "A profile that shows your specialisms, sectors and past engagements",
      "Introductions from members whose needs fit your practice",
      "Referral tracking so shared work is recognised on both sides",
    ],
    cta: "Register as a provider",
  },
];

export const FOOTER_COLUMNS: { title: string; links: NavItem[] }[] = [
  {
    title: "Platform",
    links: [
      { label: "Discovery", href: "#capabilities" },
      { label: "Matching", href: "#capabilities" },
      { label: "Referrals", href: "#capabilities" },
      { label: "BLOOM AI", href: "#bloom-ai" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Business categories", href: "#categories" },
      { label: "Register", href: "#/register" },
      { label: "Log in", href: "#/login" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About BloomBiz", href: "#capabilities" },
      { label: "Contact", href: `mailto:${BRAND.email}` },
      { label: "Privacy", href: "#/privacy" },
      { label: "Terms of use", href: "#/terms" },
    ],
  },
];

export const COUNTRIES = [
  "India",
  "United Arab Emirates",
  "Singapore",
  "United Kingdom",
  "United States",
  "Other",
];

export const EXPERIENCE_LEVELS = [
  "0–2 years (Entry / Junior)",
  "3–5 years (Mid-Level)",
  "6–10 years (Senior)",
  "10+ years (Principal / Consultant)",
];