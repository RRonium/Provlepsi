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
  {
    name: "Faraz Ahmad",
    primary: ["Deep Learning", "Computer Vision", "Medical Imaging"],
    tags: [],
    bio: "Part of the team behind the Deep Learning and Computer Vision work in Provlepsi.",
    photo: `${BASE}/team/faraz.jpg`,
    linkedin: "https://www.linkedin.com/in/farazahmadverse",
    github: "https://github.com/fkhan85",
    log: "421 V",
  },
  {
    name: "Naveen Boddepalli",
    primary: ["AI/ML", "Full-Stack Dev"],
    tags: [],
    bio: "Built the platform making forecasting easy for you.",
    photo: `${BASE}/team/naveen.jpg`,
    linkedin: "https://www.linkedin.com/in/naveen-boddepalli-689056327/",
    github: "https://github.com/Naveen-Boddepalli",
    log: "512 N",
  },
];
