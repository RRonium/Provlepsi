const BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

export type Member = {
  name: string;
  role: string;
  /** Short line printed on the card, like a dossier note. */
  note: string;
  bio: string;
  focus: string[];
  photo?: string;
  linkedin?: string;
  log: string;
};

// Sample entries: swap in real names, roles, photos (public/team/*.jpg) and LinkedIn URLs.
export const TEAM: Member[] = [
  {
    name: "Ron",
    role: "Lead developer",
    note: "Builds the studio end to end: UI, engines and the forecasting pipeline.",
    bio: "Turned five standalone model scripts into a browser-native AutoML studio. Owns the interface, the Pyodide engine and deployment.",
    focus: ["Frontend", "Pyodide", "AutoML"],
    photo: `${BASE}/team/ron.jpg`,
    linkedin: "https://www.linkedin.com/",
    log: "01R AI",
  },
  {
    name: "Member 02",
    role: "Models & research",
    note: "Sample profile. Regression and tree models, tuning and validation.",
    bio: "Sample profile. Replace with this member's bio, role and LinkedIn link once the photo is in.",
    focus: ["Regression", "Validation"],
    log: "289 G",
  },
  {
    name: "Member 03",
    role: "Data & preprocessing",
    note: "Sample profile. Cleaning, feature lags and time-series splits.",
    bio: "Sample profile. Replace with this member's bio, role and LinkedIn link once the photo is in.",
    focus: ["Data", "Features"],
    log: "567 G",
  },
  {
    name: "Member 04",
    role: "Time-series & deep learning",
    note: "Sample profile. ARIMA, LSTM and forecast evaluation.",
    bio: "Sample profile. Replace with this member's bio, role and LinkedIn link once the photo is in.",
    focus: ["ARIMA", "LSTM"],
    log: "314 F",
  },
];
