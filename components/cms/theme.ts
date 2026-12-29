import { Source_Serif_4 } from "next/font/google";
import "./home.css";
import "./harvard.css";
import "./cms.css";

const serif = Source_Serif_4({ subsets: ["latin"], variable: "--serif", display: "swap" });

/** Colors and fonts, shared by the public pages and the editor. */
export const themeProps = { className: `hv ${serif.variable}`, lang: "en" };
