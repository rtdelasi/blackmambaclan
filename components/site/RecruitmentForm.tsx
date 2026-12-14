"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { submitApplication } from "@/app/(public)/recruit/actions";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  APPLICATION_PLAYSTYLES,
  applicationSchema,
  COMPETITIVE_LEVELS,
  type ApplicationData,
  type ApplicationField,
  type ApplicationInput,
} from "@/lib/validation/application";

const STEPS = [
  { label: "Identity", title: "Your identity" },
  { label: "Competitive profile", title: "Your competitive profile" },
  { label: "Story", title: "Your story" },
  { label: "Review", title: "Review your application" },
] as const;

const STEP_FIELDS: ApplicationField[][] = [
  [
    "gamingUsername",
    "efootballId",
    "contactWhatsapp",
    "contactEmail",
    "country",
  ],
  [
    "competitiveLevel",
    "division",
    "teamStrength",
    "preferredPlaystyle",
    "preferredFormation",
  ],
  ["experience", "whyJoin", "extraInfo", "consentToContact"],
];

const STEP_BY_FIELD: Record<ApplicationField, number> = {
  gamingUsername: 0,
  efootballId: 0,
  contactWhatsapp: 0,
  contactEmail: 0,
  country: 0,
  competitiveLevel: 1,
  division: 1,
  teamStrength: 1,
  preferredPlaystyle: 1,
  preferredFormation: 1,
  experience: 2,
  whyJoin: 2,
  extraInfo: 2,
  consentToContact: 2,
};

function titleCase(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function characterCount(value: string | undefined) {
  return Array.from(value ?? "").length;
}

export function RecruitmentForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [formError, setFormError] = useState<string>();
  const pendingFocusRef = useRef<ApplicationField | undefined>(undefined);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const {
    control,
    formState,
    getValues,
    handleSubmit,
    register,
    setError,
    setFocus,
    trigger,
  } = useForm<ApplicationInput, unknown, ApplicationData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      gamingUsername: "",
      efootballId: "",
      contactWhatsapp: "",
      contactEmail: "",
      country: "",
      competitiveLevel: "",
      division: "",
      teamStrength: undefined,
      preferredPlaystyle: "",
      preferredFormation: "",
      experience: "",
      whyJoin: "",
      extraInfo: "",
      consentToContact: false,
    },
    shouldFocusError: true,
  });

  const experience = useWatch({ control, name: "experience" });
  const whyJoin = useWatch({ control, name: "whyJoin" });
  const extraInfo = useWatch({ control, name: "extraInfo" });
  const fieldError = (field: ApplicationField) =>
    formState.errors[field]?.message;

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (pendingFocusRef.current) {
      setFocus(pendingFocusRef.current);
      pendingFocusRef.current = undefined;
    }
  }, [setFocus, step]);

  async function goNext() {
    setFormError(undefined);
    if (step >= 3) {
      return;
    }

    const valid = await trigger(STEP_FIELDS[step], { shouldFocus: true });
    if (valid) {
      setStep((current) => current + 1);
    }
  }

  function goBack() {
    setFormError(undefined);
    setStep((current) => Math.max(0, current - 1));
  }

  async function onValid(data: ApplicationData, honeypot: string) {
    setFormError(undefined);
    const formData = new FormData();

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        formData.set(key, String(value));
      }
    }
    formData.set("website", honeypot);

    let result;
    try {
      result = await submitApplication(formData);
    } catch {
      setFormError(
        "We could not submit your application right now. Please try again.",
      );
      return;
    }

    if (result.ok) {
      router.replace("/recruit/thanks");
      router.refresh();
      return;
    }

    const fieldEntries = Object.entries(result.fieldErrors).filter(
      ([field, message]) => field !== "_form" && Boolean(message),
    );

    for (const [field, message] of fieldEntries) {
      setError(field as ApplicationField, {
        type: "server",
        message,
      });
    }

    const firstField = fieldEntries[0]?.[0] as ApplicationField | undefined;
    if (firstField) {
      setStep(STEP_BY_FIELD[firstField]);
      pendingFocusRef.current = firstField;
    } else {
      setFormError(
        result.fieldErrors._form ??
          "We could not submit your application right now. Please try again.",
      );
    }
  }

  function onFormSubmit(event: FormEvent<HTMLFormElement>) {
    if (step < 3) {
      event.preventDefault();
      void goNext();
      return;
    }

    const honeypotInput = event.currentTarget.elements.namedItem("website");
    const honeypot =
      honeypotInput instanceof HTMLInputElement ? honeypotInput.value : "";
    void handleSubmit((data) => onValid(data, honeypot))(event);
  }

  const values = getValues();

  return (
    <Card variant="elevated" className="mx-auto max-w-4xl">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle>Clan application</CardTitle>
          <span
            aria-live="polite"
            className="font-mono text-xs uppercase tracking-wider text-muted"
          >
            {step < 3 ? `Step ${step + 1} of 3` : "Final review"}
          </span>
        </div>
        <ol
          aria-label="Three-step application progress"
          className="mt-5 grid grid-cols-3 gap-2"
        >
          {STEPS.slice(0, 3).map((item, index) => {
            const isCurrent = step === index;
            const isComplete = step > index;
            return (
              <li key={item.label}>
                <div
                  aria-current={isCurrent ? "step" : undefined}
                  className={`h-1 rounded-full ${
                    isCurrent || isComplete ? "bg-white" : "bg-surface-3"
                  }`}
                />
                <span
                  className={`mt-2 block text-[10px] leading-tight sm:text-xs ${
                    isCurrent ? "text-white" : "text-muted"
                  }`}
                >
                  {item.label}
                </span>
                {isCurrent && (
                  <span className="sr-only">Current step</span>
                )}
              </li>
            );
          })}
        </ol>
      </CardHeader>

      <CardContent>
        {formError && (
          <p
            className="mb-5 rounded-md border border-danger-border bg-danger-bg p-3 text-sm text-danger"
            role="alert"
          >
            {formError}
          </p>
        )}

        <form
          noValidate
          onSubmit={onFormSubmit}
          aria-labelledby="application-step-heading"
        >
          <div
            aria-hidden="true"
            className="absolute -left-[10000px] h-px w-px overflow-hidden"
          >
            <label htmlFor="website">Leave this field empty</label>
            <input
              autoComplete="off"
              id="website"
              name="website"
              tabIndex={-1}
              type="text"
            />
          </div>

          <fieldset disabled={formState.isSubmitting} className="min-w-0">
            <h2
              ref={headingRef}
              id="application-step-heading"
              tabIndex={-1}
              className="type-h3 mb-5 text-white focus:outline-none"
            >
              {STEPS[step].title}
            </h2>

            {step === 0 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  {...register("gamingUsername")}
                  autoComplete="off"
                  error={fieldError("gamingUsername")}
                  id="gamingUsername"
                  label="Gaming username"
                  required
                />
                <Input
                  {...register("efootballId")}
                  autoComplete="off"
                  error={fieldError("efootballId")}
                  id="efootballId"
                  label="eFootball ID"
                  hint="Optional. Only used to identify your game account."
                />
                <Input
                  {...register("contactWhatsapp")}
                  autoComplete="tel"
                  error={fieldError("contactWhatsapp")}
                  id="contactWhatsapp"
                  inputMode="tel"
                  label="WhatsApp number"
                  required
                  type="tel"
                />
                <Input
                  {...register("contactEmail")}
                  autoComplete="email"
                  error={fieldError("contactEmail")}
                  id="contactEmail"
                  label="Email"
                  type="email"
                />
                <Input
                  {...register("country")}
                  autoComplete="country-name"
                  error={fieldError("country")}
                  id="country"
                  label="Country"
                  className="sm:col-span-2"
                />
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Select
                  {...register("competitiveLevel")}
                  error={fieldError("competitiveLevel")}
                  id="competitiveLevel"
                  label="Competitive level"
                  options={COMPETITIVE_LEVELS.map((value) => ({
                    value,
                    label: titleCase(value),
                  }))}
                  placeholder="Choose your level"
                  required
                />
                <Input
                  {...register("division")}
                  error={fieldError("division")}
                  id="division"
                  label="Current division"
                  placeholder="e.g. Division 1"
                />
                <Input
                  {...register("teamStrength", {
                    setValueAs: (value: string) =>
                      value === "" ? undefined : Number(value),
                  })}
                  error={fieldError("teamStrength")}
                  id="teamStrength"
                  inputMode="numeric"
                  label="Team strength"
                  min={0}
                  max={5000}
                  step={1}
                  type="number"
                />
                <Select
                  {...register("preferredPlaystyle")}
                  error={fieldError("preferredPlaystyle")}
                  id="preferredPlaystyle"
                  label="Preferred playstyle"
                  options={APPLICATION_PLAYSTYLES.map((value) => ({
                    value,
                    label: titleCase(value),
                  }))}
                  placeholder="Choose a playstyle"
                />
                <Input
                  {...register("preferredFormation")}
                  error={fieldError("preferredFormation")}
                  id="preferredFormation"
                  label="Preferred formation"
                  placeholder="e.g. 4-3-3"
                  className="sm:col-span-2"
                />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <Textarea
                  {...register("experience")}
                  error={fieldError("experience")}
                  hint={`${characterCount(experience)}/1500 characters`}
                  id="experience"
                  label="Competitive experience"
                  rows={4}
                />
                <Textarea
                  {...register("whyJoin")}
                  error={fieldError("whyJoin")}
                  hint={`${characterCount(whyJoin)}/1500 characters`}
                  id="whyJoin"
                  label="Why do you want to join?"
                  rows={4}
                />
                <Textarea
                  {...register("extraInfo")}
                  error={fieldError("extraInfo")}
                  hint={`${characterCount(extraInfo)}/1500 characters`}
                  id="extraInfo"
                  label="Anything else we should know?"
                  rows={3}
                />
                <Checkbox
                  {...register("consentToContact")}
                  aria-required="true"
                  error={fieldError("consentToContact")}
                  id="consentToContact"
                  label="I agree that Black Mamba Clan may contact me about this application."
                />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <ReviewSection
                  title="Identity"
                  onEdit={() => setStep(0)}
                  rows={[
                    ["Gaming username", values.gamingUsername],
                    ["eFootball ID", values.efootballId],
                    ["WhatsApp", values.contactWhatsapp],
                    ["Email", values.contactEmail],
                    ["Country", values.country],
                  ]}
                />
                <ReviewSection
                  title="Competitive profile"
                  onEdit={() => setStep(1)}
                  rows={[
                    ["Level", titleCase(values.competitiveLevel)],
                    ["Division", values.division],
                    [
                      "Team strength",
                      values.teamStrength === undefined
                        ? undefined
                        : String(values.teamStrength),
                    ],
                    [
                      "Playstyle",
                      values.preferredPlaystyle
                        ? titleCase(values.preferredPlaystyle)
                        : undefined,
                    ],
                    ["Formation", values.preferredFormation],
                  ]}
                />
                <ReviewSection
                  title="Your story"
                  onEdit={() => setStep(2)}
                  rows={[
                    ["Experience", values.experience],
                    ["Why join", values.whyJoin],
                    ["Additional information", values.extraInfo],
                    [
                      "Contact permission",
                      values.consentToContact ? "Confirmed" : "Not confirmed",
                    ],
                  ]}
                />
                <p className="text-xs text-muted">
                  Your contact details are used only to review this application
                  and contact you about recruitment.
                </p>
              </div>
            )}
          </fieldset>

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-between">
            {step > 0 ? (
              <Button
                disabled={formState.isSubmitting}
                onClick={(event) => {
                  event.preventDefault();
                  goBack();
                }}
                type="button"
                variant="secondary"
              >
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                Back
              </Button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <Button
                disabled={formState.isSubmitting}
                onClick={(event) => {
                  event.preventDefault();
                  void goNext();
                }}
                type="button"
              >
                Continue
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                disabled={formState.isSubmitting}
                loading={formState.isSubmitting}
                type="submit"
              >
                <Check aria-hidden="true" className="h-4 w-4" />
                Submit application
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

interface ReviewSectionProps {
  title: string;
  rows: [string, string | undefined][];
  onEdit: () => void;
}

function ReviewSection({ title, rows, onEdit }: ReviewSectionProps) {
  return (
    <section className="rounded-md border border-border bg-surface-1 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-display font-bold uppercase tracking-wide text-white">
          {title}
        </h3>
        <Button
          onClick={(event) => {
            event.preventDefault();
            onEdit();
          }}
          size="sm"
          type="button"
          variant="ghost"
        >
          Edit
        </Button>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
              {label}
            </dt>
            <dd className="mt-1 break-words whitespace-pre-wrap text-sm text-silver">
              {value?.trim() || "Not provided"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
