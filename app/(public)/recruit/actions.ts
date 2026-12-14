"use server";

import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import type { ZodError } from "zod";
import {
  applicationSchema,
  type ApplicationActionResult,
  type ApplicationField,
  type ApplicationFieldErrors,
} from "@/lib/validation/application";
import { storeApplication } from "@/lib/server/applications";

const SUCCESS_COOKIE = "bmc_recruitment_received";
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f-\u009f]/g;
const genericFailure =
  "We could not submit your application right now. Please try again shortly.";

function formText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string"
    ? value.replace(CONTROL_CHARACTERS, " ").trim()
    : "";
}

function applicationFields(formData: FormData) {
  const teamStrength = formText(formData, "teamStrength");
  return {
    gamingUsername: formText(formData, "gamingUsername"),
    efootballId: formText(formData, "efootballId"),
    contactWhatsapp: formText(formData, "contactWhatsapp"),
    contactEmail: formText(formData, "contactEmail"),
    country: formText(formData, "country"),
    competitiveLevel: formText(formData, "competitiveLevel"),
    division: formText(formData, "division"),
    teamStrength: teamStrength === "" ? undefined : Number(teamStrength),
    preferredPlaystyle: formText(formData, "preferredPlaystyle"),
    preferredFormation: formText(formData, "preferredFormation"),
    experience: formText(formData, "experience"),
    whyJoin: formText(formData, "whyJoin"),
    extraInfo: formText(formData, "extraInfo"),
    consentToContact:
      formData.get("consentToContact") === "true" ||
      formData.get("consentToContact") === "on",
  };
}

function validationErrors(error: ZodError): ApplicationFieldErrors {
  const fieldErrors: ApplicationFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string") {
      fieldErrors[field as ApplicationField] ??= issue.message;
    }
  }
  return fieldErrors;
}

function failure(message: string): ApplicationActionResult {
  return { ok: false, fieldErrors: { _form: message } };
}

async function setSuccessCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SUCCESS_COOKIE, "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60,
    path: "/recruit/thanks",
  });
}

function requestIp(requestHeaders: Headers) {
  const forwardedIp = requestHeaders
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const realIp = requestHeaders.get("x-real-ip")?.trim();
  return (
    forwardedIp ||
    realIp ||
    (process.env.NODE_ENV === "development" ? "127.0.0.1" : undefined)
  );
}

export async function submitApplication(
  formData: FormData,
): Promise<ApplicationActionResult> {
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    await setSuccessCookie();
    return { ok: true };
  }

  const salt = process.env.IP_HASH_SALT;
  if (!salt || salt.length < 32) {
    console.error("Recruitment submission requires an IP_HASH_SALT of 32+ characters.");
    return failure(genericFailure);
  }

  const parsed = applicationSchema.safeParse(applicationFields(formData));
  if (!parsed.success) {
    return { ok: false, fieldErrors: validationErrors(parsed.error) };
  }

  try {
    const ip = requestIp(await headers());
    if (!ip) {
      console.error("Recruitment submission could not determine the request IP.");
      return failure(genericFailure);
    }

    const ipHash = createHash("sha256").update(ip + salt).digest("hex");
    const result = await storeApplication(parsed.data, ipHash);

    if (!result.ok && result.reason === "rate-limited") {
      return failure(
        "You have reached the application limit. Please try again in about an hour.",
      );
    }

    if (!result.ok) {
      return failure(genericFailure);
    }

    await setSuccessCookie();
    return { ok: true };
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error("Recruitment submission failed.", { errorName });
    return failure(genericFailure);
  }
}
