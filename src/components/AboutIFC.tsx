"use client";

import {
  Sparkles,
  Calendar,
  MapPin,
  Building2,
  BookOpen,
  Compass,
  Target,
  Layers,
  Award,
  Users,
  CheckCircle2,
  Globe2,
  Cpu,
  Scale,
  Leaf,
  Handshake,
  FileText,
  Mail,
  Clock
} from "lucide-react";

const OBJECTIVES = [
  {
    num: "01",
    title: "Revitalize Maqāṣid-Based Ijtihād",
    desc: "Explore methodological frameworks for applying Maqāṣid al-Shari'ah to unprecedented legal, technological, and financial challenges.",
    icon: Scale
  },
  {
    num: "02",
    title: "Evaluate Emerging Technologies",
    desc: "Critically examine Artificial Intelligence, digital ethics, and FinTech innovations through the lens of Islamic ethical principles.",
    icon: Cpu
  },
  {
    num: "03",
    title: "Advance Ethical Finance & Social Justice",
    desc: "Assess contemporary Shari'ah screening standards in capital markets and highlight the transformative potential of Zakāh, Waqf, and Islamic social finance in achieving equitable wealth distribution.",
    icon: Building2
  },
  {
    num: "04",
    title: "Align with Global Sustainability",
    desc: "Articulate an Islamic paradigm for environmental stewardship and the Sustainable Development Goals (SDGs).",
    icon: Leaf
  },
  {
    num: "05",
    title: "Foster Interdisciplinary Dialogue",
    desc: "Encourage collaborative research between traditional Shari'ah scholars and modern domain experts.",
    icon: Handshake
  }
];

const SUB_THEMES = [
  "Maqāṣid al-Shari'ah and Contemporary Ijtihad.",
  "Maqāṣid Framework for AI and Digital Ethics.",
  "Maqāṣid-driven Islamic Fintech and Digital Assets.",
  "Sustainable Development Goals (SDGs) with Maqāṣid al-Shari'ah.",
  "Maqāṣid of Islamic Social Finance Tools and Its Prospects and Challenges in India.",
  "Achieving Equitable Wealth Distribution and Socio-economic Justice through Maqāṣid al-Shari'ah.",
  "Maqāṣid-Based Evaluation of Contemporary Shariah Screening Standards in Capital Markets."
];

const SUBMISSION_GUIDELINES = [
  "Papers may be submitted in English or Malayalam.",
  "Abstracts should be between 250–300 words.",
  "Presentations will be held in Hybrid Mode.",
  "Best Paper Awards will be presented with cash prizes.",
  "Submissions on other topics related to the conference theme are also welcomed."
];

const IMPORTANT_DATES = [
  { date: "December 30, 2026", label: "Abstract Submission" },
  { date: "January 03, 2027", label: "Notification of Acceptance" },
  { date: "January 25, 2027", label: "Full Paper Submission" },
  { date: "January 31, 2027", label: "Paper Presentation" }
];

const EXPECTED_OUTCOMES = [
  {
    title: "Edited Volume & Proceedings",
    desc: "Publication of selected peer-reviewed papers in an edited volume / conference proceedings."
  },
  {
    title: "Actionable Policy Recommendations",
    desc: "Formulate practical policy guidance for Islamic financial institutions, technology developers, and social finance practitioners."
  },
  {
    title: "Next-Generation Scholarship",
    desc: "Nurture a new generation of researchers proficient in interdisciplinary Maqāṣid scholarship."
  }
];

const TARGET_AUDIENCE = [
  "Islamic Jurists (Fuqahāʾ)",
  "Academicians",
  "Economists",
  "FinTech Professionals",
  "Policy Analysts",
  "Doctoral & Postgraduate Researchers",
  "Undergraduate Students"
];

export default function AboutIFC() {
  return (
    <section id="about" className="relative pt-24 pb-20 md:py-28 bg-[#f5f5f7] overflow-hidden scroll-mt-16">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* ============================================================ */}
        {/* MAIN CONFERENCE HEADER & KEY METADATA */}
        {/* ============================================================ */}
        <div className="p-6 sm:p-12 lg:p-14 rounded-3xl bg-white border border-slate-200 shadow-[0_10px_35px_-5px_rgba(0,0,0,0.06)] text-center">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#047857] text-xs font-black uppercase tracking-widest shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#059669]" />
              <span>Wafy Campus Kalikavu • Faculty of Islamic Jurisprudence</span>
            </div>

            <div className="font-arabic text-xl text-[#047857] font-medium tracking-wide">
              كلية الشريعة الإسلامية
            </div>
          </div>

          {/* Title */}
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-[#1d1d1f] leading-tight mb-6">
            <span className="text-[#047857]">2nd International</span>{" "}
            <span className="block sm:inline text-slate-900">Fiqh Conference</span>
          </h2>

          {/* Main Theme Callout */}
          <div className="max-w-4xl mx-auto p-5 sm:p-7 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40 border border-emerald-200/80 mb-8">
            <span className="inline-block text-[11px] font-black uppercase tracking-widest text-[#047857] bg-emerald-100/80 px-3 py-1 rounded-full mb-2">
              Conference Theme
            </span>
            <p className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug">
              Application of Maqāṣid al-Shari&apos;ah in Technology, Finance, and Sustainable Development
            </p>
          </div>

          {/* Key Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left max-w-5xl mx-auto">
            <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-[#f5f5f7] border border-slate-200/80">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#047857] shrink-0 shadow-xs">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Dates
                </div>
                <div className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                  January 29–30, 2027
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-[#f5f5f7] border border-slate-200/80">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#047857] shrink-0 shadow-xs">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Venue
                </div>
                <div className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                  Wafy Campus, Kalikavu, Kerala, India
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-[#f5f5f7] border border-slate-200/80">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#047857] shrink-0 shadow-xs">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Organized By
                </div>
                <div className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                  Department of Shari&apos;ah &amp; Wafy Campus
                </div>
              </div>
            </div>
          </div>

          {/* Quick In-Section Navigation Pills */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-center gap-2">
            {[
              { label: "1. Background & Rationale", href: "#about-background" },
              { label: "2. About Conference", href: "#about-conference" },
              { label: "3. Objectives", href: "#about-objectives" },
              { label: "4. Sub-Themes (7)", href: "#about-subthemes" },
              { label: "5. Expected Outcomes", href: "#about-outcomes" },
              { label: "6. Target Audience", href: "#about-audience" },
              { label: "Call for Papers", href: "#about-call-for-papers" }
            ].map((pill) => (
              <a
                key={pill.href}
                href={pill.href}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 hover:bg-[#047857] text-slate-700 hover:text-white border border-slate-200/80 transition-colors"
              >
                {pill.label}
              </a>
            ))}
          </div>
        </div>

        {/* ============================================================ */}
        {/* 1. BACKGROUND AND RATIONALE */}
        {/* ============================================================ */}
        <div
          id="about-background"
          className="scroll-mt-24 p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#047857] shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-[#047857]">
                Section 01
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Background and Rationale
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Academic Narrative */}
            <div className="lg:col-span-7 space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              <p>
                The twenty-first century is characterized by unprecedented advancements in digital technologies, complex financial architectures, and pressing global sustainability challenges. While artificial intelligence, financial technology (FinTech), and global capital markets are reshaping human interaction and economic governance, they also raise critical ethical, legal, and socio-economic questions. Within Islamic jurisprudence (Fiqh), addressing these rapidly evolving realities requires moving beyond rigid, literalist interpretations toward a dynamic, purpose-driven methodology anchored in <strong className="text-slate-900">Maqāṣid al-Shari&apos;ah</strong> (the higher objectives of Islamic law).
              </p>
              <p>
                Historically, Maqāṣid al-Shari&apos;ah has served as the philosophical and ethical compass of Islamic legal thought, prioritizing the preservation of faith, life, intellect, lineage, and wealth while promoting public welfare (Maṣlaḥah) and preventing harm (Mafsadah). Today, applying this framework to emerging domains—such as algorithmic ethics, digital finance, Islamic social finance, and the United Nations Sustainable Development Goals (SDGs)—is essential for crafting holistic, ethical, and human-centric solutions for contemporary society.
              </p>
            </div>

            {/* Point-Based Core Pillars */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#047857]">
                Key Analytical Pillars
              </h4>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Purpose-Driven Fiqh:</strong> Moving beyond rigid literalism to dynamic Maqāṣid-based reasoning.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Five Higher Objectives:</strong> Preserving Faith, Life, Intellect, Lineage, and Wealth.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Ethical Balance:</strong> Promoting public welfare (<em>Maṣlaḥah</em>) and preventing harm (<em>Mafsadah</em>).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Emerging Domains:</strong> Algorithmic ethics, digital finance, Islamic social finance, and UN SDGs.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 2. ABOUT THE CONFERENCE */}
        {/* ============================================================ */}
        <div
          id="about-conference"
          className="scroll-mt-24 p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#047857] shrink-0">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-[#047857]">
                Section 02
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                About the Conference
              </h3>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
            Building on the academic momentum of its inaugural edition, the <strong className="text-slate-900">Department of Shari&apos;ah</strong> in collaboration with the <strong className="text-slate-900">Wafy Campus Students’ Union</strong> at Wafy Campus, Kalikavu, is organizing the <strong className="text-slate-900">2nd International Fiqh Conference</strong> on <strong className="text-slate-900">January 29–30, 2027</strong>. The conference aims to bridge classical Islamic legal scholarship with contemporary interdisciplinary research in technology, economics, and sustainability. It seeks to provide a global intellectual forum for jurists, economists, technologists, academicians, and young researchers to deliberate on how Maqāṣid al-Shari&apos;ah can guide ethical innovation and inclusive development.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
              <div className="text-xs font-black uppercase tracking-wider text-[#047857] mb-1">
                Collaborative Hosts
              </div>
              <p className="text-sm text-slate-700 font-medium">
                Department of Shari&apos;ah &amp; Wafy Campus Students’ Union, Kalikavu.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
              <div className="text-xs font-black uppercase tracking-wider text-[#047857] mb-1">
                Interdisciplinary Bridge
              </div>
              <p className="text-sm text-slate-700 font-medium">
                Classical Islamic legal scholarship meets modern technology, economics &amp; sustainability.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
              <div className="text-xs font-black uppercase tracking-wider text-[#047857] mb-1">
                Global Intellectual Forum
              </div>
              <p className="text-sm text-slate-700 font-medium">
                Connecting jurists, economists, technologists, academicians &amp; researchers worldwide.
              </p>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 3. OBJECTIVES OF THE CONFERENCE */}
        {/* ============================================================ */}
        <div
          id="about-objectives"
          className="scroll-mt-24 p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#047857] shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-[#047857]">
                Section 03
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Objectives of the Conference
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {OBJECTIVES.map((obj) => {
              const Icon = obj.icon;
              return (
                <div
                  key={obj.num}
                  className="p-6 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 hover:border-emerald-400 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#047857] shadow-xs">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-black font-mono text-[#047857] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                        {obj.num}
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                      {obj.title}
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {obj.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ============================================================ */}
        {/* 4. SUB-THEMES */}
        {/* ============================================================ */}
        <div
          id="about-subthemes"
          className="scroll-mt-24 p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#047857] shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-widest text-[#047857]">
                  Section 04
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Sub-Themes
                </h3>
              </div>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Original, unpublished research papers are invited across seven core sub-themes:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SUB_THEMES.map((theme, index) => (
              <div
                key={index}
                className="flex items-start gap-4 p-5 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 hover:border-emerald-400 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-[#047857] text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                  {index + 1}
                </div>
                <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug pt-0.5">
                  {theme}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3 text-xs sm:text-sm text-[#064e3b] font-medium">
            <BookOpen className="w-4 h-4 text-[#047857] shrink-0" />
            <span>
              Original research papers addressing other relevant dimensions of the main theme are also welcome.
            </span>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 5. EXPECTED OUTCOMES & 6. TARGET AUDIENCE */}
        {/* ============================================================ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 5. Expected Outcomes */}
          <div
            id="about-outcomes"
            className="scroll-mt-24 p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#047857] shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-[#047857]">
                    Section 05
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                    Expected Outcomes
                  </h3>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                The conference aspires to produce rigorous academic discourse culminating in lasting scholarly and practical impact:
              </p>

              <div className="space-y-4">
                {EXPECTED_OUTCOMES.map((outcome, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{outcome.title}</h4>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{outcome.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 6. Target Audience */}
          <div
            id="about-audience"
            className="scroll-mt-24 p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#047857] shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-[#047857]">
                    Section 06
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                    Target Audience
                  </h3>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                The conference welcomes participation and paper submissions from across both traditional Islamic institutions and modern universities worldwide:
              </p>

              <div className="flex flex-wrap gap-2.5 mb-6">
                {TARGET_AUDIENCE.map((audience, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-[#047857] text-xs sm:text-sm font-bold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{audience}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80 text-xs sm:text-sm text-slate-600 font-medium">
              Open to scholars and students from <strong className="text-slate-900">traditional Islamic institutions</strong> and <strong className="text-slate-900">modern universities worldwide</strong>.
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* CALL FOR PAPERS: SUBMISSION GUIDELINES & IMPORTANT DATES */}
        {/* ============================================================ */}
        <div
          id="about-call-for-papers"
          className="scroll-mt-24 p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#047857] shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-widest text-[#047857]">
                  2nd International Fiqh Conference
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Call for Papers
                </h3>
              </div>
            </div>

            <a
              href="mailto:shariaconference@gmail.com"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#047857] hover:bg-[#064e3b] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors self-start sm:self-auto"
            >
              <Mail className="w-4 h-4" />
              <span>shariaconference@gmail.com</span>
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Submission Guidelines */}
            <div className="lg:col-span-7 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#047857]">
                Submission Guidelines
              </h4>
              <div className="space-y-3">
                {SUBMISSION_GUIDELINES.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base text-slate-700 font-medium">
                      {item}
                    </span>
                  </div>
                ))}
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                  <Mail className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
                  <span className="text-sm sm:text-base text-slate-800 font-semibold">
                    Send your abstract and full paper to:{" "}
                    <a
                      href="mailto:shariaconference@gmail.com"
                      className="text-[#047857] underline hover:text-[#064e3b]"
                    >
                      shariaconference@gmail.com
                    </a>
                  </span>
                </div>
              </div>
            </div>

            {/* Important Dates */}
            <div className="lg:col-span-5 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#047857]">
                Important Dates
              </h4>
              <div className="space-y-3">
                {IMPORTANT_DATES.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-[#f5f5f7] border border-slate-200/80"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#047857] shrink-0 shadow-xs">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-wider text-[#047857]">
                        {item.date}
                      </div>
                      <div className="text-sm sm:text-base font-bold text-slate-900">
                        {item.label}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
