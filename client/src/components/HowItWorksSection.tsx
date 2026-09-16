import { GitBranch, GitPullRequest, CheckCircle, Webhook, Key, MessageSquare } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export default function HowItWorksSection() {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.2 });
  const steps = [
    {
      number: "1",
      icon: GitBranch,
      title: "Connect Your Repo",
      description: "GitHub OAuth → Installation tokens",
      detail: "Authenticate via GitHub OAuth, install the GitHub App on your repos. The app gets scoped permissions (read code, write PRs, read webhooks) — no broad access needed.",
      techs: ["GitHub Apps", "OAuth 2.0", "Octokit"],
    },
    {
      number: "2",
      icon: GitPullRequest,
      title: "Open a PR",
      description: "Webhook fires → Express processes",
      detail: "GitHub sends a webhook event to our Express server. The endpoint verifies the HMAC signature, parses the payload, and kicks off the analysis pipeline asynchronously.",
      techs: ["HMAC Verification", "Express.js", "Async Pipeline"],
    },
    {
      number: "3",
      icon: CheckCircle,
      title: "Get AI Review",
      description: "Claude analysis → PR comment posted",
      detail: "The diff is sent to Claude with a structured prompt. Results are categorized by severity, a security scan runs in parallel, and the full review is posted as a markdown comment on the PR.",
      techs: ["Claude API", "Structured Prompts", "GitHub Comments API"],
    },
  ];

  return (
    <section ref={elementRef as any} id="how-it-works" className="relative py-32 overflow-hidden bg-black">
      <div className="absolute inset-0 grid-background opacity-50"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/15 rounded-full blur-3xl"></div>

      <div className="relative z-10 container mx-auto px-6">
        <div className={`text-center mb-20 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-6">
            <Webhook className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs font-medium text-emerald-300 uppercase tracking-wider">How It Works</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Three Steps, Under 15 Seconds
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            From GitHub event to posted review — here's the user journey
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 max-w-6xl mx-auto">
          {steps.map((step, index) => (
            <div key={index} className={`stagger-item ${isVisible ? 'animate-in' : ''} relative bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 hover:border-white/20 transition-all group`}
              style={{ animationDelay: `${index * 0.15}s` }}
              data-testid={`step-${index}`}>
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent"></div>
              )}

              <div className="relative flex flex-col items-center text-center">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary/20 to-transparent border-2 border-primary/30 flex items-center justify-center mb-6 relative">
                  <div className="absolute inset-0 rounded-full bg-primary/5 animate-pulse"></div>
                  <step.icon className="w-12 h-12 text-primary relative z-10" />
                  <div className="absolute -top-2 -right-2 w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/50">
                    {step.number}
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-primary font-medium mb-3 text-sm">
                  {step.description}
                </p>
                <p className="text-gray-400 max-w-xs text-sm mb-4">
                  {step.detail}
                </p>

                {/* Tech pills */}
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {step.techs.map((tech, tIndex) => (
                    <span key={tIndex} className="text-[10px] font-medium text-gray-500 bg-white/5 px-2 py-1 rounded-full border border-white/10">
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
