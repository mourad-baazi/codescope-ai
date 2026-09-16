export default function PricingSection() {
  const highlights = [
    {
      title: "Auto-Fix Pipeline",
      description: "The most complex feature, and the one worth examining closest",
      details: [
        "Generates unified diff patches from AI suggestions",
        "4-step file content fallback chain",
        "Creates fix branches and opens linked PRs",
        "Handles edge cases: binary files, renames, deletions",
      ],
      tag: "ENGINEERING",
    },
    {
      title: "Webhook Reliability",
      description: "GitHub webhooks are fire-and-forget. If you crash, you lose the event.",
      details: [
        "Always returns 200 to prevent retry storms",
        "Logs failures to database with full context",
        "Posts error comments so devs are not left wondering",
        "Graceful degradation: partial results over no results",
      ],
      tag: "RELIABILITY",
    },
    {
      title: "Cost Engineering",
      description: "Every decision in the pipeline has cost implications",
      details: [
        "SHA256 content hashing saves ~60% API calls",
        "Token estimation before each Claude call",
        "3-tier model fallback: cheapest first",
        "Intelligent truncation for oversized PRs",
      ],
      tag: "COST",
    },
  ];

  return (
    <section id="highlights" className="relative py-24 overflow-hidden bg-black border-t border-white/5">
      <div className="relative z-10 container mx-auto px-6">
        <div className="mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">Project Highlights</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            The Hard Problems
          </h2>
          <p className="text-base text-gray-500 max-w-xl">
            Engineering challenges that made this project worth building.
          </p>
        </div>

        <div className="max-w-4xl space-y-0">
          {highlights.map((highlight, index) => (
            <div
              key={index}
              className="border border-white/10 border-b-0 last:border-b p-6 hover:bg-white/[0.02] transition-colors duration-150"
              data-testid={`card-highlight-${index}`}
            >
              <div className="flex items-start gap-6">
                <div className="flex-shrink-0 w-24 pt-1">
                  <span className="text-xs font-mono text-gray-700 block">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-primary mt-1 block">
                    {highlight.tag}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold text-white mb-1">{highlight.title}</h3>
                  <p className="text-sm text-gray-500 mb-4">{highlight.description}</p>

                  <ul className="space-y-2">
                    {highlight.details.map((detail, detailIndex) => (
                      <li
                        key={detailIndex}
                        className="flex items-start gap-3 text-sm text-gray-500"
                        data-testid={`highlight-detail-${index}-${detailIndex}`}
                      >
                        <span className="text-primary font-mono text-xs mt-0.5">&#8250;</span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
