"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export type ContactInfo = {
  name: string;
  email: string;
  phone: string;
  zip: string;
};

export default function ContactStep({
  onSubmit,
  submitting,
}: {
  onSubmit: (contact: ContactInfo) => void;
  submitting: boolean;
}) {
  const [contact, setContact] = useState<ContactInfo>({
    name: "",
    email: "",
    phone: "",
    zip: "",
  });

  const isValid =
    contact.name.trim().length > 1 &&
    /^\S+@\S+\.\S+$/.test(contact.email) &&
    contact.phone.trim().length >= 7 &&
    contact.zip.trim().length >= 5;

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="w-full"
    >
      <h3 className="text-xl font-semibold text-slate-50 sm:text-2xl">
        Last step — where should we send your quote?
      </h3>
      <p className="mt-2 text-sm text-slate-400">
        We&apos;ll match you with the right installer for your area.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isValid) onSubmit(contact);
        }}
        className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        <input
          required
          placeholder="Full name"
          value={contact.name}
          onChange={(e) => setContact({ ...contact, name: e.target.value })}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-accent-amber/60 sm:col-span-2"
        />
        <input
          required
          type="email"
          placeholder="Email address"
          value={contact.email}
          onChange={(e) => setContact({ ...contact, email: e.target.value })}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-accent-amber/60"
        />
        <input
          required
          type="tel"
          placeholder="Phone number"
          value={contact.phone}
          onChange={(e) => setContact({ ...contact, phone: e.target.value })}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-accent-amber/60"
        />
        <input
          required
          placeholder="ZIP code"
          value={contact.zip}
          onChange={(e) => setContact({ ...contact, zip: e.target.value })}
          className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-accent-amber/60 sm:col-span-2"
        />

        <motion.button
          type="submit"
          disabled={!isValid || submitting}
          whileHover={isValid ? { scale: 1.02 } : undefined}
          whileTap={isValid ? { scale: 0.98 } : undefined}
          className="mt-2 rounded-xl bg-accent-amber px-5 py-3 text-sm font-semibold text-slate-950 transition-opacity disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-2"
        >
          {submitting ? "Submitting..." : "Get my free quote"}
        </motion.button>
      </form>
    </motion.div>
  );
}
