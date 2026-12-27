"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, Calendar, ArrowRight, ChevronDown } from "lucide-react";

const ABOUT_DROPDOWN_ITEMS = [
  { name: "Conference Overview", href: "#about", desc: "Theme, dates & venue" },
  { name: "1. Background & Rationale", href: "#about-background", desc: "Maqāṣid al-Shari'ah context" },
  { name: "2. About the Conference", href: "#about-conference", desc: "Mission & global forum" },
  { name: "3. Objectives", href: "#about-objectives", desc: "5 core academic goals" },
  { name: "4. Sub-Themes", href: "#about-subthemes", desc: "7 research tracks" },
  { name: "5. Expected Outcomes", href: "#about-outcomes", desc: "Publications & policy" },
  { name: "6. Target Audience", href: "#about-audience", desc: "Who should participate" },
  { name: "Call for Papers", href: "#about-call-for-papers", desc: "Guidelines & important dates" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setAboutDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { name: "Shari'ah Dept", href: "#department" },
    { name: "Season 1 Highlights", href: "#videos" },
    { name: "Gallery", href: "#gallery" },
    { name: "Research Papers", href: "#papers" },
    { name: "Event Registration", href: "#register" },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#064e3b] shadow-md border-b border-[#047857] py-3.5 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo and Brand */}
            <Link href="/" className="group flex items-center gap-3">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white p-1 shadow-md transition-transform duration-300 group-hover:scale-105 overflow-hidden shrink-0">
                <Image
                  src="/logo.png"
                  alt="IFC Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-base sm:text-lg font-black tracking-tight text-white">
                    IFC <span className="text-emerald-300">SEASON 2</span>
                  </span>
                  <span className="hidden sm:inline-block text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-800/80 text-emerald-200 uppercase tracking-wider border border-emerald-600/50">
                    Kalikavu
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-arabic text-sm text-emerald-200 font-medium">كلية الشريعة الإسلامية</span>
                  <span className="hidden md:inline text-[11px] text-emerald-100/70">
                    • Wafy Campus
                  </span>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1 bg-[#043d2e] px-4 py-1.5 rounded-full border border-emerald-700/60">
              {/* About IFC Dropdown */}
              <div
                ref={dropdownRef}
                className="relative"
                onMouseEnter={() => setAboutDropdownOpen(true)}
                onMouseLeave={() => setAboutDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setAboutDropdownOpen((prev) => !prev)}
                  aria-expanded={aboutDropdownOpen}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-100 hover:text-white hover:bg-emerald-700/50 rounded-full transition-all duration-200"
                >
                  <span>About IFC</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      aboutDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {aboutDropdownOpen && (
                  <div className="absolute left-0 top-full pt-2 w-72 z-50">
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-2xl p-2 text-slate-800">
                      <div className="px-3 py-2 border-b border-slate-100 mb-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-[#047857]">
                          2nd International Fiqh Conference
                        </p>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        {ABOUT_DROPDOWN_ITEMS.map((item) => (
                          <a
                            key={item.href}
                            href={item.href}
                            onClick={() => setAboutDropdownOpen(false)}
                            className="flex flex-col px-3 py-2 rounded-xl hover:bg-emerald-50 transition-colors group"
                          >
                            <span className="text-xs font-bold text-slate-900 group-hover:text-[#047857]">
                              {item.name}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {item.desc}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-100 hover:text-white hover:bg-emerald-700/50 rounded-full transition-all duration-200"
                >
                  {link.name}
                </a>
              ))}
            </nav>

            {/* CTA Button */}
            <div className="hidden sm:flex items-center gap-3">
              <a
                href="#register"
                className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider text-[#064e3b] bg-white hover:bg-emerald-50 shadow-md transition-all duration-300 transform hover:-translate-y-0.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Register Now</span>
              </a>
            </div>

            {/* Mobile Hamburger Toggle */}
            <div className="flex lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-xl bg-[#043d2e] border border-emerald-700 text-white"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden bg-black/50 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div className="fixed top-20 right-4 left-4 p-6 rounded-3xl bg-[#064e3b] border border-emerald-700 shadow-2xl flex flex-col gap-3 text-white max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-700">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">Navigation</span>
              <span className="font-arabic text-sm text-emerald-100">حرم الوافي الجامعي</span>
            </div>

            {/* Mobile Expandable About IFC Dropdown */}
            <div className="border-b border-emerald-700/60 pb-2">
              <button
                type="button"
                onClick={() => setMobileAboutOpen((prev) => !prev)}
                className="w-full flex items-center justify-between py-2 text-base font-semibold text-white"
              >
                <span>About IFC</span>
                <ChevronDown
                  className={`w-4 h-4 text-emerald-300 transition-transform duration-200 ${
                    mobileAboutOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobileAboutOpen && (
                <div className="pl-3 mt-1 mb-2 flex flex-col gap-1 border-l-2 border-emerald-500/50">
                  {ABOUT_DROPDOWN_ITEMS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-1.5 px-2.5 rounded-xl text-sm font-medium text-emerald-100 hover:text-white hover:bg-emerald-800/50 transition-colors"
                    >
                      {item.name}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2 text-base font-semibold text-emerald-100 hover:text-white transition-colors"
              >
                <span>{link.name}</span>
                <ArrowRight className="w-4 h-4 text-emerald-300" />
              </a>
            ))}
            <div className="pt-3 border-t border-emerald-700">
              <a
                href="#register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm uppercase tracking-wider text-[#064e3b] bg-white shadow-lg"
              >
                <Calendar className="w-4 h-4" />
                Event Registration
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
