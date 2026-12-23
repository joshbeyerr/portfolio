import type { Brand } from "@/components/brand-mark";

export type Project = {
  slug: string;
  title: string;
  website?: string;
  category: string;
  duration: string;
  role: string;
  /** The opening lines: what it is, in plain words. */
  summary: string;
  /** Asked and answered. Items make a list, each with a short name. */
  sections: {
    question: string;
    answer?: string;
    items?: { name: string; body: string }[];
  }[];
  skills: string[];
  /** Square logo from /public. */
  logo?: string;
  /** Drawn as a plain shape that follows light and dark, instead of the logo. */
  brand?: Brand;
  image?: { src: string; width: number; height: number; alt: string };
  video?: { src: string; poster: string; width: number; height: number; alt: string };
};

export const profile = {
  name: "Joshua Beyer",
  role: "Software engineer and product-minded builder",
  location: "Toronto and London, Ontario",
  availability: "Open to internships, full-time roles, and select projects in 2026",
  email: "joshuabeyer2@gmail.com",
  manifesto:
    "I build digital products that feel calm, precise, and unmistakably useful.",
  introduction:
    "Computer science student and software engineer building across finance, AI tooling, maps, and product systems.",
  socialLinks: [
    { label: "GitHub", href: "https://github.com/joshbeyerr" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/joshua-beyer-8541b3199/",
    },
    { label: "Email", href: "mailto:joshuabeyer2@gmail.com" },
  ],
};

export const navigationItems = [
  { label: "Home", href: "/work" },
  { label: "Work", href: "/work#selected-work" },
  { label: "Resume", href: "/resume" },
  { label: "Contact", href: "/contact" },
];

/** Highlight colours in the Right Now card. */
export const brandColors = { td: "#34c759", lapis: "#5b9bf0" };

/** Logos on the GitHub graph, placed by hand. These are not start dates. Older than a year drops off. */
export const milestones: {
  date: string;
  label: string;
  /** What happened then, shown beside the marker when it is pointed at. */
  note: string;
  /** Square logo from /public. Without one, the label is shown as text. */
  logo?: string;
  href?: string;
}[] = [
  { date: "2026-02-15", label: "Lapis", note: "At Lapis since November 2025", logo: "/carousel/lapis_logo_.png", href: "/projects/lapis" },
  { date: "2026-08-15", label: "TD", note: "Full-time at TD since August", logo: "/carousel/td.jpg", href: "/projects/td-securities" },
];

export const projects: Project[] = [
  {
    slug: "td-securities",
    brand: "td",
    title: "TD Securities",
    category: "Work",
    duration: "Jan 2026 - Present",
    role: "Software Engineer",
    summary:
      "TD Securities is the investment bank within TD. I'm a full stack software engineer on the FICC Unified Desktop team. FICC stands for fixed income, currencies and commodities. We build applications for the trading floor and the middle office.",
    sections: [
      {
        question: "What have I built?",
        answer:
          "I've led two applications pretty much end to end, and both are in use today. Before them, the operations team worked through a lot of manual steps, moving between older applications and spreadsheets. Some of it couldn't be done at all. We gathered the requirements, pulled the data together and put it in one clear app.",
        items: [
          {
            name: "Money markets matching",
            body: "The middle office uses this to match money market trades. I took it from the first requirements to the front end, the back-end services and the SQL database behind them.",
          },
          {
            name: "FX matching",
            body: "This matches foreign exchange trades and swaps, and gives the middle office a dashboard to manage them. I led the architecture and the product design as well as the code.",
          },
          {
            name: "Unified desktop",
            body: "The platform our applications share. I've worked across it, using interop so that separate apps can talk to each other.",
          },
          {
            name: "Metals trading",
            body: "I've also worked on our metals trading application.",
          },
        ],
      },
      {
        question: "How do I work?",
        answer:
          "Closely with the people who use what I build. I talk with the business pretty much every week to gather requirements, pitch ideas and demo what's new. Our users test with us, and their feedback shapes the next version. I also work with my managers on becoming a better engineer, requirements gatherer and project lead.",
      },
      {
        question: "What did I do as an intern?",
        answer:
          "I did two four-month internships in 2026. The first was on the Market Risk Insights team. One endpoint there took 30 seconds to respond, when it didn't crash. I traced it to database calls that grew exponentially and got it down to a few seconds. I also built the team's first automated regression suites in Cucumber, and helped with a tool for managing failures across applications. The second was on FICC Unified Desktop, the team I'm on now. I worked with traders to make their applications easier and faster to use, and helped DevOps bring down our cloud costs.",
      },
    ],
    skills: ["React", "Node.js", "Java", "Golang", "SQL", "Solace", "Cucumber"],
    logo: "/carousel/td.jpg",
  },
  {
    slug: "lapis",
    brand: "lapis",
    title: "Lapis",
    category: "Work",
    duration: "Nov 2025 - Present",
    role: "Founding Engineer",
    summary:
      "Lapis makes Lumen, which is competitive intelligence for deep-tech R&D. You tell Lumen what you're building. It shows you who else is working on it, warns you when something moves toward your technology, and finds the open space nobody has claimed yet.",
    sections: [
      {
        question: "What do I do there?",
        answer:
          "I'm one of five people on the founding team. I lead the back end, the infrastructure and the data behind Lumen.",
      },
      {
        question: "What have I built?",
        items: [
          {
            name: "The data",
            body: "Lumen indexes more than 1.6 billion patents, papers and grants, and about 2 million new records arrive every week. I lead the systems that bring them in, store them and keep them current.",
          },
          {
            name: "The judgement",
            body: "New records are sorted and read with LLMs, which weigh their quality and how relevant they are to what you're building.",
          },
          {
            name: "Who's who",
            body: "One company can go by many names. I work on matching those names, so that everything linked to a company sits under that company.",
          },
        ],
      },
      {
        question: "What's the hardest part?",
        answer:
          "Making all of that work together. Building with LLMs is still so new that there's often no proven way to do it. I run a lot of experiments and evals to find out what works, and I've learned most of the architecture by building it.",
      },
    ],
    skills: ["Python", "FastAPI", "Postgres", "Supabase", "Redis", "DuckDB", "OpenAI", "Next.js", "TypeScript"],
    website: "https://lapistech.io",
    logo: "/carousel/lapis_logo_.png",
    video: {
      src: "/lapis/landscape.mp4",
      poster: "/lapis/landscape.webp",
      width: 1600,
      height: 818,
      alt: "The competitive landscape map in Lapis Lumen, with companies placed by how close they are to your technology",
    },
  },
  {
    slug: "cidel",
    title: "Cidel Asset Management",
    category: "Work",
    duration: "Apr 2024 - Sep 2024",
    role: "Software Development Intern",
    summary:
      "I built a secure internal banking platform, plus the automation around it. Work that people did by hand now runs in software.",
    sections: [
      {
        question: "What did I do?",
        items: [
          { name: "Hours to minutes", body: "I cut financial processing from hours to minutes with Python and C# pipelines." },
          { name: "$5M a year", body: "The platform was built for more than $5M in transactions a year." },
          { name: "Correct records", body: "I designed it around ACID transactions, so records stay correct." },
        ],
      },
    ],
    skills: ["Python", "C#", "Automation", "Banking systems"],
    brand: "cidel",
  },
  {
    slug: "in-between-spaces",
    title: "The In-Between Spaces",
    website: "https://the-in-between.vercel.app/",
    category: "Project",
    duration: "2026",
    role: "Product and frontend",
    summary:
      "A map of creative studios, coworking spots and other third spaces in Toronto. I built it for anyone who wants somewhere to go besides home and the office.",
    sections: [
      {
        question: "Where did it come from?",
        answer:
          "A friend and I kept working out of places like New Stadium, and wanted other people to find them too. I built the site. My friend and I promoted it at New Stadium and the other spaces we worked from.",
      },
      {
        question: "How does it work?",
        answer:
          "Every space is a label on the map and an entry in the list beside it. Click either one to fly there and read what the place is like. You can search, filter, or just wander around the city.",
      },
      {
        question: "What did I build?",
        items: [
          { name: "The map", body: "It's drawn with Mapbox, and made to work as well on a phone as on a laptop." },
          { name: "Suggestions", body: "Anyone can suggest a space. It looks up the address and places it on the map." },
          { name: "The admin side", body: "A private page for reviewing suggestions and keeping each space up to date." },
        ],
      },
    ],
    skills: ["React", "Mapbox", "Supabase", "Google Places", "Product design"],
    image: {
      src: "/projects/in-between.webp",
      width: 1440,
      height: 820,
      alt: "The In-Between Spaces, with a list of studios beside a dark map of Toronto",
    },
  },
  {
    slug: "get-resyd",
    title: "Get Resyd",
    website: "https://table-finder-sigma.vercel.app/",
    category: "Project",
    duration: "2026",
    role: "Product, frontend and automation",
    summary:
      "Get Resyd watches a restaurant on Resy for open tables, and can book one the moment it appears. I built all of it.",
    sections: [
      {
        question: "Why did I make it?",
        answer:
          "I've been the person looking for a table at the last minute, and wanted to help anyone else in that spot. It's also a bit nostalgic. I used to build bots that watched for limited sneakers and bought them, and I missed that kind of problem. AI can do some of this now, but I still think it's a cool project.",
      },
      {
        question: "How does it work?",
        answer:
          "Search for a restaurant or paste its Resy link, then pick a date and a party size. It can email you when a table opens, or book it for you. If nothing is free, it keeps checking.",
      },
      {
        question: "Does it actually work?",
        answer:
          "Yes. It has found tables for hundreds of people, me included. The screenshot above is a real booking at Danny's Pizza Tavern. My favourite was a table at Casa Paco for my anniversary dinner, which is a tough one to get.",
      },
      {
        question: "What did I build?",
        items: [
          { name: "The site", body: "One short form, then a list that shows each step as it happens." },
          { name: "The booking service", body: "A Python service that finds open tables, books them, and keeps watching in the background." },
        ],
      },
    ],
    skills: ["Next.js", "React", "Python", "FastAPI", "Product design"],
    image: {
      src: "/projects/get-resyd.webp",
      width: 1424,
      height: 658,
      alt: "Get Resyd showing every booking step complete, with a table reserved for 10:15 PM",
    },
  },
  {
    slug: "kic-product-acquisition",
    title: "Sneaker Commerce Systems",
    category: "Work",
    duration: "Nov 2021 - Aug 2025",
    role: "Founder",
    summary:
      "I ran a sneaker resale business and wrote the software behind it. It reached roughly $2M in revenue.",
    sections: [
      {
        question: "What did I do?",
        items: [
          { name: "The bots", body: "They watched for limited releases and bought them: Jordans, Yeezys, Nike, Adidas, Supreme." },
          { name: "Pricing and stock", body: "I automated pricing and inventory tracking across marketplaces." },
          { name: "What to buy", body: "I used the numbers to decide what to buy and what to skip." },
        ],
      },
      {
        question: "What was the biggest win?",
        answer: "It's tough to pick one. It was years of wins. The one that lasted is Python, which I learned so I could build these tools.",
      },
    ],
    skills: ["Python", "Automation", "Pricing", "Analytics"],
    brand: "kic",
  },
  {
    slug: "cohere-ai",
    title: "Cohere",
    category: "Work",
    duration: "Sep 2025 - Jan 2026",
    role: "ML Data Annotation (Contract)",
    summary:
      "I annotated and evaluated the language data Cohere uses to train and benchmark its models.",
    sections: [
      {
        question: "What did I do?",
        items: [
          { name: "Labelling", body: "I labelled text for training their models. Some of it was English, some was code." },
          { name: "Benchmarks", body: "I evaluated the data used to benchmark them." },
          { name: "Reviews", body: "I reviewed datasets for quality." },
        ],
      },
      {
        question: "What did I learn?",
        answer:
          "How powerful these models are, and how sensitive they are to what's around them. Without good boundaries they start making things up and go off the rails quickly.",
      },
      {
        question: "What stuck with me?",
        answer:
          "The people. It was my way into Toronto's AI scene, and I got to visit Cohere's beautiful office. I hope to be back.",
      },
    ],
    skills: ["NLP", "Model evaluation", "Data quality"],
    logo: "/carousel/cohere_ai_logo.png",
  },
  {
    slug: "deloe",
    title: "Deloe",
    website: "https://deloe-app.vercel.app/home",
    category: "Project",
    duration: "2025",
    role: "Full-stack",
    summary:
      "Deloe matches students who are moving with other students who own a car or truck. It costs less than hiring movers.",
    sections: [
      {
        question: "What did I do?",
        items: [
          { name: "Development", body: "I built it with one other person working alongside me. The founders ran the business and the plan." },
          { name: "Matching", body: "I built the matching between students and movers." },
          { name: "Booking", body: "I designed the booking and pricing flow." },
          { name: "Mover dashboard", body: "I made a dashboard where movers manage their jobs." },
        ],
      },
      {
        question: "Where did it go?",
        answer:
          "Deloe used the site I built to get into the Morrissette entrepreneurship program at Western's Ivey Business School, and came away with funding.",
      },
    ],
    skills: ["Frontend", "Matching", "Pricing", "Product design"],
    brand: "deloe",
  },
  {
    slug: "brooklyn-org",
    title: "Brooklyn Org",
    category: "Project",
    duration: "2025",
    role: "Design study",
    summary:
      "A short study in what a civic identity could look like when it borrows from editorial posters.",
    sections: [],
    skills: ["Typography", "Editorial layout", "Identity"],
  },
  {
    slug: "cadillac",
    title: "Cadillac",
    category: "Project",
    duration: "2025",
    role: "Design study",
    summary:
      "A self-initiated brand study: a black field, a little chrome, and as little else as possible.",
    sections: [],
    skills: ["Art direction", "Brand study"],
  },
  {
    slug: "allup",
    title: "allup",
    category: "Project",
    duration: "2025",
    role: "Design study",
    summary:
      "A quick visual study where one oversized wordmark carries the whole composition.",
    sections: [],
    skills: ["Typography", "Color", "Layout"],
  },
  {
    slug: "mucho",
    title: "Mucho",
    category: "Project",
    duration: "2025",
    role: "Design study",
    summary:
      "A poster study in paper texture, print cues and a softer green.",
    sections: [],
    skills: ["Art direction", "Texture", "Typography"],
  },
  {
    slug: "westernu-ai",
    title: "WesternU AI",
    category: "Volunteer",
    duration: "Sep 2023 - Apr 2025",
    role: "Director of Finance",
    summary:
      "I ran the finances for Western University's AI club and built the tools we used to find sponsors.",
    sections: [
      {
        question: "What did I do?",
        items: [
          { name: "The budget", body: "I managed a few thousand dollars, for a club with hundreds of members." },
          { name: "Spending", body: "I handled reimbursements and event spending." },
          { name: "Finding sponsors", body: "I wrote Python tools that used AI to find potential sponsors." },
        ],
      },
    ],
    skills: ["Python", "AI workflows", "Budgeting", "Outreach"],
    logo: "/carousel/westernuai_logo_transparent.png",
  },
];

export const contactChannels = [
  {
    label: "Email",
    value: "joshuabeyer2@gmail.com",
    href: "mailto:joshuabeyer2@gmail.com",
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/joshua-beyer-8541b3199",
    href: "https://www.linkedin.com/in/joshua-beyer-8541b3199/",
  },
  {
    label: "GitHub",
    value: "github.com/joshbeyerr",
    href: "https://github.com/joshbeyerr",
  },
  {
    label: "X",
    value: "x.com/JoshBeyer8",
    href: "https://x.com/JoshBeyer8",
  },
  {
    label: "Beli",
    value: "beliapp.co/profile/joshbeyer",
    href: "https://beliapp.co/profile/joshbeyer",
  },
];
