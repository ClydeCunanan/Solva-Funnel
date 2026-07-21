"use client";

import { motion } from "framer-motion";
import { Sun } from "lucide-react";
import Quiz from "@/components/Quiz/Quiz";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-900 bg-slate-950 px-6 py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-medium text-accent-amber">
            <Sun className="h-3.5 w-3.5" />
            Solar savings, simplified
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-slate-50 sm:text-5xl">
            See if your home qualifies for free solar panels
          </h1>

          <p className="mt-4 max-w-md text-base text-slate-400 sm:text-lg">
            Answer a few quick questions and find out in under a minute
            whether your roof is a fit — no obligation, no pressure.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-black/40 sm:p-8"
        >
          <Quiz />
        </motion.div>
      </div>
    </section>
  );
}
