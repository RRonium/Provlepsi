const BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

export type Member = {
  name: string;
  /** Main domains, shown in ember under the name. */
  primary: string[];
  /** Other domains, shown after the main ones. */
  tags: string[];
  /** One-line bio under the tags. */
  bio: string;
  photo?: string;
  linkedin?: string;
  github?: string;
  log: string;
};

// Slots 2-4 are samples: swap in real names, tags, photos (public/team/*.jpg) and socials.
export const TEAM: Member[] = [
  {
    name: "Sannidhya Biswas",
    primary: ["Machine Learning", "AI Engineering"],
    tags: ["Finance", "Web Development"],
    bio: "Brought the forecasting models to your browser, then built the studio around them.",
    photo: `${BASE}/team/ron.jpg`,
    linkedin: "https://www.linkedin.com/in/sannidhya-biswas-2726193ab",
    github: "https://github.com/RRonium",
    log: "01R AI",
  },
  { name: "Member 02", primary: ["Main domain"], tags: ["Sample tag"], bio: "Sample bio. One line on what this member built.", log: "289 G" },
  { name: "Member 03", primary: ["Main domain"], tags: ["Sample tag"], bio: "Sample bio. One line on what this member built.", log: "567 G" },
  { name: "Member 04", primary: ["Main domain"], tags: ["Sample tag"], bio: "Sample bio. One line on what this member built.", log: "314 F" },
];
