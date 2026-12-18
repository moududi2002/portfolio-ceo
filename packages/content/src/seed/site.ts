import type { Site } from "../types.js";

export const site: Site = {
  name: "Anichur Rahman",
  position: "PhD student in Applied Computing",
  affiliation: "Georgia Southern University",
  location: "Statesboro, Georgia, USA",
  lead: "Researching wearable and IoT systems that monitor health without needles, and keeping that health data private with federated learning and blockchain.",
  bio: [
    "Anichur Rahman is a PhD student in Applied Computing at Georgia Southern University, where he is a Presidential Doctoral Research Fellow. His research covers cyber security, artificial intelligence, blockchain and quantum sensing.",
    "He holds an M.Sc. in Computer Science and Engineering (1st position) and a B.Sc. (2nd position) from Mawlana Bhashani Science and Technology University, Bangladesh. Before moving to Georgia he served as Assistant Professor and Coordinator at the National Institute of Textile Engineering and Research (NITER), a constituent institute of the University of Dhaka.",
    "His work has been recognized with the Averitt Award for Excellence in Graduate Research, the BTMA President Award gold medal, and a place among the world’s top 2% of scientists in the Elsevier–Stanford rankings of 2024 and 2025.",
  ].join("\n\n"),
  photo: "/anichur-rahman.webp",
  cv: "",
  stats: [
    { value: 75, suffix: "+", label: "peer-reviewed publications" },
    { value: 4490, suffix: "+", label: "citations on Google Scholar" },
    { value: 32, suffix: "", label: "h-index" },
    { value: 57, suffix: "", label: "i10-index" },
  ],
  recognition: [
    "Top 2% of scientists worldwide, Elsevier–Stanford, 2024 and 2025",
    "Highly cited paper, top 1% globally, Clarivate Web of Science",
  ],
  email: "ar36248@georgiasouthern.edu",
  emailAlt: "anis.mbstu.cse@gmail.com",
  phone: "",
  contactNote: "Open to collaboration and research opportunities. Write about a joint paper, a review invitation, a talk or student supervision.",
  links: [
    { kind: "scholar", url: "https://scholar.google.com/citations?user=-oDDex4AAAAJ&hl=en" },
    { kind: "orcid", url: "https://orcid.org/0000-0002-2691-1748" },
    { kind: "researchgate", url: "https://www.researchgate.net/profile/Anichur-Rahman" },
    { kind: "linkedin", url: "https://www.linkedin.com/in/eng-anichur-rahman-b12334138/" },
    { kind: "github", url: "https://github.com/arahman36248" },
  ],
  sections: [
    { key: "about", title: "About", visible: true, menu: "About" },
    { key: "interests", title: "Research interests", visible: true, menu: "" },
    { key: "publications", title: "Selected publications", visible: true, menu: "Publications" },
    { key: "experience", title: "Experience", visible: true, menu: "Experience" },
    { key: "education", title: "Education", visible: true, menu: "Education" },
    { key: "awards", title: "Awards and honors", visible: true, menu: "Awards" },
    { key: "supervision", title: "Supervision and mentoring", visible: true, menu: "" },
    { key: "skills", title: "Technical skills", visible: true, menu: "" },
    { key: "service", title: "Leadership and service", visible: true, menu: "" },
    { key: "reviewing", title: "Peer review", visible: true, menu: "" },
    { key: "memberships", title: "Professional memberships", visible: true, menu: "" },
    { key: "contact", title: "Get in touch", visible: true, menu: "Contact" },
  ],
  metaTitle: "Anichur Rahman, PhD researcher in AI and cyber security",
  metaDescription:
    "Academic portfolio of Anichur Rahman, PhD student at Georgia Southern University. Research in artificial intelligence, cyber security, blockchain and quantum sensing.",
};
