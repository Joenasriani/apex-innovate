import type { CompanyConfig } from "@/types";

/** Approved corporate copy shared by the homepage, SEO and handoff. Do not narrow the company to its current three showcased ventures. */
export const companyPositioning = {
  heroEyebrow: "ARTIFICIAL INTELLIGENCE & INNOVATION · UNITED ARAB EMIRATES",
  heroSubtitle: "Intelligent solutions, digital products and creative experiences for businesses.",
  description: "Apex Innovate FZE LLC is a UAE-based company bringing together artificial intelligence, innovation consultancy, software development and creative technology to help businesses develop digital products and improve their operations and customer experiences.",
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
    whatsapp: "https://wa.me/971586749577",
    whatsappLebanon: "https://wa.me/96176713497",
  },
};

export const capabilities = [["Artificial Intelligence","Integrate intelligent solutions, AI-powered applications and automation into your business."],["Innovation & Consultancy","Identify emerging opportunities, rethink existing processes and develop forward-looking strategies."],["Software & Digital Products","Transform ideas into functional applications, platforms and interactive experiences."],["Digital Commerce","Develop and enhance online business models, marketplaces and commerce experiences."],["Marketing & Communication","Strengthen brand positioning, digital presence and audience engagement."],["Creative & Digital Content","Create visual communication, multimedia content and technology-driven experiences."]] as const;
