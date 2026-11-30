import { NextResponse } from "next/server";

// Direct delivery is deferred until the owner authorises activation.
export function POST() {
  return NextResponse.json({ message: "Please use the contact page to prepare your enquiry email." }, { status: 503 });
}
