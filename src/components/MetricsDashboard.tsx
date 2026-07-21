"use client";

import { motion } from "framer-motion";
import { Sun, PiggyBank, Star, MapPin, type LucideIcon } from "lucide-react";

type Metric = {
  label: string;
  value: string;
  icon: LucideIcon;
};

const metrics: Metric[] = [
  { label: "Homes powered by solar", value: "1,200+", icon: Sun },
  { label: "Saved by our customers", value: "$8.4M", icon: PiggyBank },
  { label: "Average customer rating", value: "4.9/5", icon: Star },
  { label: "States served", value: "12", icon: MapPin },
];

export default function MetricsDashboard() {
  return (
    <section className="border-b border-slate-900 bg-slate-950 px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            Trusted by homeowners across the country
          </h2>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            A track record built one rooftop at a time.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <motion.div
                key={metric.label}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex flex-col items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-8 text-center"
              >
                <Icon className="h-6 w-6 text-accent-amber" />
                <span className="text-2xl font-bold text-slate-50 sm:text-3xl">
                  {metric.value}
                </span>
                <span className="text-xs text-slate-400 sm:text-sm">
                  {metric.label}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
