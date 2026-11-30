import type { Metadata } from "next";
import { EnquiryForm } from "@/components/contact/enquiry-form";
import { pageMetadata } from "@/lib/seo";
import { ContentPanel } from "@/components/layout/content-panel";
import { companyConfig, companyEmail } from "@/data/config";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Contact Apex Innovate FZE LLC for business enquiries, partnerships and new projects by email or WhatsApp in the UAE or Lebanon.",
  path: "/contact",
});

const contacts = [
  {
    location: "United Arab Emirates",
    number: "+971 58 674 9577",
    href: companyConfig.links.whatsapp,
  },
  {
    location: "Lebanon",
    number: "+961 76 713 497",
    href: companyConfig.links.whatsappLebanon,
  },
];

export default function ContactPage() {
  return (
    <ContentPanel sectionId="contact" title="Discuss your project.">
      <p className="apx-contact-intro">
        Share your project objectives, business requirements or partnership enquiry.
      </p>
      <EnquiryForm />
      <h2 className="apx-contact-methods-heading">Other ways to connect</h2>
      <div className="apx-contact-grid">
        <a className="apx-contact-card" href={companyConfig.links.email}>
          <span className="apx-contact-label">Business enquiries</span>
          <span className="apx-contact-name">Email</span>
          <span className="apx-contact-detail">{companyEmail}</span>
          <span className="apx-contact-action">
            <span className="apx-contact-action-desktop">Send an email</span><span className="apx-contact-action-mobile">Email</span> <span aria-hidden="true">↗</span>
          </span>
        </a>
        {contacts.map((contact) => (
          <a
            key={contact.location}
            className="apx-contact-card"
            href={contact.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="apx-contact-label">{contact.location}</span>
            <span className="apx-contact-name">WhatsApp</span>
            <span className="apx-contact-detail">{contact.number}</span>
            <span className="apx-contact-action">
              <span className="apx-contact-action-desktop">Send a message</span><span className="apx-contact-action-mobile">WhatsApp</span> <span aria-hidden="true">↗</span>
            </span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      </div>
    </ContentPanel>
  );
}
