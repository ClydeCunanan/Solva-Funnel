"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Home, Building2, Zap, Sun, CloudSun, CloudMoon, Clock3, Rocket, Search } from "lucide-react";
import ProgressBar from "./ProgressBar";
import QuizCard from "./QuizCard";
import Disqualified from "./Disqualified";
import ContactStep, { ContactInfo } from "./ContactStep";

type Ownership = "own" | "rent";
type BillRange = "under-100" | "100-200" | "200-300" | "300-plus";
type Roof = "sunny" | "partial-shade" | "heavy-shade";
type Timeline = "asap" | "1-3-months" | "3-6-months" | "researching";

type Answers = {
  ownership?: Ownership;
  billRange?: BillRange;
  roof?: Roof;
  timeline?: Timeline;
  contact?: ContactInfo;
};

const TOTAL_STEPS = 5;

export default function Quiz() {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Answers>({});
  const [disqualified, setDisqualified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const restart = () => {
    setStep(1);
    setAnswers({});
    setDisqualified(false);
    setSubmitted(false);
  };

  const handleOwnership = (value: string) => {
    const ownership = value as Ownership;
    setAnswers((a) => ({ ...a, ownership }));
    if (ownership === "rent") {
      setDisqualified(true);
      return;
    }
    setStep(2);
  };

  const handleBillRange = (value: string) => {
    const billRange = value as BillRange;
    setAnswers((a) => ({ ...a, billRange }));
    if (billRange === "under-100") {
      setDisqualified(true);
      return;
    }
    setStep(3);
  };

  const handleRoof = (value: string) => {
    setAnswers((a) => ({ ...a, roof: value as Roof }));
    setStep(4);
  };

  const handleTimeline = (value: string) => {
    setAnswers((a) => ({ ...a, timeline: value as Timeline }));
    setStep(5);
  };

  const handleContactSubmit = async (contact: ContactInfo) => {
    setSubmitting(true);
    setAnswers((a) => ({ ...a, contact }));

    try {
      await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...answers, contact }),
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (disqualified) {
    return <Disqualified onRestart={restart} />;
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="flex flex-col items-center gap-3 text-center"
      >
        <h3 className="text-xl font-semibold text-slate-50 sm:text-2xl">
          You&apos;re all set
        </h3>
        <p className="max-w-sm text-sm text-slate-400">
          A member of our team will reach out shortly with your custom solar
          quote.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="w-full max-w-xl">
      <ProgressBar step={step} totalSteps={TOTAL_STEPS} />

      <div className="mt-8">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <QuizCard
              key="ownership"
              question="Do you own your home?"
              subtext="Solar incentives currently apply to homeowners."
              options={[
                { label: "I own my home", value: "own", icon: Home },
                { label: "I rent", value: "rent", icon: Building2 },
              ]}
              onSelect={handleOwnership}
            />
          )}

          {step === 2 && (
            <QuizCard
              key="bill"
              question="What's your average monthly electric bill?"
              options={[
                { label: "Under $100", value: "under-100", icon: Zap },
                { label: "$100 - $200", value: "100-200", icon: Zap },
                { label: "$200 - $300", value: "200-300", icon: Zap },
                { label: "$300+", value: "300-plus", icon: Zap },
              ]}
              onSelect={handleBillRange}
            />
          )}

          {step === 3 && (
            <QuizCard
              key="roof"
              question="How much sun does your roof get?"
              options={[
                { label: "Mostly sunny, all day", value: "sunny", icon: Sun },
                { label: "Some shade during the day", value: "partial-shade", icon: CloudSun },
                { label: "Heavily shaded", value: "heavy-shade", icon: CloudMoon },
              ]}
              onSelect={handleRoof}
            />
          )}

          {step === 4 && (
            <QuizCard
              key="timeline"
              question="When are you looking to go solar?"
              options={[
                { label: "As soon as possible", value: "asap", icon: Rocket },
                { label: "1-3 months", value: "1-3-months", icon: Clock3 },
                { label: "3-6 months", value: "3-6-months", icon: Clock3 },
                { label: "Just researching", value: "researching", icon: Search },
              ]}
              onSelect={handleTimeline}
            />
          )}

          {step === 5 && (
            <ContactStep
              key="contact"
              onSubmit={handleContactSubmit}
              submitting={submitting}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
