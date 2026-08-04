"use client";

import { useState } from "react";
import type { CoreSkill } from "@/lib/api/types";

// Click-to-expand skill cards. Expansion animates via the grid-rows 0fr→1fr
// trick; entrance uses a small staggered fade-up.
export default function SkillCards({ skills }: { skills: CoreSkill[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {skills.map((skill, i) => {
        const isOpen = open === skill.id;
        return (
          <button
            key={skill.id}
            type="button"
            onClick={() => setOpen(isOpen ? null : skill.id)}
            aria-expanded={isOpen}
            className={`animate-fade-up group rounded-2xl border bg-bg p-6 text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
              isOpen
                ? "border-accent shadow-md"
                : "border-border hover:border-accent"
            }`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className={`font-medium transition-colors ${isOpen ? "text-accent" : ""}`}>
                {skill.name}
              </h3>
              <span
                aria-hidden
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs text-muted transition-transform duration-300 group-hover:bg-accent-soft group-hover:text-accent ${
                  isOpen ? "rotate-180 bg-accent-soft text-accent" : ""
                }`}
              >
                ▾
              </span>
            </div>
            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <ul
                  className={`space-y-2 pt-3 text-sm text-muted transition-opacity duration-300 ${
                    isOpen ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {skill.bullet_points?.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span className="text-accent">•</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {!isOpen && (
              <p className="mt-1 text-xs text-muted opacity-70">Tap to expand</p>
            )}
          </button>
        );
      })}
    </div>
  );
}
