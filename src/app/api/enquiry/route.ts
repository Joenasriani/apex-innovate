import { NextResponse } from "next/server";
import { capabilities, companyEmail } from "@/data/config";

export const runtime = "nodejs";

const fail = (message: string, status: number) => NextResponse.json({ message }, { status });
const allowedServices = new Set([...capabilities.map(([name]) => String(name)), "Partnership or other enquiry"]);

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return fail("Please submit the enquiry from our website.", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail("Please check your enquiry details.", 415);
  let data: Record<string, unknown>;
  try {
    const reader = request.body?.getReader();
    if (!reader) return fail("Please enter your enquiry details.", 400);
    const decoder = new TextDecoder();
    let raw = "", size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16384) { await reader.cancel(); return fail("Your enquiry is too long.", 413); }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fail("Please check your enquiry details.", 400);
    data = parsed;
  } catch { return fail("Please check your enquiry details.", 400); }
  const field = (key: string) => typeof data[key] === "string" ? (data[key] as string).trim() : "";
  const name = field("name"), email = field("email"), company = field("company"), phone = field("phone"), service = field("service"), message = field("message");
  if (field("website")) return fail("Please review your enquiry and try again.", 400);
  if (!name || name.length > 120 || email.length > 200 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || company.length > 150 || phone.length > 40 || !allowedServices.has(service) || !message || message.length > 1800 || /[\r\n]/.test(name + email)) return fail("Please check all required fields and try again.", 400);
  const key = process.env.RESEND_API_KEY, from = process.env.APEX_ENQUIRY_FROM;
  if (!key || !from) return fail("Please contact us directly at " + companyEmail + ".", 503);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [companyEmail], reply_to: email,
        subject: "Apex Innovate project enquiry: " + service,
        text: ["Name: " + name, "Email: " + email, "Company: " + company, "Phone: " + phone, "Area of interest: " + service, "", "Project details:", message].join("\n")
      }),
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) return fail("Your enquiry could not be sent. Please try again or contact us by email.", 502);
    const receipt = await response.json();
    if (typeof receipt.id !== "string" || !receipt.id) return fail("Delivery could not be confirmed. Please contact us by email.", 502);
    return NextResponse.json({ message: "Thank you. Your enquiry has been sent." });
  } catch { return fail("Delivery could not be confirmed. Please contact us by email.", 502); }
}
