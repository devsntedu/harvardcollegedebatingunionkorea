"use server";

import { privacyVersion } from "@/lib/harvard-privacy";
import { divisions, eventName, fields, googleFormPages, googleFormUrl, OTHER, type FieldName } from "@/lib/harvard-register";
import { answer, isEmail, saveToSupabase, sendToGoogleForm, settle, type RegisterResult } from "@/lib/registrations";

/** Checks the answers, then saves them in Supabase and the Google Form. */
export async function register(data: FormData): Promise<RegisterResult> {
  const text = (name: string) => answer(data, name);

  // Hidden box that only bots fill in.
  if (text("website")) return "sent";
  if (text("privacyConsent") !== "yes" || text("guardianConsent") !== "yes") return "invalid";

  const answers = {} as Record<FieldName, string>;
  const body = new URLSearchParams();
  for (const [name, field] of Object.entries(fields)) {
    const value = text(name);
    if (value.length > 300 || (!value && !field.optional)) return "invalid";
    answers[name as FieldName] = value;
    if (field.allowOther && value === OTHER) {
      const other = text(`${name}Other`);
      if (!other || other.length > 300) return "invalid";
      answers[name as FieldName] = other;
      body.set(`${field.entry}.other_option_response`, other);
    } else if (field.choices && !field.choices.includes(value)) {
      return "invalid";
    }
    if (value) body.set(field.entry, value);
  }
  if (!isEmail(answers.email)) return "invalid";

  return settle({
    Supabase: saveToSupabase("debate_harvard_registrations", {
      event: eventName,
      division: divisions.find((d) => d.value === answers.division)!.id,
      teams: answers.teams,
      contact_name: answers.contactName,
      email: answers.email,
      mobile: answers.mobile,
      messenger: answers.messenger || null,
      student_representative: answers.student,
      school: answers.school,
      grade: answers.grade,
      relationship: answers.relationship,
      privacy_version: privacyVersion,
    }),
    // HCDU_FORM_URL lets tests use a stand-in, so they never reach the real form.
    "Google Form": sendToGoogleForm(process.env.HCDU_FORM_URL ?? googleFormUrl, googleFormPages, body),
  });
}
