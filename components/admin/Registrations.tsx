"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { updateRegistration } from "@/lib/admin/actions";
import type { Registration } from "@/lib/admin/types";
import { routes } from "@/lib/routes";
import { useT } from "./i18n";
import Shell from "./Shell";
import { Icon } from "./ui";

type Tools = Pick<ReturnType<typeof useT>, "t" | "when">;

const Phone = ({ number }: { number: string }) => <a href={`tel:${number.replace(/[^\d+]/g, "")}`}>{number}</a>;

/** Google Sheet with the same answers. */
const sheet = "https://docs.google.com/spreadsheets/d/1YUgPSAFK57lMgtTBjgrNUkQNIHpNK6t_QSPofn2dZJ4/edit";
const statuses: Record<string, string> = { new: "New", payment_sent: "Payment info sent", paid: "Paid", confirmed: "Confirmed", cancelled: "Cancelled" };
/** Answers the search looks through. */
const searched = (r: Registration) => [r.contact_name, r.email, r.mobile, r.messenger, r.student_representative, r.school, r.notes];
/** Columns on the screen, between the date and the status. */
const cells: [string, (r: Registration, tools: Tools) => ReactNode][] = [
  ["Contact", (r, { t }) => <><strong>{r.contact_name}</strong><a href={`mailto:${r.email}`}>{r.email}</a><Phone number={r.mobile} />{r.messenger && <span>{t("Kakao/WhatsApp: {0}", r.messenger)}</span>}</>],
  ["Student", (r) => <><strong>{r.student_representative}</strong><span>{[r.school, r.grade].filter(Boolean).join(", ")}</span><span>{r.relationship}</span></>],
  ["Registration", (r, { t }) => <><strong>{r.division === "junior" ? "Junior" : "Senior"}</strong><span>{t("Team members: {0}", r.teams)}</span></>],
];
/** Columns in the Excel file, between the status and the notes. */
const excel: [string, (r: Registration, tools: Tools) => string][] = [
  ["Event", (r) => r.event], ["Division", (r) => r.division], ["Team members", (r) => r.teams], ["Contact", (r) => r.contact_name], ["Email", (r) => r.email],
  ["Mobile", (r) => r.mobile], ["KakaoTalk / WhatsApp", (r) => r.messenger ?? ""], ["Student", (r) => r.student_representative],
  ["School", (r) => r.school ?? ""], ["Grade", (r) => r.grade ?? ""], ["Relationship", (r) => r.relationship],
];

/** Keeps Excel from running an answer as a formula, or dropping the first 0 of a phone number. */
const cell = (value: string) => {
  if (/^[+0][\d\s()-]*$/.test(value)) return `"=""${value}"""`;
  return `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;
};

function Notes({ value, onSave }: { value: string; onSave: (text: string) => void }) {
  const { t } = useT();
  const [text, setText] = useState(value);
  return <textarea value={text} rows={2} maxLength={2000} placeholder={t("Add a note")} aria-label={t("Notes")} onChange={(e) => setText(e.target.value)} onBlur={() => text !== value && onSave(text)} />;
}

/** Everyone who registered for Korea Nationals. */
export default function Registrations({ initial }: { initial: Registration[] }) {
  const { t, when } = useT();
  const [rows, setRows] = useState(initial);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);

  const save = async (row: Registration, change: { status?: string; notes?: string }) => {
    const next = { ...row, ...change };
    setRows((all) => all.map((r) => (r.id === row.id ? next : r)));
    const result = await updateRegistration(row.id, next.status, next.notes).catch(() => ({ ok: false as const, error: "Your change wasn’t saved. Check your internet connection." }));
    if (!result.ok) setRows((all) => all.map((r) => (r.id === row.id ? row : r)));
    setMessage(result.ok ? { text: "Saved" } : { text: result.error, bad: true });
  };

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = rows.filter((r) => {
    const all = searched(r).join(" ").toLowerCase();
    return (!status || r.status === status) && words.every((w) => all.includes(w));
  });

  const download = () => {
    const columns: typeof excel = [["Received", (r) => when(r.created_at)], ["Status", (r) => t(statuses[r.status])], ...excel, ["Notes", (r) => r.notes]];
    const csv = [columns.map(([name]) => cell(t(name))), ...shown.map((r) => columns.map(([, get]) => cell(get(r, { t, when }))))].map((line) => line.join(",")).join("\r\n");
    // The first character tells Excel the file contains Korean.
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `korea-nationals-registrations-${new Date().toLocaleDateString("en-CA")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Shell><div className="adm-wrap">
      <div className="adm-head">
        <div><h1>{t("Registrations")}</h1><p>{t("Korea Nationals registrations")}</p></div>
        <div className="adm-head-actions">
          <a className="adm-btn" href={sheet} target="_blank" rel="noopener">{t("Open Google Sheet")}</a>
          <button type="button" className="adm-btn adm-primary" disabled={!shown.length} onClick={download}>{t("Download for Excel")}</button>
        </div>
      </div>
      {rows.length > 0 && <div className="adm-filters">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search by name, school, email or phone")} aria-label={t("Search registrations")} />
        <div role="group" aria-label={t("Filter by status")}>
          {[["", "All"], ...Object.entries(statuses)].map(([id, name]) => (
            <button key={id} type="button" aria-pressed={status === id} onClick={() => setStatus(id)}>{t(name)} <span>{id ? rows.filter((r) => r.status === id).length : rows.length}</span></button>
          ))}
        </div>
      </div>}
      <p className={message?.bad ? "adm-error" : "adm-saved"} role="status">{message && t(message.text)}</p>
      {!rows.length ? (
        <div className="adm-none">
          <Icon name="inbox" />
          <h2>{t("No registrations yet")}</h2>
          <p>{t("New ones appear here as soon as someone registers.")}</p>
          <a className="adm-btn" href={routes.register} target="_blank"><Icon name="external" />{t("Open the registration page")}</a>
        </div>
      ) : !shown.length ? (
        <p className="adm-empty">{t("No registrations match. Try another search or status.")}</p>
      ) : (
        <div className="adm-table">
          <table>
            <thead><tr><th>{t("Received")}</th>{cells.map(([name]) => <th key={name}>{t(name)}</th>)}<th>{t("Status")}</th><th>{t("Notes")}</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td data-label={t("Received")}>{ready ? when(r.created_at) : ""}</td>
                  {cells.map(([name, draw]) => <td key={name} data-label={t(name)}>{draw(r, { t, when })}</td>)}
                  <td data-label={t("Status")}><select className={`adm-status adm-status-${r.status}`} value={r.status} aria-label={t("Status for {0}", r.contact_name)} onChange={(e) => save(r, { status: e.target.value })}>{Object.entries(statuses).map(([id, name]) => <option key={id} value={id}>{t(name)}</option>)}</select></td>
                  <td data-label={t("Notes")}><Notes key={r.notes} value={r.notes} onSave={(notes) => save(r, { notes })} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div></Shell>
  );
}
