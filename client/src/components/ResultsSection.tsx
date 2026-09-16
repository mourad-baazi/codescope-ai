import { useEffect, useRef, useState } from "react";

interface MetricCardProps {
  value: string;
  label: string;
  description: string;
  suffix?: string;
  animationDuration?: number;
  index: number;
}

function MetricCard({ value, label, description, suffix = "", animationDuration = 2000, index }: MetricCardProps) {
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
    <div
      ref={cardRef}
      className="border border-white/10 p-6 hover:bg-white/[0.02] transition-colors duration-150"
      data-testid={`stat-card-${label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div className="flex items-start justify-between mb-4">
        <span className="text-xs font-mono text-gray-700">{String(index + 1).padStart(2, '0')}</span>
      </div>
      <div className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight font-mono">
        {count}
        <span className="text-primary">{suffix}</span>
      </div>
      <h3 className="text-sm font-semibold text-white mb-2">{label}</h3>
      <p className="text-xs text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}

export default function ResultsSection() {
  const stats = [
    {
      value: "15",
      label: "Seconds Per Review",
      description: "Average time from PR event to posted review comment, including security scan and auto-fix generation.",
      suffix: "s",
    },
    {
      value: "6",
      label: "Analysis Categories",
      description: "Security, performance, code quality, supply chain, auto-fix generation, and best practices in one pass.",
      suffix: "+",
    },
    {
      value: "1000",
      label: "Max Lines Per PR",
      description: "Intelligent truncation with token estimation before API calls. PRs above this suggest splitting.",
      suffix: "",
    },
    {
      value: "4",
      label: "Fallback Strategies",
      description: "File content retrieval cascade: Contents API, Blob SHA, raw_url, diff reconstruction. One always works.",
      suffix: "",
    },
  ];

  return (
    <section className="relative py-24 overflow-hidden bg-black border-t border-white/5">
      <div className="relative z-10 container mx-auto px-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">Project Metrics</p>
            <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
              By The Numbers
            </h2>
          </div>
          <div className="max-w-md">
            <p className="text-base text-gray-500 leading-relaxed">
              Real metrics from the actual system. No marketing fluff, just what the code does.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border border-white/10">
          {stats.map((stat, index) => (
            <MetricCard
              key={index}
              value={stat.value}
              label={stat.label}
              description={stat.description}
              suffix={stat.suffix}
              animationDuration={2000 + index * 200}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
