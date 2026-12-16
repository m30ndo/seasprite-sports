"use client";
import { useState } from "react";
import { Moon, Sun } from "lucide-react";

import { HQ_THEME_COOKIE } from "./theme-cookie";

/** Light/dark switch for HQ. Remembered in a cookie so the server draws the right theme straight away. */
export function HqThemeToggle({ initial }: { initial: "light" | "dark" }) {
  const [theme, setTheme] = useState(initial);
  const next = theme === "dark" ? "light" : "dark";
  const flip = () => {
    document.cookie = `${HQ_THEME_COOKIE}=${next}; path=/hq; max-age=31536000; samesite=lax`;
    const root = document.querySelector(".hq");
    root?.classList.add("hq-switching");
    root?.setAttribute("data-theme", next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#020c18" : "#eef4fb");
    setTimeout(() => root?.classList.remove("hq-switching"), 500);
    setTheme(next);
  };
  const label = next === "dark" ? "Switch to dark mode" : "Switch to light mode";
  return (
    <button type="button" onClick={flip} aria-label={label} title={label} className="hq-chip relative grid size-11 cursor-pointer place-items-center overflow-hidden rounded-full active:scale-90">
      <Sun className={`absolute size-5 text-sun transition duration-500 motion-reduce:transition-none ${theme === "dark" ? "rotate-90 scale-0 opacity-0" : ""}`} aria-hidden />
      <Moon className={`absolute size-[18px] transition duration-500 motion-reduce:transition-none ${theme === "dark" ? "" : "-rotate-90 scale-0 opacity-0"}`} aria-hidden />
    </button>
  );
}
