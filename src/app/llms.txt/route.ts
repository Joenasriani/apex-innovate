import { companyPositioning, capabilities, companyEmail, approach, trainingExperience, companyConfig } from "@/data/config";
import { ventures } from "@/data/ventures";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# Apex Innovate",
    "",
    "> " + companyPositioning.description,
    "",
    "Legal name: " + companyConfig.company + ". Registered in Ajman, United Arab Emirates.",
    "Business enquiries: " + companyEmail,
    "",
    companyPositioning.introServices,
    "",
    "## Services",
    "",
    ...capabilities.flatMap(([name, description, services]) => [
      "### " + name, description, ...services.map(service => "- " + service), ""
    ]),
    "## Project delivery",
    companyPositioning.collaborationClients,
    companyPositioning.collaborationModes,
    companyPositioning.contactNote,
    "",
    "## Our approach",
    ...approach.map(([name, description]) => "- " + name + ": " + description),
    "",
    "## " + trainingExperience.heading,
    trainingExperience.lead,
    ...trainingExperience.groups.flatMap(group => [
      "### " + group.title,
      ...group.items.map(([name, detail]) => "- " + name + ": " + detail),
      ""
    ]),
    "## Our ventures",
    "Digital platforms and products we develop and run ourselves.",
    ...Object.values(ventures).map(project => "- [" + project.name + "](" + project.url + "): " + project.detail),
    "",
    "## Official pages",
    "- [Company and services](" + SITE_URL + "/)",
    "- [Contact](" + SITE_URL + "/contact)",
    "- [Company information and terms](" + SITE_URL + "/terms#company-information)",
    "- [Privacy notice](" + SITE_URL + "/privacy)",
    ""
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
