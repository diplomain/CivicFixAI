import { useState, useRef, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Globe, Check, ChevronDown, Search, Sparkles } from "lucide-react";
import { SUPPORTED_LANGUAGES, LANGUAGE_MAP, changeAppLanguage } from "../i18n/index.js";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/client.js";

export default function LanguageSelector({
  variant = "navbar", // "navbar" | "auth" | "settings" | "compact"
  className = "",
  showLabel = true,
}) {
  const { i18n, t } = useTranslation();
  const { user, setProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  const currentCode = i18n.language || "en";
  const currentLang = LANGUAGE_MAP[currentCode] || LANGUAGE_MAP.en;

  // Filter languages based on search query (matches both native name, English name, and code)
  const filteredLanguages = useMemo(() => {
    if (!search.trim()) return SUPPORTED_LANGUAGES;
    const q = search.toLowerCase().trim();
    return SUPPORTED_LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [search]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (open && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearch("");
    }
  }, [open]);

  // Handle language selection
  const handleSelect = async (code) => {
    changeAppLanguage(code);
    setOpen(false);

    // If user is authenticated, sync with backend
    if (user?.id) {
      try {
        const { data } = await api.put(`/users/${user.id}`, { preferredLanguage: code });
        if (data?.user && setProfile) {
          setProfile({ ...user, preferredLanguage: code, ...data.user });
        }
      } catch (err) {
        console.warn("Could not sync preferred language to backend:", err);
      }
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "ArrowDown" && !open) {
      setOpen(true);
    }
  };

  // VARIANT: Settings (Full grid for User Profile page)
  if (variant === "settings") {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Globe className="h-4 w-4 text-cyan-400" />
            <span>{t("profile.preferredLanguage", "Interface Language Preference")}</span>
          </label>
          <span className="text-xs text-cyan-400 font-bold bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 rounded-full">
            {currentLang.nativeName} ({currentLang.name})
          </span>
        </div>
        <p className="text-xs text-slate-400">
          {t("profile.languageHelp", "Select your primary language for the CivicFix portal, dashboards, and AI assistant.")}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = lang.code === currentCode;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelect(lang.code)}
                aria-pressed={isSelected}
                className={`relative flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "border-cyan-400 bg-gradient-to-b from-cyan-500/20 to-blue-600/30 text-white shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/50"
                    : "border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/50 hover:bg-white/10 hover:text-white"
                }`}
              >
                {isSelected && (
                  <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                )}
                <span className="text-base font-bold tracking-wide">{lang.nativeName}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">{lang.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // VARIANT: Auth Page Header Pill
  if (variant === "auth") {
    return (
      <div className={`relative ${className}`} ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={t("common.selectLanguage", "Select Language")}
          className="group inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xl shadow-lg transition-all duration-200 hover:border-cyan-400/60 hover:bg-white/15 hover:shadow-cyan-500/20 cursor-pointer"
        >
          <Globe className="h-4 w-4 text-cyan-300 group-hover:rotate-12 transition-transform duration-300" />
          <span className="font-bold text-white tracking-wide">{currentLang.nativeName}</span>
          <span className="text-slate-300 text-[11px] hidden sm:inline">({currentLang.name})</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
              open ? "rotate-180 text-cyan-300" : ""
            }`}
          />
        </button>

        {open && (
          <div
            role="listbox"
            aria-label="Available languages"
            className="absolute right-0 top-full mt-2 z-50 w-72 sm:w-80 overflow-hidden rounded-3xl border border-white/20 bg-[#0C162B]/95 p-3 shadow-2xl backdrop-blur-3xl ring-1 ring-cyan-500/30 animate-in fade-in zoom-in-95 duration-150"
          >
            {/* Search input */}
            <div className="relative mb-2.5">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-cyan-400" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder={t("common.search", "Search language...")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 pl-8.5 pr-3 py-1.5 text-xs text-white placeholder-slate-400 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50"
              />
            </div>

            {/* Language list */}
            <div className="max-h-64 overflow-y-auto thin-scroll space-y-1">
              {filteredLanguages.map((lang) => {
                const isSelected = lang.code === currentCode;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(lang.code)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? "bg-gradient-to-r from-cyan-500/25 to-blue-600/30 text-white font-bold border border-cyan-400/40"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-bold text-[13px]">{lang.nativeName}</span>
                      <span className="text-[10px] text-slate-400">{lang.name}</span>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-cyan-400 shrink-0" />}
                  </button>
                );
              })}
              {filteredLanguages.length === 0 && (
                <p className="py-4 text-center text-xs text-slate-400">
                  {t("common.noData", "No languages found")}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // DEFAULT VARIANT: Navbar & Header dropdown
  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("common.selectLanguage", "Select Language")}
        title={`${t("common.language", "Language")}: ${currentLang.nativeName}`}
        className="group relative flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-all duration-200 hover:border-blue-400 hover:text-blue-600 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-cyan-400/60 dark:hover:text-white dark:hover:bg-white/10 backdrop-blur cursor-pointer"
      >
        <Globe className="h-4 w-4 text-blue-600 dark:text-cyan-400 group-hover:rotate-12 transition-transform duration-300 shrink-0" />
        {showLabel && (
          <span className="font-bold tracking-wide text-xs">
            {currentLang.nativeName}
          </span>
        )}
        <ChevronDown
          className={`h-3 w-3 text-slate-400 transition-transform duration-200 shrink-0 ${
            open ? "rotate-180 text-blue-600 dark:text-cyan-400" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available languages"
          className="absolute right-0 top-full mt-2 z-50 w-72 sm:w-80 overflow-hidden rounded-3xl border border-slate-200 bg-white/95 p-3 shadow-2xl backdrop-blur-3xl dark:border-white/20 dark:bg-[#0C162B]/95 ring-1 ring-blue-500/20 dark:ring-cyan-500/30 animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header pill */}
          <div className="mb-2.5 flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-blue-500 dark:text-cyan-400" />
              <span>{t("common.selectLanguage", "Select Language")}</span>
            </span>
            <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded-full">
              14 {t("common.language", "Languages")}
            </span>
          </div>

          {/* Search box */}
          <div className="relative mb-2.5">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-blue-500 dark:text-cyan-400" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={t("common.search", "Search language...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8.5 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 dark:border-white/15 dark:bg-white/10 dark:text-white dark:focus:border-cyan-400 dark:focus:ring-cyan-400/50"
            />
          </div>

          {/* Language grid / list */}
          <div className="max-h-64 overflow-y-auto thin-scroll space-y-1">
            {filteredLanguages.map((lang) => {
              const isSelected = lang.code === currentCode;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? "bg-blue-50 text-blue-700 font-bold border border-blue-200 dark:bg-gradient-to-r dark:from-cyan-500/25 dark:to-blue-600/30 dark:text-white dark:border-cyan-400/40 shadow-xs"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-[13px]">{lang.nativeName}</span>
                    <span className="text-[10px] text-slate-400">{lang.name}</span>
                  </div>
                  {isSelected && <Check className="h-4 w-4 text-blue-600 dark:text-cyan-400 shrink-0" />}
                </button>
              );
            })}
            {filteredLanguages.length === 0 && (
              <p className="py-4 text-center text-xs text-slate-400">
                {t("common.noData", "No languages found")}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
