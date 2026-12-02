import type { CompanyConfig } from "@/types";

/** Approved corporate copy shared by the homepage, SEO and handoff. Do not narrow the company to its current three showcased ventures. */
export const companyPositioning = {
  heroEyebrow: "ARTIFICIAL INTELLIGENCE & INNOVATION · UNITED ARAB EMIRATES",
  heroSubtitle: "AI, software, consultancy and creative technology for businesses and organisations.",
  description: "Apex Innovate is a UAE-based artificial intelligence, innovation and creative technology company.",
  /** Commercial availability: commissions, consultancy and partner delivery (owner-approved 2 December 2026). */
  introServices: "We provide consultancy, development and creative production services, transforming business requirements into intelligent systems, digital products and engaging experiences.",
  collaborationHeading: "Your partner in project delivery.",
  collaborationClients: "We collaborate with businesses, startups, enterprises, creative teams and research institutions across industries.",
  collaborationModes: "We take on independent project commissions and join agencies and technology partners as a specialist on their projects, across strategy, design, development and implementation.",
  contactNote: "Connect with us for project commissions, consultancy, proposals and partnerships.",
} as const;

export const siteConfig = {
  title: "Apex Innovate",
  titleTemplate: "%s | Apex Innovate",
  description:
    companyPositioning.description,
  url: "https://apexinnovate.ae",
} as const;

export const companyEmail = "connect@apexinnovate.ae";

export const companyConfig: CompanyConfig = {
  company: "Apex Innovate FZE LLC",
  links: {
    email: `mailto:${companyEmail}`,
    whatsapp: "https://wa.me/971586749577?text=Hi%20Apex%2C%20I'd%20like%20to%20discuss%20a%20project.",
    whatsappLebanon: "https://wa.me/96176713497?text=Hi%20Apex%2C%20I'd%20like%20to%20discuss%20a%20project.",
  },
};

export const capabilities = [
  [
    "Artificial Intelligence & Automation",
    "Harness artificial intelligence to improve business operations, enhance decision-making and create new possibilities.",
    [
      "AI-powered applications and intelligent systems",
      "AI agents and workflow automation",
      "Generative AI solutions",
      "AI integration and implementation",
      "Intelligent business tools"
    ]
  ],
  [
    "Innovation & Strategic Consultancy",
    "Explore emerging technologies, identify opportunities and develop strategies for business evolution.",
    [
      "AI adoption and innovation strategy",
      "Technology research and assessment",
      "Business transformation advisory",
      "Concept development and feasibility exploration",
      "Product and opportunity discovery"
    ]
  ],
  [
    "Software & Product Development",
    "Transform ideas and business requirements into functional digital products, platforms and applications.",
    [
      "Web platforms and applications",
      "Custom software solutions",
      "Digital product development",
      "Interactive prototypes",
      "SaaS platforms and business tools",
      "User experience and interface design",
      "Search engine optimisation (SEO) and AI search discoverability",
      "Website analytics and performance optimisation"
    ]
  ],
  [
    "Creative Technology & Digital Experiences",
    "Connect creativity with technology to develop engaging digital experiences and content.",
    [
      "Interactive and immersive experiences",
      "Virtual and augmented reality",
      "3D design and visualisation",
      "Animation and multimedia",
      "AI-assisted creative production",
      "Digital content development",
      "Interactive games and gamification",
      "AI-assisted video production"
    ]
  ],
  [
    "Digital Commerce",
    "Develop digital commerce experiences that connect businesses, products and customers.",
    [
      "E-commerce platforms",
      "Digital marketplaces",
      "Online business development",
      "Product discovery experiences",
      "Digital customer journeys",
      "Commerce technology integration"
    ]
  ],
  [
    "Marketing & Brand Communication",
    "Strengthen how businesses communicate, position themselves and engage with their audiences.",
    [
      "Brand strategy and positioning",
      "Creative direction",
      "Advertising concepts and campaigns",
      "Digital marketing strategy",
      "Social media marketing",
      "AI-assisted content workflows",
      "AI-assisted creator-style content",
      "Social media publishing automation"
    ]
  ]
] as const;

export const approach = [
  [
    "Discover",
    "Identify business objectives, operational requirements and opportunities to produce a focused project brief."
  ],
  [
    "Define",
    "Define the solution, technical approach, deliverables and agreed project scope."
  ],
  [
    "Develop",
    "Design, build and test the agreed product, system, prototype or experience."
  ],
  [
    "Evolve",
    "Evaluate results, incorporate feedback and agree on improvements and next steps."
  ]
] as const;

export const corporateDetails = {
  registrationNumber: "262207559888",
  registrationDate: "3 December 2025",
  authority: "Ajman NuVentures Centre Free Zone",
  decree: "Amiri Decree No. 15 of 2023",
  address: "CWS-1V-223377, 26th Floor, Amber Gem Tower, Ajman, United Arab Emirates",
} as const;
