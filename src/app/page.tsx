import Hero from "@/components/Hero";
import MetricsDashboard from "@/components/MetricsDashboard";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col bg-slate-950">
      <Hero />
      <MetricsDashboard />
    </main>
  );
}
