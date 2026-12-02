import { companyPositioning, capabilities, companyEmail } from "@/data/config";
import { ventures } from "@/data/ventures";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# Apex Innovate",
    "",
    "> " + companyPositioning.description,
    "",
    "Legal name: Apex Innovate FZE LLC. Registered in Ajman, United Arab Emirates.",
    "Business enquiries: " + companyEmail,
    "",
    "## Services",
    "",
    ...capabilities.flatMap(([name, description, services]) => [
      "### " + name, description, ...services.map(service => "- " + service), ""
    ]),
    "## Our ventures",
    "Digital platforms and products we develop and run ourselves.",
    ...Object.values(ventures).map(project => "- [" + project.name + "](" + project.url + "): " + project.detail),
    "",
    "## Official pages",
    "- [Company and services](" + SITE_URL + "/)",
    "- [Contact](" + SITE_URL + "/contact)",
    "- [Company information and terms](" + SITE_URL + "/terms)",
    "- [Privacy notice](" + SITE_URL + "/privacy)",
    ""
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
