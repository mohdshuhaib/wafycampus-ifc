export interface GuestItem {
  id: string;
  name: string;
  image: string;
  designation: string;
  topicTitle: string;
  topicSubtitle?: string;
  badge: string;
}

export const CONFERENCE_GUESTS: GuestItem[] = [
  {
    id: "guest-1",
    name: "Dr. Abdulazeem Abozaid",
    image: "/Abdulazeem.jpeg",
    designation:
      "Professor of Islamic Law & Finance, College of Islamic Studies, Hamad Bin Khalifa University (HBKU)",
    topicTitle: "Islamic Finance & Contemporary Fiqh",
    topicSubtitle:
      "Reimagining Contemporary Islamic Finance through the Lens of Maqāṣid al-Sharīʿah: Principles, Challenges, and Future Horizons",
    badge: "Keynote Scholar 01",
  },
  {
    id: "guest-2",
    name: "Lukman Zakriyya",
    image: "/Lukman.jpeg",
    designation:
      "Professor of Islamic Jurisprudence, Department of Islamic Studies, Faculty of Arts, University of Abuja, Nigeria",
    topicTitle: "Compliance & Ethical AI",
    topicSubtitle:
      "Designing Ethical Artificial Intelligence & Islamic Modern Finance through the Lens of Maqasid al-Shariah",
    badge: "Keynote Scholar 02",
  },
  {
    id: "guest-3",
    name: "Dr. Izz al-Din bin Zagheeba",
    image: "/Zagheeba.jpeg",
    designation:
      "Chairman of the Shariah Fatwa and Supervisory Board of Al Salam Bank, Algeria; Member of the AAOIFI Standards Committee",
    topicTitle: "Classical Maqāṣid to Systems Thinking",
    topicSubtitle:
      "From Classical Maqāṣid to Contemporary Systems Thinking: Methodological Frameworks for Navigating Modern Global Challenges",
    badge: "Keynote Scholar 03",
  },
  {
    id: "guest-4",
    name: "Dr. Yusuf Husain Ahmed Azhari",
    image: "/Yusuf.jpeg",
    designation: "Head of the Department of Shari'ah",
    topicTitle: "Maqāsid al-Sharīah and Contemporary Ijtihād",
    badge: "Distinguished Speaker 04",
  },
  {
    id: "guest-5",
    name: "Hasan Wafy Mannarkad",
    image: "/Hasan.jpeg",
    designation:
      "Principal, Bafakhy Islamic and Arts College, Valavannur • Chairman, Academic Council of CIC",
    topicTitle: "FinTech Implementation & Shariah",
    topicSubtitle:
      "Islamic FinTech Implementation: Navigating Shariah Governance, Innovation, and Financial Inclusion",
    badge: "Distinguished Speaker 05",
  },
  {
    id: "guest-6",
    name: "Usman Wafy Pandallur",
    image: "/Usman.jpeg",
    designation: "PhD Researcher, Al-Azhar University, Cairo",
    topicTitle: "Artificial Intelligence (AI) & Maqāṣid",
    topicSubtitle:
      "Artificial Intelligence and Maqāṣid al-Sharīʿah: Ethical Governance and Responsible Implementation",
    badge: "Distinguished Speaker 06",
  },
  {
    id: "guest-7",
    name: "Dr. Jabir Ali Hudawi",
    image: "/Jabir.jpeg",
    designation:
      "Assistant Professor, Dept. of Fiqh and Usul al-Fiqh, Darul Huda Islamic University",
    topicTitle: "Sustainable Development Goals (SDGs) & Maqāṣid",
    topicSubtitle:
      "Aligning Global Sustainability with Maqāṣid al-Sharīʿah: Ethical Frameworks for Sustainable Development",
    badge: "Distinguished Speaker 07",
  },
];
