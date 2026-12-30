/**
 * Tournament Guide, Winter Edition 2027. Shown at /harvardcollegedebatingunionkorea/tournament-guide.
 * For a new edition, check 1.1 (name and dates), 1.4 (deadlines), 1.6 and 1.7 (schedule).
 * Text such as "Section 3.7" becomes a link automatically.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; start: number; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] };

export type Chapter = { title: string; sections: { no: string; title: string; blocks: Block[] }[] };

export const sectionId = (no: string) => `s${no.replace(".", "-")}`;

export const guideClosing =
  "This guide should be read alongside the official WSDC Tournament Committee and Debate Rules for any procedure not otherwise modified above.";

export const guide: Chapter[] = [
  {
    title: "1. General Information",
    sections: [
      {
        no: "1.1",
        title: "About the Tournament",
        blocks: [
          {
            type: "p",
            text: "HCDU South Korea Nationals 2027 — Winter Edition, Qualifier 2 — is hosted by the Harvard College Debating Union (HCDU Korea) in the World Schools Debate (WSDC) format. The tournament runs fully online via Zoom on January 30–31, 2027 (GMT+9, Korea Time), bringing together Junior and Senior Division teams from across South Korea under a shared rules framework, modified in the specific ways described in Section 2 to suit each division's age and experience level."
          }
        ]
      },
      {
        no: "1.2",
        title: "Divisions",
        blocks: [
          {
            type: "ul",
            items: [
              "Senior Division — ages 12–18 as of the tournament date; standard WSDC format, 8-minute substantive speeches, 4-minute reply speeches. Teams consist of 3–5 members following the standard WSDC format: all registered members (up to 5) may take part in preparation, but only three members speak in each round. Elimination rounds are split into Open and U14 categories.",
              "Junior Division — ages 9–12 as of the tournament date; modified WSDC format, 4-minute substantive speeches, 3-minute reply speeches, with the option of a dedicated reply speaker; teams consist of 3–4 members (three speakers plus an optional dedicated reply speaker, for a maximum of 4). Elimination rounds are split into Open and U10 categories.",
              "The U14 and U10 categories are provisional: the under-age cutoff in each division may change depending on the final age list of participants, as it is determined by the size of the break pool."
            ]
          }
        ]
      },
      {
        no: "1.3",
        title: "Eligibility",
        blocks: [
          {
            type: "ul",
            items: [
              "Students must meet the division age requirement (Junior: ages 9–12; Senior: ages 12–18, as of the tournament date).",
              "Students must be Korean nationals or currently enrolled in a school based in South Korea.",
              "Foreign students are welcome to participate; however, eligibility for invitational selection (see Section 1.5) may be limited."
            ]
          }
        ]
      },
      {
        no: "1.4",
        title: "Registration",
        blocks: [
          {
            type: "p",
            text: "Registration proceeds in the following order: team registration, payment, slot confirmation, then team and speaker information submission."
          },
          {
            type: "ul",
            items: [
              "Registration deadline: January 10, 2027 (late registration: January 11–20, 2027).",
              "Refunds are not available after January 10, 2027.",
              "Successfully registered students will receive tournament updates, announcements, reminders, and Zoom access information by email.",
              "Register at the tournament webpage: harvardcollegedebatingunionkorea.com/korea-nationals."
            ]
          }
        ]
      },
      {
        no: "1.5",
        title: "Benefits",
        blocks: [
          {
            type: "ul",
            items: [
              "Fair, high-quality competition with a vetted judging panel.",
              "Official certification of participation and achievement.",
              "Top Senior Division students in the Open category receive exclusive invitations to the Boston Camp and the Harvard College World Schools Invitational 2027 (April 14–16, 2027). Junior Division students and the U-categories (U10 and U14) are not eligible for the invitation."
            ]
          }
        ]
      },
      {
        no: "1.6",
        title: "Tournament Schedule — Day 1 (January 30)",
        blocks: [
          {
            type: "table",
            head: [
              "Time",
              "Activity",
              "Description"
            ],
            rows: [
              [
                "8:00 – 8:30 AM",
                "Check-In / Attendance",
                "All students and teams are expected to arrive in the Zoom call."
              ],
              [
                "8:30 – 9:00 AM",
                "Opening Ceremony & Briefing",
                "Reminders, announcements, and important rules are explained."
              ],
              [
                "9:00 – 11:30 AM",
                "Round 1",
                "Preparation, debate, and feedback."
              ],
              [
                "11:30 AM – 12:30 PM",
                "Lunch Break",
                "Students may leave the Zoom call for lunch."
              ],
              [
                "12:30 – 2:30 PM",
                "Round 2",
                "Preparation, debate, and feedback."
              ],
              [
                "2:30 – 4:30 PM",
                "Round 3",
                "Preparation, debate, and feedback."
              ],
              [
                "4:30 – 5:00 PM",
                "Break",
                "Students may leave the Zoom call for their break."
              ],
              [
                "5:00 – 7:00 PM",
                "Round 4",
                "Preparation and debate. Results are unreleased."
              ]
            ]
          }
        ]
      },
      {
        no: "1.7",
        title: "Tournament Schedule — Day 2 (January 31)",
        blocks: [
          {
            type: "table",
            head: [
              "Time",
              "Activity",
              "Description"
            ],
            rows: [
              [
                "8:00 – 8:30 AM",
                "Check-In / Attendance",
                "All students and teams are expected to arrive in the Zoom call."
              ],
              [
                "8:30 – 10:30 AM",
                "Round 5",
                "Preparation, debate, and feedback."
              ],
              [
                "10:30 – 11:00 AM",
                "Break Announcements",
                "Top teams from the preliminary rounds advance."
              ],
              [
                "11:00 AM – 1:00 PM",
                "Elimination Round 1",
                "Advancing teams prepare and debate."
              ],
              [
                "1:00 – 2:00 PM",
                "Lunch Break",
                "Students may leave the Zoom call for lunch."
              ],
              [
                "2:00 – 4:00 PM",
                "Elimination Round 2",
                "Advancing teams prepare and debate."
              ],
              [
                "4:00 – 6:00 PM",
                "Elimination Round 3",
                "Advancing teams prepare and debate."
              ],
              [
                "6:00 – 6:30 PM",
                "Awarding Ceremony",
                "Top teams and speakers are awarded."
              ]
            ]
          }
        ]
      },
      {
        no: "1.8",
        title: "Key Contacts",
        blocks: [
          {
            type: "ul",
            items: [
              "Email: info@harvardcollegedebatingunionkorea.com",
              "Instagram: @hcdu_korea_nationals",
              "SNT main website: sntedu.co.kr"
            ]
          }
        ]
      }
    ]
  },
  {
    title: "2. Tournament Format",
    sections: [
      {
        no: "2.1",
        title: "Overview of the WSDC Format",
        blocks: [
          {
            type: "p",
            text: "World Schools Debate is a team format contested by two sides — Proposition and Opposition — each fielding three speakers who deliver substantive speeches, followed by a reply speech from one side's team. Debates test both the substance of a team's case (content), the persuasiveness of delivery (style), and the structural and tactical choices made across the debate (strategy). HCDU South Korea Nationals follows this structure in both divisions, with speech lengths modified for the Junior Division as set out below."
          }
        ]
      },
      {
        no: "2.2",
        title: "Speaker Roles",
        blocks: [
          {
            type: "table",
            head: [
              "Speaker",
              "Role",
              "Key Responsibilities"
            ],
            rows: [
              [
                "1st Speaker",
                "Defines the debate & opens the case",
                "States the motion's interpretation, sets out the team's case line and burden, previews teammates' arguments, presents first substantive arguments."
              ],
              [
                "2nd Speaker",
                "Rebuilds & extends the case",
                "Briefly rebuts the previous speech, defends the team's case from attack, introduces new substantive material."
              ],
              [
                "3rd Speaker",
                "Weighs & rebuts",
                "No new substantive arguments; focuses on rebuttal, comparative weighing of both cases, and crystallizing the team's key winning points."
              ],
              [
                "Reply Speaker",
                "Summarizes as an adjudicator would",
                "A biased adjudication of the debate from their side's perspective; no new arguments; must be given by the 1st or 2nd speaker under standard WSDC rules (see Section 2.8 for the Junior Division modification)."
              ]
            ]
          }
        ]
      },
      {
        no: "2.3",
        title: "Points of Information (POIs)",
        blocks: [
          {
            type: "p",
            text: "A Point of Information is a brief interjection offered by a member of the opposing team during a substantive speech. The speaker holding the floor may accept or decline any POI. A POI should not exceed 15 seconds, and the speaker on the floor retains full control over how many they accept. No POIs are permitted during reply speeches in either division."
          },
          {
            type: "table",
            head: [
              "Division",
              "Substantive Speech",
              "POI Window"
            ],
            rows: [
              [
                "Senior",
                "8 minutes",
                "1:00 – 7:00"
              ],
              [
                "Junior",
                "4 minutes",
                "1:00 – 3:00"
              ]
            ]
          }
        ]
      },
      {
        no: "2.4",
        title: "Motion Types",
        blocks: [
          {
            type: "ul",
            items: [
              "Prepared motions — released to teams in advance of the tournament, allowing full research and case-building.",
              "Impromptu motions — released before the round; teams prepare via Zoom without outside materials or communication, per Section 3.7."
            ]
          }
        ]
      },
      {
        no: "2.5",
        title: "Preparation Time",
        blocks: [
          {
            type: "p",
            text: "Preparation, debate, and feedback for each round take place within the scheduled two-hour round windows shown in Sections 1.6 and 1.7. During impromptu preparation, teams may only consult their own team members and any general reference materials explicitly permitted by the Organizing Committee (see Section 3.7 for restrictions on outside assistance during the online tournament)."
          }
        ]
      },
      {
        no: "2.6",
        title: "Judging Criteria & Scoring",
        blocks: [
          {
            type: "p",
            text: "Adjudicators score each speech across three dimensions:"
          },
          {
            type: "ul",
            items: [
              "Content — the strength, relevance, and depth of arguments and rebuttal.",
              "Style — clarity, persuasiveness, and effective delivery.",
              "Strategy — structure, prioritization, and effective use of time and POIs."
            ]
          },
          {
            type: "p",
            text: "Speaker scores are combined into a single mark per speech within the ranges below. The team receiving the majority of adjudicator ballots on a panel wins the debate; low-point wins and ties are not permitted under WSDC convention."
          },
          {
            type: "table",
            head: [
              "Speech Type",
              "Score Range",
              "Applies To"
            ],
            rows: [
              [
                "Substantive speech",
                "60 – 80 points",
                "Both divisions"
              ],
              [
                "Reply speech",
                "30 – 40 points",
                "Both divisions"
              ]
            ]
          },
          {
            type: "p",
            text: "The Organizing Committee may choose to weight Junior Division scores differently to reflect shorter speech lengths; if so, this should be published to all judges and teams before Round 1."
          }
        ]
      },
      {
        no: "2.7",
        title: "Senior Division Format (Standard WSDC)",
        blocks: [
          {
            type: "p",
            text: "The Senior Division follows the standard WSDC structure without modification:"
          },
          {
            type: "ul",
            items: [
              "Three substantive speeches per team of 8 minutes each.",
              "One reply speech per team of 4 minutes, delivered by the team's 1st or 2nd speaker only.",
              "POIs permitted between the 1st and 7th minute of each substantive speech.",
              "Teams consist of 3–5 members following the standard WSDC format: all registered members (up to 5) may take part in preparation, but only three members speak in each round. Elimination rounds are split into Open and U14 categories."
            ]
          }
        ]
      },
      {
        no: "2.8",
        title: "Junior Division Format (Modified WSDC)",
        blocks: [
          {
            type: "p",
            text: "The Junior Division uses a modified WSDC structure, adjusted for the age and experience level of competitors:"
          },
          {
            type: "ul",
            items: [
              "Three substantive speeches per team of 4 minutes each (half the standard length).",
              "One reply speech per team of 3 minutes.",
              "Unlike the Senior Division and standard WSDC rules, the Junior Division permits a separate, dedicated reply speaker — a 4th team member who does not deliver a substantive speech. Schools may still choose to have their 1st or 2nd speaker deliver the reply instead.",
              "POIs permitted between the 1st and 3rd minute of each substantive speech.",
              "Elimination rounds are split into Open and U10 categories."
            ]
          },
          {
            type: "p",
            text: "Chairs and timekeepers should be briefed separately on Junior Division timing, since it differs from the standard WSDC time signals used in the Senior Division (see Section 3.3)."
          }
        ]
      },
      {
        no: "2.9",
        title: "Division Comparison",
        blocks: [
          {
            type: "table",
            head: [
              "",
              "Senior Division",
              "Junior Division"
            ],
            rows: [
              [
                "Age range",
                "12–18 years, as of the tournament date",
                "9–12 years, as of the tournament date"
              ],
              [
                "Elimination categories",
                "Open and U14",
                "Open and U10"
              ],
              [
                "Format base",
                "Standard WSDC",
                "Modified WSDC"
              ],
              [
                "Substantive speech length",
                "8 minutes",
                "4 minutes"
              ],
              [
                "Reply speech length",
                "4 minutes",
                "3 minutes"
              ],
              [
                "Reply speaker",
                "Must be the team's 1st or 2nd speaker (standard WSDC rule)",
                "May be a separate, dedicated 4th (reply) speaker"
              ],
              [
                "Points of Information",
                "Permitted from minute 1 to minute 7",
                "Permitted from minute 1 to minute 3"
              ],
              [
                "Team size",
                "3–5 members (3 speak in each round, per standard WSDC rules)",
                "3–4 members (3 speakers + 1 optional dedicated reply speaker)"
              ],
              [
                "Motion types",
                "Prepared & impromptu",
                "Prepared & impromptu"
              ],
              [
                "Judging criteria",
                "Content / Style / Strategy",
                "Content / Style / Strategy"
              ]
            ]
          }
        ]
      },
      {
        no: "2.10",
        title: "Preliminary Rounds, Break & Elimination Rounds",
        blocks: [
          {
            type: "ol",
            start: 1,
            items: [
              "Each division competes in five preliminary rounds across Day 1 (Rounds 1–4) and the morning of Day 2 (Round 5), comprising a mix of prepared and impromptu motions. Results for Round 4 are unreleased until the break announcement.",
              "Team ranking after preliminaries is determined first by number of wins, then by total ballots received, then by total speaker points (in accordance with standard WSDC tie-break convention).",
              "Top teams from the preliminary rounds advance to elimination rounds, split into Open and category-specific brackets (U14 for Senior, U10 for Junior) as announced at the Day 2 Break Announcement. Because these cutoffs depend on the size of the break pool, they may change based on the final age list of participants in each division.",
              "Three elimination rounds are held on Day 2, culminating in the Awarding Ceremony. Motions for elimination rounds are impromptu unless otherwise announced.",
              "Elimination rounds are judged by odd-numbered panels (typically 3 or 5 judges) to avoid split decisions."
            ]
          }
        ]
      }
    ]
  },
  {
    title: "3. Tournament Rules",
    sections: [
      {
        no: "3.1",
        title: "Speaker & Team Conduct During Debates",
        blocks: [
          {
            type: "ol",
            start: 6,
            items: [
              "Before each debate, each team must confirm with the Chair the names and speaking order of the speakers appearing in that round.",
              "Only the speakers announced to the Chair for that debate may speak; other team members present may not communicate with speakers during the debate except to relay official time signals.",
              "Speakers may not receive coaching, notes, or communication from coaches, non-speaking teammates, or the audience during a debate.",
              "If a speaker is unable to complete their speech, a substitute from the same team's announced line-up may finish or repeat the speech, but that speech receives the lowest possible score within the Marking Standard, regardless of quality."
            ]
          }
        ]
      },
      {
        no: "3.2",
        title: "Substitution & Iron-Person Policy",
        blocks: [
          {
            type: "ol",
            start: 10,
            items: [
              "If a team is missing a speaker for a round due to illness or unavoidable absence, the team may compete as an \"iron\" team, with a present speaker delivering two speeches.",
              "Iron teams are judged as ordinary teams; adjudicators mark and rank the debate exactly as they would a full team, without penalty or allowance for the missing speaker.",
              "If a Junior Division team's dedicated reply speaker is absent, the reply speech must instead be delivered by the team's 1st or 2nd speaker, consistent with standard WSDC rules.",
              "Teams unable to field any speaker for a round should notify the Tabulation Desk as early as possible; the Organizing Committee will determine whether a walkover or swing team applies."
            ]
          }
        ]
      },
      {
        no: "3.3",
        title: "Timing & Signal Rules",
        blocks: [
          {
            type: "ul",
            items: [
              "Standard WSDC time signals apply, delivered on-screen or verbally by the Chair over Zoom: a single knock/signal at the start of protected time, one at each subsequent minute during POI-eligible time (Senior: minutes 1 and 7; Junior: minutes 1 and 3), and two signals at the speech's maximum time.",
              "Reply speeches receive a single signal at one minute remaining and two signals at time.",
              "Speakers may continue for a short grace period after the final signal at the Chair's discretion, but adjudicators may penalize material delivered significantly over time."
            ]
          }
        ]
      },
      {
        no: "3.4",
        title: "Equity Policy",
        blocks: [
          {
            type: "p",
            text: "HCDU South Korea Nationals is committed to a safe, respectful, and inclusive environment for all participants, judges, and volunteers."
          },
          {
            type: "ul",
            items: [
              "An Equity Officer (or team of Equity Officers) will be available and clearly identified throughout the tournament and reachable via Zoom or the tournament email during rounds.",
              "Discriminatory, harassing, or abusive conduct — including on the basis of gender, race, nationality, religion, disability, or sexual orientation — will not be tolerated in debates, breakout rooms, or any online space associated with the tournament.",
              "Motions and case material that rely on discriminatory framing, or debating that dehumanizes a protected group rather than engaging with the substance of the motion, may be penalized by adjudicators and referred to the Equity Officer.",
              "Equity concerns may be raised confidentially at any time during the tournament, via Zoom chat to a tab volunteer or via info@harvardcollegedebatingunionkorea.com. Reports will be handled discreetly and are not required to be resolved through the formal complaints process in Section 3.8.",
              "Retaliation against a person who raises an equity concern in good faith is itself an equity violation."
            ]
          }
        ]
      },
      {
        no: "3.5",
        title: "Code of Conduct",
        blocks: [
          {
            type: "ol",
            start: 14,
            items: [
              "All participants must treat opponents, judges, volunteers, and staff with courtesy and respect, in debate rounds and outside them.",
              "Coaches and team leaders are responsible for their teams' conduct throughout the tournament, including in breakout rooms and any online communication channels.",
              "Any form of cheating (see Section 3.7), plagiarism, or falsification of a team's identity, age, or eligibility is a serious breach and may result in disqualification.",
              "The Organizing Committee and Chief Adjudicator reserve the right to issue warnings, deduct points, or disqualify a team or individual for serious or repeated breaches of this Code of Conduct."
            ]
          }
        ]
      },
      {
        no: "3.6",
        title: "Online Tournament Rules (Zoom)",
        blocks: [
          {
            type: "p",
            text: "As HCDU South Korea Nationals runs entirely online via Zoom, the following rules apply to every round:"
          },
          {
            type: "ol",
            start: 18,
            items: [
              "Teams and judges must join the Zoom call at least 10–15 minutes before the scheduled round time (see the Check-In windows in Sections 1.6 and 1.7), with cameras on for the duration of the debate.",
              "Each debate must be recorded (audio and video) by the Chair or an assigned tab volunteer for equity and dispute-resolution purposes; recordings are retained by the Organizing Committee and not shared publicly.",
              "Speakers may not use a second screen, headset with an open microphone to a third party, or any other channel to receive live coaching or material during a debate.",
              "If a speaker or judge disconnects mid-round, they are given 5 minutes to reconnect. If a speaker fails to reconnect within 5 minutes, the round proceeds as an iron-team debate under Section 3.2; if a judge fails to reconnect, the round proceeds on the remaining panel.",
              "If a majority of a judging panel loses connection simultaneously, the Chief Adjudicator may pause and reschedule the debate rather than proceed on an incomplete panel.",
              "Technical failures should be reported to the Tabulation Desk (via Zoom chat or the tournament email) immediately; the Organizing Committee's decision on how to resolve a disrupted round is final.",
              "Students must use their registered name as their Zoom display name for the duration of the tournament, to assist the Tabulation Desk and Equity Officer."
            ]
          }
        ]
      },
      {
        no: "3.7",
        title: "Anti-Cheating & Academic Integrity Policy",
        blocks: [
          {
            type: "p",
            text: "These rules are designed to protect the integrity of impromptu preparation and live debating in an online setting:"
          },
          {
            type: "ol",
            start: 25,
            items: [
              "During impromptu preparation time, teams may not contact anyone outside their announced speakers — including coaches, alumni, or teammates not competing in that round — by any means (voice, text, messaging apps, or in person).",
              "Use of generative AI tools, pre-written case banks, or outside search assistance to build a case during impromptu preparation is prohibited. Organizing Committee volunteers may request screen-sharing in breakout rooms to enforce this rule.",
              "For prepared motions, teams may research and write cases in advance, but speeches must be delivered live and extemporaneously — reading a fully scripted speech verbatim, or receiving a scripted speech fed to a speaker during the debate, is prohibited.",
              "Speakers may not receive real-time coaching signals of any kind during a live debate, whether by gesture, text message, earpiece, private chat message, or a second device, in person or online.",
              "Any participant who suspects a cheating or academic integrity violation should report it to the Chief Adjudicator or Equity Officer as soon as possible, ideally before the result of the affected round is finalized.",
              "Suspected violations are investigated by the Chief Adjudicator in consultation with the Tournament Director. Confirmed violations may result in the loss of the affected round, point deductions, or disqualification from the tournament, at the Organizing Committee's discretion."
            ]
          }
        ]
      },
      {
        no: "3.8",
        title: "Complaints & Adjudication Disputes",
        blocks: [
          {
            type: "ol",
            start: 31,
            items: [
              "Complaints about a judge's decision, a rules interpretation, or a participant's conduct must be submitted in writing to the Chief Adjudicator via the Tabulation Desk or info@harvardcollegedebatingunionkorea.com.",
              "The result of a debate is not overturned by a complaint; the complaints process addresses conduct and process issues, not the substantive outcome of adjudication.",
              "The Chief Adjudicator's ruling on a complaint is final for the purposes of the tournament.",
              "All participants are expected to raise concerns through this process rather than disputing decisions directly with judges after a round."
            ]
          }
        ]
      }
    ]
  }
];
