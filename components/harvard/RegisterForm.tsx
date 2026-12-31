"use client";

import Link from "next/link";
import { useState } from "react";
import { useRegistration } from "@/components/useRegistration";
import { register } from "./register-action";
import { acknowledgment, divisions, grades, OTHER, relationships, teamSizes, type FieldName } from "@/lib/harvard-register";
import { privacySummary } from "@/lib/harvard-privacy";
import { links } from "@/lib/links";
import { routes } from "@/lib/routes";

type TextProps = { name: FieldName; label: string; hint?: string; type?: string; autoComplete?: string; optional?: boolean };

function Required() {
  return <span className="reg-required" aria-hidden="true"> *</span>;
}

function TextField({ name, label, hint, type = "text", autoComplete, optional }: TextProps) {
  return (
    <div className="reg-field">
      <label htmlFor={name}>{label}{optional ? <small> (optional)</small> : <Required />}</label>
      {hint && <p id={`${name}-hint`}>{hint}</p>}
      <input id={name} name={name} type={type} autoComplete={autoComplete} aria-describedby={hint && `${name}-hint`} maxLength={300} required={!optional} />
    </div>
  );
}

/** Pill choices. `allowOther` adds "Other", which opens a text box. */
function ChoiceField({ name, label, hint, options, allowOther }: { name: FieldName; label: string; hint?: string; options: string[]; allowOther?: boolean }) {
  const [value, setValue] = useState("");
  return (
    <fieldset className="reg-field">
      <legend>{label}<Required /></legend>
      {hint && <p>{hint}</p>}
      <div className="reg-pills">
        {(allowOther ? [...options, OTHER] : options).map((option) => (
          <label key={option}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => setValue(option)} required />
            <span>{option === OTHER ? "Other" : option}</span>
          </label>
        ))}
      </div>
      {value === OTHER && <input name={`${name}Other`} aria-label={`${label}: other`} placeholder="Please specify" maxLength={300} required />}
    </fieldset>
  );
}

export default function RegisterForm() {
  const { result, pending, message, submit } = useRegistration(register);

  if (result === "sent") {
    return (
      <div className="reg-done" ref={message} tabIndex={-1} role="status">
        <h2>Your registration has been received</h2>
        <p>The primary contact will receive payment instructions. Your tournament slot will be confirmed once payment has been received.</p>
        <p>Confirmed registrants will receive a separate form to submit their team and speaker information.</p>
        <Link className="btn" href={routes.guide}>Read the Tournament Guide</Link>
      </div>
    );
  }

  return (
    <form className="reg-form" onSubmit={submit}>
      <section>
        <h2>Tournament Registration</h2>
        <p className="reg-lead"><Required /> Required</p>
        <fieldset className="reg-field">
          <legend>Registration Type<Required /></legend>
          <p>If you wish to register teams in both the Junior and Senior Divisions, please submit a separate registration for each division.</p>
          <div className="reg-cards">
            {divisions.map((d) => (
              <label key={d.value}>
                <input type="radio" name="division" value={d.value} required />
                <span><b>{d.label}</b>{d.ages}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <ChoiceField name="teams" label="Number of Team Members" options={teamSizes} hint="Junior: 3–4 members, Senior: 3–5 members. The final registration fee will vary depending on the number of speakers registered." />
      </section>

      <section>
        <h2>Primary Contact Information</h2>
        <p className="reg-lead">Please provide the contact information of the person responsible for this registration. <strong>All payment instructions, slot confirmations, and registration updates will be sent to the primary contact provided below.</strong></p>
        <TextField name="contactName" label="Primary Contact Name" autoComplete="name" />
        <div className="reg-pair">
          <TextField name="email" label="Email Address" type="email" autoComplete="email" />
          <TextField name="mobile" label="Mobile Number" type="tel" autoComplete="tel" />
        </div>
        <TextField name="messenger" label="KakaoTalk ID / WhatsApp Information" optional />
        <TextField name="student" label="Student Representative" hint="Please provide a student representative as an additional point of reference for registration purposes." />
        <div className="reg-pair">
          <TextField name="school" label="School Name" />
          <div className="reg-field">
            <label htmlFor="grade">Grade<Required /></label>
            <select id="grade" name="grade" defaultValue="" required>
              <option value="" disabled>Select a grade</option>
              {grades.map((grade) => <option key={grade}>{grade}</option>)}
            </select>
          </div>
        </div>
        <ChoiceField name="relationship" label="Relationship to Registering Team/s" options={relationships} allowOther />
      </section>

      <section>
        <h2>Registration Acknowledgment</h2>
        <p className="reg-lead">Submission of this form <strong>does not guarantee a tournament slot</strong>. After submitting the registration form, the primary contact will receive payment instructions. Registration will be finalized once payment has been received and the tournament slot has been confirmed by the organizers.</p>
        <p className="reg-lead">Team names and individual speaker information <strong>do not need to be finalized at this stage</strong>. Confirmed registrants will receive a separate form to submit their team and speaker information.</p>
        <label className="reg-check">
          <input type="checkbox" name="acknowledgment" value={acknowledgment} required />
          <span>{acknowledgment}<Required /></span>
        </label>
      </section>

      <section>
        <h2>Privacy <span lang="ko">개인정보 수집·이용 동의</span></h2>
        <dl className="reg-privacy">
          {privacySummary.map(({ label, text }) => (
            <div key={label.en}>
              <dt>{label.en} <span lang="ko">{label.ko}</span></dt>
              <dd>{text.en}<span lang="ko">{text.ko}</span></dd>
            </div>
          ))}
        </dl>
        <p className="reg-lead">
          Registrations are kept internally by the Company. Some of the cloud services we use store data outside Korea. <span lang="ko">등록 정보는 회사가 내부적으로 관리하며, 이용 중인 일부 클라우드 서비스는 국외에 정보를 보관합니다.</span>{" "}
          <Link href={routes.privacy} target="_blank">Full privacy notice (전문 보기)</Link>
        </p>
        <label className="reg-check">
          <input type="checkbox" name="privacyConsent" value="yes" required />
          <span>I agree to the collection and use of this personal information.<Required /><span lang="ko">개인정보 수집·이용에 동의합니다. (필수)</span></span>
        </label>
        <label className="reg-check">
          <input type="checkbox" name="guardianConsent" value="yes" required />
          <span>The student representative is 14 or older, or their parent or legal guardian agrees to this.<Required /><span lang="ko">학생 대표는 만 14세 이상이거나, 법정대리인이 이에 동의했습니다. (필수)</span></span>
        </label>
      </section>

      <input className="reg-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {result && (
        <div className="reg-error" ref={message} tabIndex={-1} role="alert">
          {result === "invalid" ? (
            <p>Some answers are missing or incomplete. Please check the form and try again.</p>
          ) : (
            <p>
              We could not confirm that your registration was sent. Your answers are still here, so you can try again. If it keeps
              happening, email{" "}
              <a href={links.harvardEmail}>info@harvardcollegedebatingunionkorea.com</a>.
            </p>
          )}
        </div>
      )}
      <button className="btn" type="submit" disabled={pending}>{pending ? "Sending…" : "Submit registration"}</button>
    </form>
  );
}
