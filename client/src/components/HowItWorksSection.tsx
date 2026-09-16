export default function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Connect Your Repo",
      description: "GitHub OAuth, installation tokens",
      detail: "Authenticate via GitHub OAuth, install the GitHub App on your repos. The app gets scoped permissions (read code, write PRs, read webhooks). No broad access needed.",
      techs: ["GitHub Apps", "OAuth 2.0", "Octokit"],
    },
    {
      number: "02",
      title: "Open a PR",
      description: "Webhook fires, Express processes",
      detail: "GitHub sends a webhook event to our Express server. The endpoint verifies the HMAC signature, parses the payload, and kicks off the analysis pipeline asynchronously.",
      techs: ["HMAC Verification", "Express.js", "Async Pipeline"],
    },
    {
      number: "03",
      title: "Get AI Review",
      description: "Claude analysis, PR comment posted",
      detail: "The diff is sent to Claude with a structured prompt. Results are categorized by severity, a security scan runs in parallel, and the full review is posted as a markdown comment on the PR.",
      techs: ["Claude API", "Structured Prompts", "GitHub Comments API"],
    },
  ];

  return (
    <section id="how-it-works" className="relative py-24 overflow-hidden bg-black border-t border-white/5">
      <div className="relative z-10 container mx-auto px-6">
        <div className="mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">How It Works</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Three Steps, Under 15 Seconds
          </h2>
          <p className="text-base text-gray-500 max-w-xl">
            From GitHub event to posted review. Here is the user journey.
          </p>
        </div>

        {/* Vertical timeline */}
        <div className="max-w-3xl">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative flex gap-6 pb-12 last:pb-0"
              data-testid={`step-${index}`}
            >
              {/* Left: number + vertical line */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="w-10 h-10 border border-primary/40 flex items-center justify-center">
                  <span className="text-xs font-mono font-bold text-primary">{step.number}</span>
                </div>
                {index < steps.length - 1 && (
                  <div className="w-px flex-1 bg-white/10 mt-2"></div>
                )}
              </div>

              {/* Right: content */}
              <div className="flex-1 min-w-0 pt-1">
                <h3 className="text-xl font-bold text-white mb-1">
                  {step.title}
                </h3>
                <p className="text-sm text-primary font-mono mb-3">
                  {step.description}
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  {step.detail}
                </p>

                {/* Tech tags */}
                <div className="flex flex-wrap gap-2">
                  {step.techs.map((tech, tIndex) => (
                    <span key={tIndex} className="text-[11px] font-mono text-gray-600 border border-white/10 px-2 py-0.5">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
