"use client";
import { useState } from "react";
import { Moon, Sun } from "lucide-react";

import { THEME_COOKIE } from "@/lib/theme";

/** Light/dark switch for the storefront. Remembers the choice in a cookie so the server renders it with no flash. */
export function ThemeToggle({ initial, labels }: { initial: "light" | "dark"; labels: { light: string; dark: string } }) {
  const [theme, setTheme] = useState(initial);
  const next = theme === "dark" ? "light" : "dark";
  const flip = () => {
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.querySelector(".shop")?.setAttribute("data-theme", next);
    setTheme(next);
  };
  return (
    <button type="button" onClick={flip} aria-label={next === "dark" ? labels.dark : labels.light} title={next === "dark" ? labels.dark : labels.light}
      className="relative grid size-10 cursor-pointer place-items-center overflow-hidden rounded-full hover:bg-ink/10">
      <Sun className={`absolute size-5 transition duration-300 motion-reduce:transition-none ${theme === "dark" ? "rotate-90 scale-0 opacity-0" : ""}`} aria-hidden />
      <Moon className={`absolute size-5 transition duration-300 motion-reduce:transition-none ${theme === "dark" ? "" : "-rotate-90 scale-0 opacity-0"}`} aria-hidden />
    </button>
  );
}
