import { Card } from "@/components/ui/card";
import { Shield, Wrench, DollarSign } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export default function FeaturesSection() {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.2 });
  const features = [
    {
      icon: Shield,
      title: "Security Scanning",
      description: "Multi-vector vulnerability detection",
      detail: "Separate security pass scanning for SQL injection, XSS, hardcoded secrets (AWS keys, API tokens), insecure cryptography, and path traversal. Each vulnerability includes severity classification and remediation guidance.",
      highlights: ["SQL Injection", "XSS Detection", "Secret Scanning", "Insecure Crypto"],
      color: "from-red-500/20 to-red-500/5",
      iconBg: "bg-red-500/10",
      iconColor: "text-red-400",
    },
    {
      icon: Wrench,
      title: "Auto-Fix PRs",
      description: "Generates unified diffs and opens fix branches",
      detail: "When the analyzer finds fixable issues (missing input validation, deprecated APIs, unsafe patterns), it generates a unified diff patch, applies it via GitHub API, and opens a linked fix PR — fully automated.",
      highlights: ["Unified Diff Patches", "Auto Branch Creation", "Linked PRs", "4-Step File Fallback"],
      color: "from-amber-500/20 to-amber-500/5",
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-400",
    },
    {
      icon: DollarSign,
      title: "Cost Management",
      description: "Smart caching and model selection",
      detail: "SHA256 content hashing for response caching (~60% API calls saved), token estimation before calling Claude, intelligent truncation for large PRs, and a 3-tier model fallback chain that always uses the cheapest model that works.",
      highlights: ["SHA256 Caching", "Token Estimation", "Model Fallback", "Rate Limiting"],
      color: "from-emerald-500/20 to-emerald-500/5",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-400",
    },
  ];

  return (
    <section ref={elementRef as any} id="features" className="relative py-32 overflow-hidden bg-black">
      <div className="absolute inset-0 bg-black"></div>
      <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div>

      <div className="relative z-10 container mx-auto px-6">
        <div className={`text-center mb-20 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6">
            <Shield className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wider">Key Capabilities</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            What Makes This Interesting
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Three features I'm most proud of building — each one solving a genuinely hard problem
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {isVisible && features.map((feature, index) => (
            <Card
              key={index}
              className={`stagger-item ${isVisible ? 'animate-in' : ''} bg-white/5 border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all hover:-translate-y-2 group`}
              style={{ animationDelay: `${index * 0.15}s` }}
              data-testid={`card-feature-${index}`}
            >
              {/* Gradient header area */}
              <div className={`aspect-video bg-gradient-to-br ${feature.color} rounded-lg mb-6 flex items-center justify-center border border-white/10 relative overflow-hidden`}>
                {/* Floating pills */}
                <div className="flex flex-wrap gap-1.5 p-4 justify-center">
                  {feature.highlights.map((highlight, hIndex) => (
                    <span key={hIndex} className="text-[10px] font-medium text-white/70 bg-white/10 px-2.5 py-1 rounded-full border border-white/10">
                      {highlight}
                    </span>
                  ))}
                </div>
              </div>

              <div className={`mb-4 w-12 h-12 rounded-lg ${feature.iconBg} flex items-center justify-center`}>
                <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
              </div>

              <h3 className="text-2xl font-semibold text-white mb-3">
                {feature.title}
              </h3>
              <p className={`${feature.iconColor} mb-4 font-medium text-sm`}>
                {feature.description}
              </p>
              <p className="text-gray-400 text-sm leading-relaxed">
                {feature.detail}
              </p>
            </Card>
          ))}
          {!isVisible && features.map((feature, index) => (
            <Card
              key={index}
              className="relative bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 hover:border-white/20 transition-all opacity-0"
              data-testid={`card-feature-${index}`}
            >
              <div className={`w-16 h-16 ${feature.iconBg} rounded-xl flex items-center justify-center mb-6`}>
                <feature.icon className={`w-8 h-8 ${feature.iconColor}`} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
