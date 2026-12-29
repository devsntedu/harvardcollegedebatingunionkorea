/**
 * Privacy notice for Korea Nationals registration, in English and Korean.
 * Company details match the policy on SNT's English site. When the wording changes,
 * update `privacyVersion`: it is saved with every registration to show what was agreed to.
 */
export const privacyVersion = "2026-12-22";

export type Text = { en: string; ko: string };
export type PrivacyRow = { label: Text; text: Text };
export type PrivacySection = { title: Text; body: Text[] };

export const privacyIntro: Text = {
  en: "에스(S)스터디 (S Study, “the Company”) handles the personal information submitted on the Korea Nationals registration page of this website under Korea’s Personal Information Protection Act.",
  ko: "에스(S)스터디(이하 “회사”)는 이 웹사이트의 Korea Nationals 참가 등록 페이지에서 받는 개인정보를 「개인정보 보호법」 등 관계 법령에 따라 처리합니다.",
};

/** The short version shown next to the consent box. */
export const privacySummary: PrivacyRow[] = [
  {
    label: { en: "Purpose", ko: "수집·이용 목적" },
    text: {
      en: "Receiving the registration, sending payment instructions, confirming slots, and sending tournament updates",
      ko: "참가 등록 접수, 결제 안내, 참가 확정, 대회 관련 안내",
    },
  },
  {
    label: { en: "Information", ko: "수집 항목" },
    text: {
      en: "Primary contact’s name, email, mobile number and relationship to the team; student representative’s name, school and grade; division and number of teams. Optional: KakaoTalk ID or WhatsApp information",
      ko: "담당자 이름, 이메일, 휴대전화 번호, 팀과의 관계, 학생 대표 이름·학교·학년, 참가 부문, 팀 수. 선택: 카카오톡 ID 또는 WhatsApp 정보",
    },
  },
  {
    label: { en: "Kept for", ko: "보유 기간" },
    text: {
      en: "Until the tournament and any refunds are finished. Contract and payment records are kept for 5 years, as the law requires.",
      ko: "대회 및 환불 처리 종료 시까지. 계약·결제 기록은 관계 법령에 따라 5년간 보관합니다.",
    },
  },
  {
    label: { en: "Your choice", ko: "동의 거부 권리" },
    text: {
      en: "You may refuse, but registration cannot be accepted without the required information.",
      ko: "동의를 거부할 수 있으나, 필수 항목에 대한 동의를 거부하면 참가 등록을 할 수 없습니다.",
    },
  },
];

export const privacySections: PrivacySection[] = [
  {
    title: { en: "Storage and service providers", ko: "보관 및 처리 위탁" },
    body: [
      { en: "Supabase stores the registration database in Seoul, South Korea.", ko: "Supabase: 등록 데이터베이스 보관 (대한민국 서울)" },
      { en: "Google LLC receives and stores a copy of each registration through Google Forms and Google Sheets.", ko: "Google LLC: Google Forms 및 Google Sheets를 통한 등록 정보 접수 및 보관" },
    ],
  },
  {
    title: { en: "Transfer outside Korea", ko: "개인정보의 국외 이전" },
    body: [
      {
        en: "All the information listed above is sent to Google LLC over an encrypted connection when the form is submitted, to receive and manage registrations. Google may store it in the United States and other countries where it has data centers, for the period stated above.",
        ko: "위 수집 항목 전체는 등록 양식을 제출할 때 암호화된 통신으로 Google LLC에 전송되며, 등록 접수 및 관리를 위해 사용됩니다. Google은 미국 및 데이터 센터가 있는 다른 국가에 위 보유 기간 동안 정보를 보관할 수 있습니다.",
      },
      {
        en: "Google can be contacted at https://support.google.com/policies/contact/general_privacy_form. If you do not want this transfer, do not submit the form and call 02-508-0586 to ask about another way to register.",
        ko: "Google 문의: https://support.google.com/policies/contact/general_privacy_form. 국외 이전을 원하지 않으면 양식을 제출하지 말고 02-508-0586으로 다른 등록 방법을 문의해 주세요.",
      },
    ],
  },
  {
    title: { en: "Sharing with others", ko: "제3자 제공" },
    body: [
      {
        en: "The Company does not give personal information to a third party without consent, unless the law requires it, and does not sell it.",
        ko: "회사는 법령에 따른 경우를 제외하고 동의 없이 개인정보를 제3자에게 제공하지 않으며, 판매하지 않습니다.",
      },
    ],
  },
  {
    title: { en: "Children under 14", ko: "만 14세 미만 아동" },
    body: [
      {
        en: "If the student representative is under 14, a parent or legal guardian must agree before the student’s information is submitted. The guardian can use all of the rights below for the child.",
        ko: "학생 대표가 만 14세 미만이면 정보를 제출하기 전에 법정대리인의 동의가 필요합니다. 법정대리인은 아동을 대신하여 아래의 모든 권리를 행사할 수 있습니다.",
      },
    ],
  },
  {
    title: { en: "Deletion", ko: "개인정보의 파기" },
    body: [
      {
        en: "When the period above ends, the information is deleted without delay so that it cannot be restored. Records the law requires are kept separately.",
        ko: "보유 기간이 끝나면 복구할 수 없는 방법으로 지체 없이 파기합니다. 법령상 보존이 필요한 기록은 분리하여 보관합니다.",
      },
    ],
  },
  {
    title: { en: "Your rights", ko: "정보주체의 권리" },
    body: [
      {
        en: "You can ask to see, correct or delete your information, ask us to stop using it, or withdraw your consent, by calling 02-508-0586.",
        ko: "개인정보의 열람, 정정, 삭제, 처리정지 및 동의 철회를 02-508-0586으로 요청할 수 있습니다.",
      },
    ],
  },
  {
    title: { en: "Protection and cookies", ko: "안전성 확보조치 및 쿠키" },
    body: [
      {
        en: "Registrations are sent over an encrypted connection, and only staff who need them can open them. The registration page does not use advertising or analytics cookies.",
        ko: "등록 정보는 암호화된 통신으로 전송되며, 업무상 필요한 담당자만 열람할 수 있습니다. 등록 페이지는 광고 또는 분석용 쿠키를 사용하지 않습니다.",
      },
    ],
  },
  {
    title: { en: "Privacy officer", ko: "개인정보 보호책임자" },
    body: [
      {
        en: "이지영 (Representative), 02-508-0586. 201, 2F, 21 Samseong-ro 62-gil, Gangnam-gu, Seoul.",
        ko: "대표자 이지영, 02-508-0586. 서울특별시 강남구 삼성로62길 21, 2층 201호(대치동).",
      },
      {
        en: "You can also contact the Privacy Invasion Reporting Center (118) or the Personal Information Dispute Mediation Committee (1833-6972).",
        ko: "개인정보침해 신고센터(국번 없이 118) 또는 개인정보분쟁조정위원회(1833-6972)에도 상담·신고할 수 있습니다.",
      },
    ],
  },
];
