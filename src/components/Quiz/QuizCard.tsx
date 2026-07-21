"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

export type QuizOption = {
  label: string;
  value: string;
  icon?: LucideIcon;
};

export default function QuizCard({
  question,
  subtext,
  options,
  onSelect,
}: {
  question: string;
  subtext?: string;
  options: QuizOption[];
  onSelect: (value: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="w-full"
    >
      <h3 className="text-xl font-semibold text-slate-50 sm:text-2xl">
        {question}
      </h3>
      {subtext && <p className="mt-2 text-sm text-slate-400">{subtext}</p>}

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const Icon = option.icon;
          return (
            <motion.button
              key={option.value}
              type="button"
              onClick={() => onSelect(option.value)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-5 py-4 text-left text-sm font-medium text-slate-100 transition-colors hover:border-accent-amber/60 hover:bg-slate-800"
            >
              {Icon && <Icon className="h-5 w-5 shrink-0 text-accent-blue" />}
              {option.label}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
