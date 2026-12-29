type Event = [time: string, activity: string, description: string];

/** Korea Nationals timetable, Winter Edition 2027. */
export const schedule: { name: string; date: string; events: Event[] }[] = [
  {
    name: "Day 1",
    date: "Saturday, January 30",
    events: [
      ["8:00AM - 8:30AM", "Check-In / Attendance", "All students and teams are expected to arrive in the Zoom call."],
      ["8:30AM - 9:00AM", "Opening Ceremony and Briefing", "Reminders, announcements, and important rules are explained."],
      ["9:00AM - 11:30AM", "Round 1", "Preparation, debate, and feedback."],
      ["11:30AM - 12:30NN", "Lunch Break", "Students can leave the Zoom call for their lunch break."],
      ["12:30NN - 2:30PM", "Round 2", "Preparation, debate, and feedback."],
      ["2:30PM - 4:30PM", "Round 3", "Preparation, debate, and feedback."],
      ["4:30PM - 5:00PM", "Break", "Students can leave the Zoom call for their break."],
      ["5:00PM - 7:00PM", "Round 4", "Preparation and debate. Results are not released."],
    ],
  },
  {
    name: "Day 2",
    date: "Sunday, January 31",
    events: [
      ["8:00AM - 8:30AM", "Check-In / Attendance", "All students and teams are expected to arrive in the Zoom call."],
      ["8:30AM - 10:30AM", "Round 5", "Preparation, debate, and feedback."],
      ["10:30AM - 11:00AM", "Break Announcements", "Top teams from the preliminary rounds advance."],
      ["11:00AM - 1:00PM", "Elimination Round 1", "Advancing teams prepare and debate."],
      ["1:00PM - 2:00PM", "Lunch Break", "Students can leave the Zoom call for their lunch break."],
      ["2:00PM - 4:00PM", "Elimination Round 2", "Advancing teams prepare and debate."],
      ["4:00PM - 6:00PM", "Elimination Round 3", "Advancing teams prepare and debate."],
      ["6:00PM - 6:30PM", "Awarding Ceremony", "Top teams and speakers are awarded."],
    ],
  },
];

/** Boston Camp and invitational itinerary. */
export const itinerary: [day: string, title: string, activities: string][] = [
  ["Day 1", "Arrival and Check-In", "Check-In, Short Training, Team Dinner"],
  ["Day 2", "Training Day", "Harvard Campus Tour, Motion Practice, Invited HCDU Coach"],
  ["Days 3 and 4", "Tournament Proper", "Preliminary Rounds, Evening Training Session"],
  ["Day 5", "Tournament Proper and Camp", "Elimination Rounds, MIT Campus Tour"],
  ["Day 6", "Free Day", "Boston City Tour, Team Dinner with Harvard Students"],
  ["Day 7", "Check-Out", "Transfer to Logan Airport and Arrival to Incheon"],
];
