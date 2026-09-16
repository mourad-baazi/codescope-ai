export default function FeaturesSection() {
  const features = [
    {
      title: "Security Scanning",
      subtitle: "Multi-vector vulnerability detection",
      detail: "Separate security pass scanning for SQL injection, XSS, hardcoded secrets (AWS keys, API tokens), insecure cryptography, and path traversal. Each vulnerability includes severity classification and remediation guidance.",
      highlights: ["SQL Injection", "XSS Detection", "Secret Scanning", "Insecure Crypto"],
      severity: "CRITICAL",
    },
    {
      title: "Auto-Fix PRs",
      subtitle: "Generates unified diffs and opens fix branches",
      detail: "When the analyzer finds fixable issues (missing input validation, deprecated APIs, unsafe patterns), it generates a unified diff patch, applies it via GitHub API, and opens a linked fix PR. Fully automated.",
      highlights: ["Unified Diff Patches", "Auto Branch Creation", "Linked PRs", "4-Step File Fallback"],
      severity: "ACTION",
    },
    {
      title: "Cost Management",
      subtitle: "Smart caching and model selection",
      detail: "SHA256 content hashing for response caching (~60% API calls saved), token estimation before calling Claude, intelligent truncation for large PRs, and a 3-tier model fallback chain that always uses the cheapest model that works.",
      highlights: ["SHA256 Caching", "Token Estimation", "Model Fallback", "Rate Limiting"],
      severity: "OPS",
    },
  ];

  return (
    <section id="features" className="relative py-24 overflow-hidden bg-black border-t border-white/5">
      <div className="relative z-10 container mx-auto px-6">
        <div className="mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">Key Capabilities</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            What Makes This Interesting
          </h2>
          <p className="text-base text-gray-500 max-w-xl">
            Three features worth examining closely. Each one solves a genuinely hard problem.
          </p>
        </div>

        {/* Stacked detail layout instead of 3-column card grid */}
        <div className="max-w-4xl space-y-0">
          {features.map((feature, index) => (
            <div
              key={index}
              className="border border-white/10 border-b-0 last:border-b p-6 hover:bg-white/[0.02] transition-colors duration-150"
              data-testid={`card-feature-${index}`}
            >
              <div className="flex items-start gap-6">
                {/* Left: number + severity tag */}
                <div className="flex-shrink-0 w-20 pt-1">
                  <span className="text-xs font-mono text-gray-700 block">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-primary mt-1 block">
                    {feature.severity}
                  </span>
                </div>

                {/* Right: content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-4 mb-2">
                    <h3 className="text-xl font-semibold text-white">
                      {feature.title}
                    </h3>
                    <span className="text-sm text-gray-600 hidden sm:inline">{feature.subtitle}</span>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed mb-4">
                    {feature.detail}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {feature.highlights.map((highlight, hIndex) => (
                      <span key={hIndex} className="text-[11px] font-mono text-gray-600 border border-white/10 px-2 py-0.5">
                        {highlight}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
