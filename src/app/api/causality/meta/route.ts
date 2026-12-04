//import { notBuiltYet } from "@/lib/not-built-yet";

/**
 * ── TODO: Lane 4 — Challenge 4, "Causality Audit Service" ────────────────
 * You'll build this after Chapters 15–19. This route proves the service is
 * yours by echoing your token; see the challenge page for the wire contract
 * (the exact JSON to send and receive).
 * Until then it returns 501 so probes honestly fail.
 */
//export async function GET() {
//  return notBuiltYet(4, "Causality Audit Service");
//}

import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    service: "causality", // which decision service is answering
    specVersion: "1", // which version of the probe format it speaks
    studentToken: process.env.SITE_TOKEN, // proves this service is yours
  });
}