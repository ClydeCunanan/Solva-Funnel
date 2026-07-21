"use client";

import { motion } from "framer-motion";
import { HeartHandshake } from "lucide-react";

export default function Disqualified({ onRestart }: { onRestart: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex flex-col items-center gap-4 text-center"
    >
      <HeartHandshake className="h-10 w-10 text-accent-blue" />
      <h3 className="text-xl font-semibold text-slate-50 sm:text-2xl">
        Thanks for your interest
      </h3>
      <p className="max-w-sm text-sm text-slate-400">
        Based on your answers, a solar system isn&apos;t the right fit for
        your home right now. We only want to recommend solar when the
        numbers genuinely work in your favor.
      </p>
      <motion.button
        type="button"
        onClick={onRestart}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-2 rounded-xl border border-slate-800 bg-slate-900 px-5 py-3 text-sm font-medium text-slate-100 transition-colors hover:border-accent-amber/60 hover:bg-slate-800"
      >
        Start over
      </motion.button>
    </motion.div>
  );
}
