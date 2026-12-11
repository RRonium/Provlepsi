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

// Slot 4 is a sample: swap in real names, tags, photos (public/team/*.jpg) and socials.
export const TEAM: Member[] = [
  {
    name: "Sannidhya Biswas",
    primary: ["Machine Learning", "AI Engineering", "Full-Stack Dev"],
    tags: [],
    bio: "Built the models and the platform that brought them to you.",
    photo: `${BASE}/team/ron.jpg`,
    linkedin: "https://www.linkedin.com/in/sannidhya-biswas-2726193ab",
    github: "https://github.com/RRonium",
    log: "01R AI",
  },
  {
    name: "Himanshu Kumar",
    primary: ["Deep Learning", "Web Developer"],
    tags: [],
    bio: "Part of the team that built the Deep Learning models powering Provlepsi.",
    photo: `${BASE}/team/himanshu.jpg`,
    linkedin: "https://www.linkedin.com/in/himanshu-kumar-4398212a5/",
    log: "289 G",
  },
  {
    name: "Abhishek Aryan",
    primary: ["AI Researcher"],
    tags: [],
    bio: "Part of the research team behind the AI driving Provlepsi's predictions.",
    photo: `${BASE}/team/abhishek.jpg`,
    linkedin: "https://www.linkedin.com/in/abhi-eversor/",
    github: "https://github.com/Abhi-eversor",
    log: "567 G",
  },
  { name: "Member 04", primary: ["Main domain"], tags: ["Sample tag"], bio: "Sample bio. One line on what this member built.", log: "314 F" },
];
