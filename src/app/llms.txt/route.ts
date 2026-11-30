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
    "## Capabilities",
    "",
    ...capabilities.flatMap(([name, description, services]) => [
      "### " + name, description, ...services.map(service => "- " + service), ""
    ]),
    "## Selected projects",
    "A selection of digital platforms and products developed through our multidisciplinary capabilities.",
    ...Object.values(ventures).map(project => "- [" + project.name + "](" + project.url + "): " + project.detail),
    "",
    "## Official pages",
    "- [Company and capabilities](" + SITE_URL + "/)",
    "- [Contact](" + SITE_URL + "/contact)",
    "- [Company information and terms](" + SITE_URL + "/terms)",
    "- [Privacy notice](" + SITE_URL + "/privacy)",
    ""
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
