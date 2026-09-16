import { Card } from "@/components/ui/card";
import { Wrench, Shield, FileSearch, Coins, ArrowRight, GitPullRequest, AlertTriangle, Database, Zap } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export default function PricingSection() {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.15 });

  const highlights = [
    {
      icon: Wrench,
      title: "Auto-Fix Pipeline",
      description: "The most complex feature — and the one I'm proudest of",
      details: [
        "Generates unified diff patches from AI suggestions",
        "4-step file content fallback chain",
        "Creates fix branches and opens linked PRs",
        "Handles edge cases: binary files, renames, deletions",
      ],
      accent: "from-amber-500/20 to-amber-500/5",
      iconColor: "text-amber-400",
      iconBg: "bg-amber-500/10",
    },
    {
      icon: Shield,
      title: "Webhook Reliability",
      description: "GitHub webhooks are fire-and-forget — if you crash, you lose the event",
      details: [
        "Always returns 200 to prevent retry storms",
        "Logs failures to database with full context",
        "Posts error comments so devs aren't left wondering",
        "Graceful degradation: partial results > no results",
      ],
      accent: "from-emerald-500/20 to-emerald-500/5",
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-500/10",
    },
    {
      icon: Coins,
      title: "Cost Engineering",
      description: "Every decision in the pipeline has cost implications",
      details: [
        "SHA256 content hashing saves ~60% API calls",
        "Token estimation before each Claude call",
        "3-tier model fallback: cheapest first",
        "Intelligent truncation for oversized PRs",
      ],
      accent: "from-cyan-500/20 to-cyan-500/5",
      iconColor: "text-cyan-400",
      iconBg: "bg-cyan-500/10",
    },
  ];

  return (
    <section ref={elementRef as any} id="highlights" className="relative py-32 overflow-hidden bg-black">
      <div className="absolute inset-0 bg-black"></div>
      <div className="absolute top-1/2 right-1/3 w-80 h-80 bg-primary/20 rounded-full blur-3xl"></div>

      <div className="relative z-10 container mx-auto px-6">
        <div className={`text-center mb-20 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5 mb-6">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-medium text-amber-300 uppercase tracking-wider">Project Highlights</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Things I'm Proud Of
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            The engineering challenges that made this project interesting to build
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {highlights.map((highlight, index) => (
            <Card
              key={index}
              className={`stagger-item ${isVisible ? 'animate-in' : ''} relative bg-white/5 rounded-2xl p-8 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group`}
              style={{ animationDelay: `${index * 0.15}s` }}
              data-testid={`card-highlight-${index}`}
            >
              {/* Icon */}
              <div className={`w-14 h-14 rounded-xl ${highlight.iconBg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <highlight.icon className={`w-7 h-7 ${highlight.iconColor}`} />
              </div>

              {/* Content */}
              <h3 className="text-2xl font-bold text-white mb-2">{highlight.title}</h3>
              <p className={`${highlight.iconColor} text-sm font-medium mb-6`}>{highlight.description}</p>

              {/* Details list */}
              <ul className="space-y-3">
                {highlight.details.map((detail, detailIndex) => (
                  <li
                    key={detailIndex}
                    className="flex items-start gap-3"
                    data-testid={`highlight-detail-${index}-${detailIndex}`}
                  >
                    <ArrowRight className={`w-4 h-4 ${highlight.iconColor} flex-shrink-0 mt-0.5`} />
                    <span className="text-gray-400 text-sm">{detail}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
