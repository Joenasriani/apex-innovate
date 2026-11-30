"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import { capabilities, companyEmail } from "@/data/config";

export function EnquiryForm() {
  const [status, setStatus] = useState("");
  const messageRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    try {
      const draft = sessionStorage.getItem("apex-desk-enquiry");
      sessionStorage.removeItem("apex-desk-enquiry");
      if (draft && messageRef.current && !messageRef.current.value) messageRef.current.value = draft.slice(0, 1800);
    } catch { /* The form works without browser storage. */ }
  }, []);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) || "").trim();
    const subject = "Project enquiry: " + get("service");
    const body = [
      "Name: " + get("name"),
      "Email: " + get("email"),
      "Company: " + (get("company") || "Not specified"),
      "Phone: " + (get("phone") || "Not specified"),
      "Area of interest: " + get("service"),
      "Project details:",
      get("message")
    ].join("\n");
    window.location.href = "mailto:" + companyEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    setStatus("Send the prepared message from your email application to complete your enquiry.");
  }
  return (
    <form className="apx-enquiry" onSubmit={submit}>
      <div className="apx-enquiry-fields">
        <label><span className="apx-field-label">Full name <span aria-hidden="true" className="apx-required">*</span></span><input name="name" autoComplete="name" required maxLength={120} /></label>
        <label><span className="apx-field-label">Email address <span aria-hidden="true" className="apx-required">*</span></span><input name="email" type="email" autoComplete="email" required maxLength={200} /></label>
        <label>Company / organization<input name="company" autoComplete="organization" maxLength={150} /></label>
        <label>Phone number (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
        <label className="apx-enquiry-wide"><span className="apx-field-label">Area of interest <span aria-hidden="true" className="apx-required">*</span></span><select name="service" required defaultValue=""><option value="" disabled>Select a capability</option>{capabilities.map(([name]) => <option key={name}>{name}</option>)}<option>Partnership or other enquiry</option></select></label>
        <label className="apx-enquiry-wide"><span className="apx-field-label">Project details <span aria-hidden="true" className="apx-required">*</span></span><textarea ref={messageRef} name="message" required rows={5} maxLength={1800} placeholder="Tell us about your project, objectives and expected timeline." /></label>
      </div>
      <p className="apx-enquiry-note">* Required fields. Your information is used to respond to your enquiry. Read our <a href="/privacy">Privacy Notice</a>.</p>
      <button type="submit">Prepare enquiry email <span aria-hidden="true">↗</span></button>
      <p className="apx-enquiry-note">Opens your email application with your project details ready to send.</p>
      <p className="apx-enquiry-status" role="status" aria-live="polite">{status}</p>
    </form>
  );
}
