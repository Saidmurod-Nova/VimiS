import { NextRequest, NextResponse } from "next/server";
import { resolveMx, resolve4, resolve6 } from "node:dns/promises";

export const runtime = "nodejs";

const DOMAIN_LABEL =
  /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const domain =
      typeof body?.domain === "string" ? body.domain.trim().toLowerCase() : "";

    if (
      !domain ||
      domain.length > 253 ||
      !domain.includes(".") ||
      !domain.split(".").every(
        (label: string) => label.length <= 63 && DOMAIN_LABEL.test(label),
      )
    ) {
      return NextResponse.json(
        { valid: false, reason: "invalid_domain" },
        { status: 400 },
      );
    }

    // An MX record is the normal way to receive email. If no MX record
    // exists, SMTP permits address-record fallback for the domain.
    try {
      const mxRecords = await resolveMx(domain);
      if (mxRecords.length > 0) {
        return NextResponse.json({ valid: true, method: "mx" });
      }
    } catch {
      // Try A/AAAA fallback below; DNS errors are handled there.
    }

    const addressChecks = await Promise.allSettled([
      resolve4(domain),
      resolve6(domain),
    ]);
    const hasAddressRecord = addressChecks.some(
      (result) => result.status === "fulfilled" && result.value.length > 0,
    );

    if (hasAddressRecord) {
      return NextResponse.json({ valid: true, method: "address" });
    }

    return NextResponse.json(
      { valid: false, reason: "no_mail_route" },
      { status: 422 },
    );
  } catch {
    return NextResponse.json(
      { valid: false, reason: "validation_unavailable" },
      { status: 503 },
    );
  }
}
