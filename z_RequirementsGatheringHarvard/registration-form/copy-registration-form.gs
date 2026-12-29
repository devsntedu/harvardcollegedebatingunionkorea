/**
 * Creates a new copy of the "HCDU Korea Nationals - Qualifier 2026" registration form.
 * Paste into https://script.google.com while signed in to the Google account that should own the form,
 * then click Run. The links to the new form appear in the Execution log.
 */
function createRegistrationForm() {
  const form = FormApp.create("HCDU Korea Nationals - Qualifier 2026");
  form.setTitle("HCDU Korea Nationals - Qualifier 2026");
  form.setDescription("Step 1: Registration → Step 2: Payment → Step 3: Slot Confirmation → Step 4: Team & Speaker Information\n\nThis form is for Step 1: Tournament Registration.\nPlease select your division and the number of team slots you wish to register. Team and speaker information is not required at this stage. After submitting this form, you will receive payment instructions. Tournament slots will be confirmed upon successful payment.");

  form.addMultipleChoiceItem()
    .setTitle("Registration Type")
    .setHelpText("If you wish to register teams in both the Junior and Senior Divisions, please submit a separate registration for each division.")
    .setChoiceValues([
      "Junior Division | Ages 9–13 Years Old",
      "Senior Division | Ages 13-18 Years Old",
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle("Number of Teams")
    .setHelpText("Each team slot represents # of team/s. The final registration fee will vary depending on the number of speakers registered per team.")
    .setChoiceValues([
      "1",
      "2",
      "3",
      "4",
      "5",
    ])
    .showOtherOption(true)
    .setRequired(true);

  form.addPageBreakItem()
    .setTitle("Primary Contact Information")
    .setHelpText("Please provide the contact information of the person responsible for this registration. All payment instructions, slot confirmations, and registration updates will be sent to the primary contact provided below.");

  form.addTextItem()
    .setTitle("Primary Contact Name")
    .setRequired(true);

  form.addTextItem()
    .setTitle("Email Address")
    .setRequired(true);

  form.addTextItem()
    .setTitle("Student Representative")
    .setHelpText("Please provide a student representative as an additional point of reference for registration purposes.")
    .setRequired(true);

  form.addTextItem()
    .setTitle("Mobile Number")
    .setRequired(true);

  form.addTextItem()
    .setTitle("KakaoTalk ID / WhatsApp Information")
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle("Relationship to Registering Team/s")
    .setChoiceValues([
      "Parent",
      "Student",
      "Coach",
    ])
    .showOtherOption(true)
    .setRequired(true);

  form.addPageBreakItem()
    .setTitle("Submission of this form does not guarantee a tournament slot. After submitting the registration form, the primary contact will receive payment instructions. Registration will be finalized once payment has been received and the tournament slot has been confirmed by the organizers. Team names and individual speaker information do not need to be finalized at this stage. Confirmed registrants will receive a separate form to submit their team and speaker information.");

  form.addCheckboxItem()
    .setTitle("Registration Acknowledgment")
    .setChoiceValues([
      "I understand that my tournament slot will only be confirmed after payment has been successfully received and verified.",
    ])
    .setRequired(true);

  if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);

  console.log("Edit the form: " + form.getEditUrl());
  console.log("Share with registrants: " + form.getPublishedUrl());
}
