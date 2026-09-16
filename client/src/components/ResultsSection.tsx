import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Timer, Layers, FileCode, GitBranch } from "lucide-react";

interface MetricCardProps {
  value: string;
  label: string;
  description: string;
  icon: React.ElementType;
  suffix?: string;
  animationDuration?: number;
}

function MetricCard({ value, label, description, icon: Icon, suffix = "", animationDuration = 2000 }: MetricCardProps) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const numericValue = parseInt(value.replace(/\D/g, ""));

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / animationDuration, 1);

      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(easeOutQuart * numericValue);

      setCount(currentCount);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isVisible, numericValue, animationDuration]);

  return (
    <Card
      ref={cardRef}
      className="group relative bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-2xl p-8 hover:bg-white/10 hover:border-white/20 transition-all duration-500 overflow-hidden"
      data-testid={`stat-card-${label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {/* Animated gradient background on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/10 group-hover:via-primary/5 group-hover:to-transparent transition-all duration-700 opacity-0 group-hover:opacity-100"></div>
      
      {/* Glow effect */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/0 to-blue-500/0 group-hover:from-primary/20 group-hover:to-blue-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-all duration-700"></div>

      <div className="relative z-10">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight font-mono">
          {count}
          {suffix}
        </div>
        <h3 className="text-xl font-semibold text-white mb-3">{label}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
      </div>

      {/* Corner accent */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 blur-2xl rounded-full transform translate-x-10 -translate-y-10 group-hover:scale-150 transition-transform duration-700"></div>
    </Card>
  );
}

export default function ResultsSection() {
  const stats = [
    {
      value: "15",
      label: "Seconds Per Review",
      description: "Average time from PR event to posted review comment — including security scan and auto-fix generation.",
      icon: Timer,
      suffix: "s",
    },
    {
      value: "6",
      label: "Analysis Categories",
      description: "Security, performance, code quality, supply chain, auto-fix generation, and best practices — all in one pass.",
      icon: Layers,
      suffix: "+",
    },
    {
      value: "1000",
      label: "Max Lines Per PR",
      description: "Intelligent truncation with token estimation before API calls. PRs above this suggest splitting.",
      icon: FileCode,
      suffix: "",
    },
    {
      value: "4",
      label: "Fallback Strategies",
      description: "File content retrieval cascade: Contents API → Blob SHA → raw_url → diff reconstruction. One always works.",
      icon: GitBranch,
      suffix: "",
    },
  ];

  return (
    <section className="relative py-32 overflow-hidden bg-black">
      <div className="absolute inset-0 grid-background opacity-30"></div>
      
      {/* Animated gradient orbs */}
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-glow"></div>
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '2s' }}></div>

      <div className="relative z-10 container mx-auto px-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-20 gap-8">
          <div>
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-4 py-1.5 mb-6">
              <Timer className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-xs font-medium text-cyan-300 uppercase tracking-wider">Project Metrics</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
              By The Numbers
            </h2>
          </div>
          <div className="max-w-md">
            <p className="text-xl text-gray-400 leading-relaxed">
              Real metrics from the actual system — no marketing fluff, just what the code does.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <MetricCard
              key={index}
              value={stat.value}
              label={stat.label}
              description={stat.description}
              icon={stat.icon}
              suffix={stat.suffix}
              animationDuration={2000 + index * 200}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
