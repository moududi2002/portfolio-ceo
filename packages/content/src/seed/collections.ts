import type { Award, Education, Experience, Interest, Membership, Reviewing, Service, SkillGroup, Supervision } from "../types.js";

const GSU = "Georgia Southern University";
const GSU_PLACE = "Statesboro, GA, USA";
const NITER = "National Institute of Textile Engineering and Research (NITER)";
const NITER_PLACE = "Constituent Institute of the University of Dhaka, Savar, Bangladesh";
const MBSTU = "Mawlana Bhashani Science and Technology University";
const KYAU = "Khwaja Yunus Ali University (KYAU)";

export const interests: Interest[] = [
  { name: "Cyber Security", icon: "shield", keywords: ["security", "secure", "attack", "intrusion", "forensic", "authentication", "forger", "deepfake", "ddos", "drdos"] },
  { name: "Artificial Intelligence", icon: "brain", keywords: ["artificial intelligence", "ai", "explainable", "deep learning", "deep neural", "convolutional", "deepseek"] },
  { name: "Quantum Sensing and Wearables", icon: "atom", keywords: ["quantum", "wearable", "non-invasive", "noninvasive", "helmet"] },
  { name: "Blockchain", icon: "blocks", keywords: ["blockchain", "distb", "distblock"] },
  { name: "Machine Learning and Federated Learning", icon: "circuit", keywords: ["machine learning", "federated", "ensemble", "prifl"] },
  { name: "Internet of Things", icon: "devices", keywords: ["iot", "internet of things", "internet of medical things", "smart"] },
];

export const education: Education[] = [
  { degree: "PhD in Applied Computing", institution: GSU, location: GSU_PLACE, period: "Fall 2025 – present", result: "GPA 4.00 / 4.00", note: "Current" },
  { degree: "M.Sc. in Computer Science and Engineering", institution: MBSTU, location: "Tangail, Bangladesh", period: "2016 – 2020", result: "GPA 4.00 / 4.00", note: "1st position" },
  { degree: "B.Sc. in Computer Science and Engineering", institution: MBSTU, location: "Tangail, Bangladesh", period: "2012 – 2016", result: "GPA 3.83 / 4.00", note: "2nd position" },
];

export const experience: Experience[] = [
  { role: "Presidential Doctoral Research Fellow", kind: "research", organization: GSU, location: GSU_PLACE, period: "2026 – 2027", description: "Research on IoT-based smart healthcare, bioinformatics, quantum-driven sensing and wearable intelligence for next-generation healthcare applications." },
  { role: "Graduate Teaching Assistant", kind: "research", organization: GSU, location: GSU_PLACE, period: "Summer 2026", description: "Assisted with course delivery, student mentoring and evaluation for graduate-level computing courses." },
  { role: "Graduate Research Assistant", kind: "research", organization: GSU, location: GSU_PLACE, period: "Fall 2025 – Spring 2026", description: "Worked on quantum-driven sensing and wearable intelligence in next-generation body area networks." },
  { role: "Assistant Professor", kind: "professional", organization: NITER, location: NITER_PLACE, period: "March 2023 – August 2025", description: "" },
  { role: "Coordinator", kind: "professional", organization: NITER, location: NITER_PLACE, period: "November 2022 – August 2025", description: "" },
  { role: "Lecturer", kind: "professional", organization: NITER, location: NITER_PLACE, period: "January 2020 – March 2023", description: "" },
  { role: "Lecturer", kind: "professional", organization: "Green University of Bangladesh (GUB)", location: "Dhaka, Bangladesh", period: "May 2019 – November 2019", description: "" },
  { role: "Lecturer", kind: "professional", organization: KYAU, location: "Sirajganj, Bangladesh", period: "April 2018 – May 2019", description: "" },
  { role: "Lecturer", kind: "professional", organization: "International Islamic University Chittagong", location: "Chattogram, Bangladesh", period: "November 2017 – March 2018", description: "" },
];

const drive = (id: string) => `https://drive.google.com/file/d/${id}/view?usp=sharing`;

export const awards: Award[] = [
  { title: "Georgia Southern Presidential Doctoral Research Fellowship", issuer: GSU, year: "2026 – 2027", link: "", description: "Prestigious university-wide fellowship awarded to outstanding doctoral researchers.", featured: true },
  { title: "Averitt Award for Excellence in Graduate Research", issuer: "Jack N. Averitt College of Graduate Studies, Georgia Southern University", year: "2026", link: "", description: "", featured: true },
  { title: "Award for Excellence in Research, Gold Medal", issuer: "President Award, Bangladesh Textile Mills Association (BTMA)", year: "2023 – 2024", link: drive("1_PKFzQg7xUV6sAsbx_TEjbx6z5Dm250S"), description: "", featured: true },
  { title: "Top 2% Scientists Worldwide", issuer: "Elsevier–Stanford University rankings", year: "2024, 2025", link: drive("16k4TMw0JqolSOumuTz6a6MhGRpLTmk3i"), description: "", featured: true },
  { title: "Highly Cited Paper", issuer: "Clarivate Web of Science", year: "", link: "", description: "Top 1% most-cited paper worldwide in smart healthcare and AI.", featured: false },
  { title: "Second Best Poster Presentation Award", issuer: "Research Fair, Center for Research and Industrial Relation (CRIR), NITER", year: "2026", link: drive("1ntKht5goRDLETNLY3tWatXliHk0enbO8"), description: "", featured: false },
  { title: "Top Cited Article Award", issuer: "Transactions on Emerging Telecommunications Technologies (Wiley)", year: "2025", link: drive("1BQQTQenSN9N1pu__kI9U8H-O51LpuwZm"), description: "For “BlockSD-5GNet: Enhancing security of 5G network through blockchain-SDN with ML-based bandwidth prediction”.", featured: false },
  { title: "Top Cited Article Award", issuer: "International Journal of Communication Systems (Wiley)", year: "2023", link: drive("1hcJAWiofljmM5gYpzA5OoxyYzmwXuLfp"), description: "For “Impacts of blockchain in software-defined Internet of Things ecosystem with Network Function Virtualization for smart applications”.", featured: false },
  { title: "Top Viewed Article Recognition", issuer: "International Journal of Communication Systems (Wiley)", year: "", link: drive("19FRwIpzt60-OHrjuVPSmTi5zP0NPtO9P"), description: "", featured: false },
  { title: "Best Paper Award, First Runner-Up", issuer: "2nd International Conference on Trends in Computational and Cognitive Engineering (TCCE)", year: "2020 – 2021", link: drive("1dXp86vf8LBY3GwuqCrDBYLLh4mg9IWib"), description: "", featured: false },
  { title: "Best Speaker Award", issuer: "Faculty Members’ Spot Speech Competition, Khwaja Yunus Ali University", year: "2018", link: "", description: "", featured: false },
  { title: "University Faculty Award (Topper)", issuer: MBSTU, year: "2013 – 2014", link: "", description: "", featured: false },
  { title: "Scientific and Technical Committee Member", issuer: "2nd International Competition for Young Researchers", year: "2022", link: drive("1Sd9bBung7h84qpfcmCvMf8-wVl7Z8Lyk"), description: "", featured: false },
  { title: "Competition Secretariat Member", issuer: "1st International Poster Competition on Achieving Sustainable Development Goals in Developing Countries", year: "2021", link: drive("14nO9_VmA1ECjzSMDEnKD5sRtbdDJk6Gp"), description: "", featured: false },
  { title: "Board Scholarship", issuer: "Bangladesh", year: "2008 – 2009", link: "", description: "", featured: false },
];

export const supervision: Supervision[] = [
  { title: "Explainable Framework for Dementia Risk Prediction", year: "2025", description: "Explainable machine learning and deep learning models." },
  { title: "PriFL-XAI: Privacy-Preserving Federated Learning for Monkeypox Detection", year: "2025", description: "Federated learning with GANs and explainable AI." },
  { title: "Advanced Hydro-Informatic Modeling for Flood Prediction", year: "2024", description: "Neural networks, federated learning and explainable AI." },
  { title: "Astha", year: "2020", description: "Android-based freelancing service application." },
  { title: "Blood Bank", year: "2020", description: "Android system for blood donation and donor coordination." },
  { title: "My Doctor", year: "2019", description: "Region-wise doctor information and appointment support application." },
  { title: "Tourist Guide", year: "2019", description: "Location-based Android application for tourist assistance in Bangladesh." },
];

export const skills: SkillGroup[] = [
  { name: "Programming languages", items: ["Python", "C", "C++", "Java"] },
  { name: "Machine learning and data analysis", items: ["PyTorch", "NumPy", "Scikit-learn", "TensorFlow", "XAI libraries"] },
  { name: "Blockchain and IoT platforms", items: ["Hyperledger Fabric", "Ethereum", "Raspberry Pi"] },
  { name: "Databases", items: ["MySQL", "Oracle", "SQLite"] },
  { name: "Web technologies", items: ["HTML", "CSS", "JavaScript", "Django"] },
  { name: "Tools and version control", items: ["Git", "Overleaf", "LaTeX", "Prezi"] },
];

export const service: Service[] = [
  { role: "Coach, DUET Inter-University Programming Contest (IUPC) 2025", organization: "NITER", period: "2025", description: "Guided and prepared undergraduate students for inter-university competitive programming." },
  { role: "Coach, Kite Games Inter-University Programming Contest, SUST CSE Carnival 2024", organization: "NITER", period: "2024", description: "Mentored undergraduate teams for national-level competitive programming." },
  { role: "Coach, ICPC Asia Dhaka Regional Contest 2023", organization: "NITER", period: "2023", description: "Prepared undergraduate students for competitive programming; the team earned an Honorable Mention at the regional level." },
  { role: "Student Advisor, Department of Computer Science and Engineering", organization: "NITER", period: "2020 – 2025", description: "" },
  { role: "Convener, NITER Scholarship Committee", organization: "NITER", period: "2020 – 2025", description: "" },
  { role: "Advisor, Computer Club", organization: "NITER", period: "2020 – 2025", description: "" },
  { role: "Convener, Enterprise Resource Planning (ERP) System Implementation", organization: "NITER", period: "2020 – 2025", description: "" },
  { role: "Moderator and Batch Coordinator, Department of Computer Science and Engineering", organization: KYAU, period: "2018 – 2019", description: "" },
];

const journals = [
  "IEEE Internet of Things",
  "IEEE Transactions on Network and Service Management",
  "Information Fusion",
  "Artificial Intelligence Review",
  "Peer-to-Peer Networking and Applications",
  "PeerJ Computer Science",
  "IEEE Open Journal of the Communications Society",
  "IEEE Access",
  "Biomedical Signal Processing and Control",
  "IEEE Systems Journal",
  "Scientific Reports",
  "Transactions on Emerging Telecommunications Technologies (Wiley)",
  "Computers, Materials & Continua (CMC)",
  "Cluster Computing",
  "Journal of Cloud Computing",
  "Cogent Engineering",
  "Crop Design",
  "Computer Methods in Biomechanics and Biomedical Engineering",
  "Human-centric Computing and Information Sciences",
  "Informatics in Medicine Unlocked",
  "Journal of Visual Communication and Image Representation",
  "Automatika: Journal for Control, Measurement, Electronics, Computing and Communications",
  "Proceedings of Engineering and Technology Innovation",
  "International Journal of Information Security",
];
const conferences = [
  "AI-DCS 2024: Workshop on AI in Distributed Computing Systems, Jersey City, NJ, USA",
  "3rd International Conference on Sustainable Technologies for Industry 4.0 (STI 2022)",
  "2nd International Competition for Young Researchers (2022)",
  "1st International Poster Competition on Achieving SDGs in Developing Countries (2021)",
  "2nd International Conference on Sustainable Technologies for Industry 4.0 (STI 2021)",
];
export const reviewing: Reviewing[] = [
  ...journals.map((name) => ({ name, kind: "journal" })),
  ...conferences.map((name) => ({ name, kind: "conference" })),
];

export const memberships: Membership[] = [
  { organization: "Association for Computing Machinery (ACM)", grade: "Professional Member" },
  { organization: "IEEE", grade: "Graduate Student Member" },
  { organization: "Bangladesh Computer Society (BCS)", grade: "Graduate Member" },
  { organization: "Internet Society (ISOC)", grade: "Member" },
  { organization: "Raspberry Pi Foundation", grade: "Member" },
];
