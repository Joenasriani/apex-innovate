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

/**
 * Training delivered by the founding team (May 2016 onward, before and since the company's registration).
 * Source: owner's verified training record. Present as team experience, never as company client history.
 * Owner asked for all government and company training engagements to be listed (2 December 2026).
 */
export const trainingExperience = {
  heading: "Experience across government and industry",
  label: "SINCE 2016",
  /** Names shown before "Show all"; the full list stays in the HTML for search and procurement readers. */
  visible: 6,
  lead: "Our founding team has delivered more than 100 training sessions, workshops, courses and lectures since 2016, in visual communication, multimedia production, digital media and creative technology, for government entities, companies and universities across the UAE and the region, directly and through academic partners.",
  groups: [
    {
      title: "Government teams we've trained",
      items: [
        ["Government of Dubai Media Office", "Editors, photographers and media teams"],
        ["Dubai Police", "Media Department"],
        ["Abu Dhabi Police", "Media Department"],
        ["Ministry of Interior", "Social Media Department"],
        ["Executive Office of H.H. Sheikha Jawaher bint Mohammed bin Sultan Al Qasimi", "Event producers, designers and animators"],
        ["Ministry of Culture and Knowledge Development · Abu Dhabi Culture", "National Theatre of Abu Dhabi team"],
        ["UAE Armed Forces", "Abu Dhabi Media Department"],
        ["Abu Dhabi City Municipality", "Media Production"],
        ["Sharjah Department of Housing", "Executive Media Office"],
        ["Supreme Council for Family Affairs, Sharjah", "Media Executive Office"],
        ["Holy Quran Academy in Sharjah", "Editors and media production teams"],
        ["Dubai Tourism", "Social Media Department"],
        ["DEWA", "Training"],
        ["Ministry of Foreign Affairs, Egypt", "Social media executives"],
        ["Egyptian Ministry of Culture", "Media Department"]
      ]
    },
    {
      title: "Companies & institutions we've trained",
      items: [
        ["Cartier Middle East", "Social media executives"],
        ["Emaar Properties", "Media Department"],
        ["Meraas", "Media Department"],
        ["ITP Media Group", "Executive editors"],
        ["GEMS Education", "Educators and students"],
        ["American University in Dubai", "Media workshop"],
        ["Emaar Hospitality Group", "Graphic design and production team"],
        ["The Address Hotels + Resorts", "Photography and video editing"],
        ["Vida Hotels and Resorts", "Photography and video editing"],
        ["Rove Hotels", "Social Media Department"],
        ["A.W. Rostamani", "Media Production"],
        ["Vision Valley", "Marketing Department"],
        ["The Millennium School", "Training"],
        ["Reyada Learning & Development", "Media and marketing departments"],
        ["New Media Academy", "Adobe and social media video courses"],
        ["SAE Institute Dubai & Abu Dhabi / SAE University College", "Courses, diplomas and corporate training"]
      ]
    }
  ]
} as const;
