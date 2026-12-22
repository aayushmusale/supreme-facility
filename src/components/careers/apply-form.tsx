"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitApplication } from "@/app/(site)/careers/[slug]/actions";
import { resumeRules } from "@/content/job-options";
import type { ApplicationField, ApplicationState } from "@/lib/application-schema";
import { cn } from "@/lib/utils";

const initialState: ApplicationState = { status: "idle" };

const inputClass =
  "mt-2 block w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink placeholder:text-muted/70 transition-colors focus:border-brand-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 aria-[invalid=true]:border-brand-600 aria-[invalid=true]:bg-brand-50";

function Field({
  name,
  label,
  required,
  error,
  hint,
  children,
}: {
  name: ApplicationField;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = `apply-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
        {required ? <span className="text-brand-700"> *</span> : <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-brand-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function ApplyForm({ slug, jobTitle }: { slug: string; jobTitle: string }) {
  const [state, formAction, pending] = useActionState(submitApplication.bind(null, slug), initialState);
  // When the page became interactive, for the "submitted too fast" bot check. Added to the form data at submit
  // time, because React clears uncontrolled fields after every action and would blank a hidden input.
  const loadedAt = useRef(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const errors = state.errors ?? {};
  const values = state.values ?? {};

  useEffect(() => {
    loadedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (state.status === "error") summaryRef.current?.focus();
    if (state.status === "success") successRef.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-3xl border border-line bg-white p-8 focus:outline-none md:p-10">
        <CheckCircle2 aria-hidden className="size-10 text-brand-700" />
        <h3 className="mt-4 font-display text-2xl font-semibold">Application received</h3>
        <p className="mt-3 max-w-md leading-relaxed text-muted">
          Thank you for applying for {jobTitle}. Our HR team will review your application and contact shortlisted candidates.
        </p>
      </div>
    );
  }

  const errorEntries = Object.entries(errors) as [ApplicationField, string][];

  return (
    <form
      action={(formData) => {
        formData.set("startedAt", String(loadedAt.current));
        return formAction(formData);
      }}
      noValidate className="rounded-3xl border border-line bg-white p-6 sm:p-8">
      {state.status === "error" && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="mb-8 rounded-2xl border border-brand-200 bg-brand-50 p-5 text-ink focus:outline-none">
          <p className="font-semibold">{state.message}</p>
          {errorEntries.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {errorEntries.map(([field, message]) => (
                <li key={field}>
                  <a href={`#apply-${field}`} className="underline underline-offset-2">
                    {message}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Bot traps: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="apply-website">Website</label>
        <input id="apply-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="name" label="Full name" required error={errors.name}>
          {(props) => <input {...props} name="name" type="text" autoComplete="name" required defaultValue={values.name} className={inputClass} />}
        </Field>
        <Field name="email" label="Email" required error={errors.email}>
          {(props) => <input {...props} name="email" type="email" autoComplete="email" required defaultValue={values.email} className={inputClass} />}
        </Field>
        <Field name="phone" label="Phone" required error={errors.phone}>
          {(props) => <input {...props} name="phone" type="tel" autoComplete="tel" required defaultValue={values.phone} className={inputClass} />}
        </Field>
        <Field name="currentLocation" label="Current location" error={errors.currentLocation}>
          {(props) => <input {...props} name="currentLocation" type="text" autoComplete="address-level2" defaultValue={values.currentLocation} className={inputClass} />}
        </Field>
        <Field name="totalExperience" label="Total experience" hint="For example 3 years, or Fresher." error={errors.totalExperience}>
          {(props) => <input {...props} name="totalExperience" type="text" defaultValue={values.totalExperience} className={inputClass} />}
        </Field>
        <Field name="noticePeriod" label="Notice period" hint="For example 30 days, or Immediate." error={errors.noticePeriod}>
          {(props) => <input {...props} name="noticePeriod" type="text" defaultValue={values.noticePeriod} className={inputClass} />}
        </Field>
        <div className="sm:col-span-2">
          <Field
            name="resume"
            label="Resume"
            required
            hint={`PDF, DOC or DOCX, up to ${resumeRules.maxBytes / 1024 / 1024} MB.`}
            error={errors.resume}
          >
            {(props) => (
              <input
                {...props}
                name="resume"
                type="file"
                required
                accept={resumeRules.extensions.join(",")}
                className={cn(inputClass, "cursor-pointer file:mr-4 file:rounded-full file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:font-medium file:text-brand-700")}
              />
            )}
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field name="message" label="Anything you would like us to know" error={errors.message}>
            {(props) => <textarea {...props} name="message" rows={4} maxLength={2000} defaultValue={values.message} className={inputClass} />}
          </Field>
        </div>
      </div>

      <div className="mt-6">
        <label className="flex items-start gap-3">
          <input
            id="apply-consent"
            name="consent"
            type="checkbox"
            required
            defaultChecked={values.consent === "on"}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "apply-consent-error" : undefined}
            className="mt-1 size-5 shrink-0 accent-brand-600"
          />
          {/* FLAG: consent and privacy wording must be approved by Legal before launch (India DPDP Act). */}
          <span className="leading-relaxed">
            I agree that Supreme Facility Management can store and use my details and resume to process this application.
          </span>
        </label>
        {errors.consent && (
          <p id="apply-consent-error" className="mt-2 text-sm font-medium text-brand-700">
            {errors.consent}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className={cn(
          "mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-600 px-7 font-medium text-white transition-colors hover:bg-brand-800",
          pending && "cursor-wait opacity-80",
        )}
      >
        {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        {pending ? "Sending application…" : "Submit application"}
      </button>
    </form>
  );
}
