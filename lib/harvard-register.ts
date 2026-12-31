/**
 * The Korea Nationals registration form (/harvardcollegedebatingunionkorea/register).
 * Answers are saved in Supabase (table debate_harvard_registrations) and sent to the Google Form below. `entry` is Google's id for each question, and every
 * `value` must match the Google Form word for word. `label` is what visitors see.
 */
export const googleFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLSd0ljlgtp5MuW80pO7PsDicMt1CHieYFb147LHSx9iyUYAEmg/viewform";

/** Saved with each registration in Supabase, to tell tournaments apart. */
export const eventName = "Korea Nationals 2027 Winter Edition";

/** Number of pages in the Google Form. */
export const googleFormPages = 3;

export const divisions = [
  { id: "junior", value: "Junior Division | Ages 9–12 Years Old", label: "Junior Division", ages: "Ages 9–12 Years Old" },
  { id: "senior", value: "Senior Division | Ages 12-18 Years Old", label: "Senior Division", ages: "Ages 12–18 Years Old" },
];
/** Members per team. Saved under the older name `teams`, which held the number of teams until 2026-12-31. */
export const teamSizes = ["3", "4", "5"];
/** Korean school grades, with the everyday Korean short names. */
export const grades = [
  "Grade 1 (초1)", "Grade 2 (초2)", "Grade 3 (초3)", "Grade 4 (초4)", "Grade 5 (초5)", "Grade 6 (초6)",
  "Grade 7 (중1)", "Grade 8 (중2)", "Grade 9 (중3)", "Grade 10 (고1)", "Grade 11 (고2)", "Grade 12 (고3)",
];
export const relationships = ["Parent", "Student", "Coach"];
export const acknowledgment =
  "I understand that my tournament slot will only be confirmed after payment has been successfully received and verified.";

/** Marks the "Other" choice, which comes with its own text box named `<field>Other`. */
export const OTHER = "__other_option__";

export type FieldName =
  | "division" | "teams" | "contactName" | "email" | "student" | "school" | "grade" | "mobile" | "messenger" | "relationship" | "acknowledgment";

type Field = { entry: string; choices?: string[]; allowOther?: boolean; optional?: boolean };

export const fields: Record<FieldName, Field> = {
  division: { entry: "entry.1295352978", choices: divisions.map((d) => d.value) },
  teams: { entry: "entry.1171974133", choices: teamSizes },
  contactName: { entry: "entry.1258587486" },
  email: { entry: "entry.2028279759" },
  student: { entry: "entry.1084694132" },
  school: { entry: "entry.1140365259" },
  grade: { entry: "entry.1238002563", choices: grades },
  mobile: { entry: "entry.1931811457" },
  messenger: { entry: "entry.212220847", optional: true },
  relationship: { entry: "entry.1161756409", choices: relationships, allowOther: true },
  acknowledgment: { entry: "entry.1265778627", choices: [acknowledgment] },
};
