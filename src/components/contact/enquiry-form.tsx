"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import { capabilities, companyEmail } from "@/data/config";

export function EnquiryForm() {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    try {
      const draft = sessionStorage.getItem("apex-desk-enquiry");
      sessionStorage.removeItem("apex-desk-enquiry");
      if (draft && messageRef.current && !messageRef.current.value) messageRef.current.value = draft.slice(0, 1800);
    } catch { /* The form works without browser storage. */ }
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    sendingRef.current = true;
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) { setStatus(result.message || "Please try again or contact us at " + companyEmail + "."); return; }
      form.reset();
      setStatus("Thank you. Your enquiry has been sent.");
    } catch {
      setStatus("Delivery could not be confirmed. Please contact us at " + companyEmail + ".");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }
  return (
    <form className="apx-enquiry" onSubmit={submit}>
      <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="apx-enquiry-fields">
        <label><span className="apx-field-label">Full name <span aria-hidden="true" className="apx-required">*</span></span><input name="name" autoComplete="name" required maxLength={120} /></label>
        <label><span className="apx-field-label">Email address <span aria-hidden="true" className="apx-required">*</span></span><input name="email" type="email" autoComplete="email" required maxLength={200} /></label>
        <label>Company / organisation<input name="company" autoComplete="organization" maxLength={150} /></label>
        <label>Phone number (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
        <label className="apx-enquiry-wide"><span className="apx-field-label">Area of interest <span aria-hidden="true" className="apx-required">*</span></span><select name="service" required defaultValue=""><option value="" disabled>Select a capability</option>{capabilities.map(([name]) => <option key={name}>{name}</option>)}<option>Partnership or other enquiry</option></select></label>
        <label className="apx-enquiry-wide"><span className="apx-field-label">Project details <span aria-hidden="true" className="apx-required">*</span></span><textarea ref={messageRef} name="message" required rows={5} maxLength={1800} placeholder="Tell us about your project, objectives and expected timeline." /></label>
      </div>
      <p className="apx-enquiry-note">* Required fields. Your information is used to respond to your enquiry. Read our <a href="/privacy">Privacy Notice</a>.</p>
      <button type="submit" disabled={sending}>{sending ? "Sending…" : "Send"} <span aria-hidden="true">↗</span></button>
      <p className="apx-enquiry-note">Your enquiry is sent directly to our team.</p>
      <p className="apx-enquiry-status" role="status" aria-live="polite">{status}</p>
    </form>
  );
}
