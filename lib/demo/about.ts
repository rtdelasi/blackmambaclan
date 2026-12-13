export interface AboutTimelineRecord {
  date: string;
  title: string;
  description: string;
}

export interface AboutValueRecord {
  title: string;
  description: string;
}

export const DEMO_ABOUT_CONTENT = {
  status: "placeholder",
  isDemo: true,
  page: {
    eyebrow: "IDENTITY · EST. 2023",
    title: "About Black Mamba Clan",
    description:
      "Our origins, competitive philosophy, values, and organizational structure.",
  },
  placeholderLabel: "Placeholder copy · Demo content",
  sections: {
    history: { index: "01", eyebrow: "OUR STORY", title: "Our history" },
    direction: { index: "02", eyebrow: "DIRECTION", title: "Mission & vision" },
    values: { index: "03", eyebrow: "THE STANDARD", title: "Our values" },
    organization: {
      index: "04",
      eyebrow: "ORGANIZATION",
      title: "How the clan is organized",
    },
    differentiators: { index: "05", eyebrow: "OUR EDGE", title: "What makes us different" },
  },
  history: [
    {
      date: "2023",
      title: "A disciplined squad takes shape",
      description:
        "Black Mamba Clan begins with a small group of mobile competitors committed to improving together.",
    },
    {
      date: "2024",
      title: "First major silverware",
      description:
        "The squad turns its training standards into a first inter-clan tournament title.",
    },
    {
      date: "2025",
      title: "A stronger competitive structure",
      description:
        "Leadership, match-day operations, and player development become part of one shared standard.",
    },
    {
      date: "2026",
      title: "Competing on a wider stage",
      description:
        "The clan continues to test its tactics against regional and international competition.",
    },
  ] satisfies AboutTimelineRecord[],
  origin: {
    title: "Our origin",
    body: "Black Mamba Clan was formed to give ambitious eFootball Mobile players a focused place to compete, learn, and represent one another.",
  },
  purpose: {
    title: "Our purpose",
    body: "We build a reliable team environment where preparation, accountability, and shared improvement matter as much as the result.",
  },
  mission: {
    title: "Our mission",
    body: "Compete with discipline, develop every player, and make every match a reflection of the clan's standard.",
  },
  vision: {
    title: "Our vision",
    body: "Become a respected mobile esports organization known for consistent performance and a strong team culture.",
  },
  values: {
    title: "Our values",
    items: [
      {
        title: "Discipline",
        description:
          "Prepare with intent, respect the match rules, and stay composed under pressure.",
      },
      {
        title: "Accountability",
        description:
          "Own the result, communicate clearly, and follow through on team commitments.",
      },
      {
        title: "Brotherhood",
        description:
          "Share knowledge, support teammates, and make collective progress the priority.",
      },
      {
        title: "Respect",
        description:
          "Represent the clan with integrity in every lobby, scrim, and tournament.",
      },
    ] satisfies AboutValueRecord[],
  },
  competitivePhilosophy: {
    title: "Competitive philosophy",
    body: "Preparation creates options. We study opponents, agree on clear match plans, and adapt without losing our identity.",
  },
  culture: {
    title: "Our culture",
    body: "Our culture pairs high standards with useful feedback: challenge the performance, support the player, and keep improving together.",
  },
  structure: {
    title: "How the clan is organized",
    description:
      "A clear leadership group coordinates competitive direction, match operations, player development, and media.",
  },
  differentiators: {
    title: "What makes us different",
    items: [
      "A role-based leadership structure with clear responsibilities.",
      "Consistent match preparation and reliable competitive operations.",
      "A player-first approach to development, feedback, and recognition.",
    ],
  },
} as const;
