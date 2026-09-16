import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { HelpCircle } from "lucide-react";

export default function FAQSection() {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.2 });
  const faqs = [
    {
      question: "How does the webhook processing work?",
      answer:
        "When a PR is opened or updated, GitHub sends a POST request to our Express endpoint. The server first verifies the HMAC-SHA256 signature using the webhook secret, then parses the payload to extract the PR diff. Files are filtered (lock files, build artifacts, node_modules are skipped) and prioritized (auth/payment/security files first). The analysis runs asynchronously so the webhook always returns 200 immediately — this prevents GitHub from retrying and spamming the endpoint.",
    },
    {
      question: "How do you manage Claude API costs?",
      answer:
        "Three main strategies: (1) SHA256 content hashing for response caching — if the same code is reviewed again, we serve the cached result, saving ~60% of API calls. (2) Token estimation before calling the API — we estimate token count and intelligently truncate if needed, preventing wasted requests. (3) A model fallback chain — we try Claude 4.5 Haiku first (cheapest), then fall back to 3.5 Haiku. There's also a hard 1000-line limit per PR that tells developers to split large PRs.",
    },
    {
      question: "What's the auto-fix pipeline?",
      answer:
        "When the analyzer finds a fixable issue (missing input validation, deprecated function, unsafe pattern), it generates a unified diff patch. Getting the actual file content for the fix is tricky — we use a 4-step fallback chain: GitHub Contents API → Blob SHA API → raw_url fetch → reconstruct from diff. Once we have the content, we apply the patch, create a new branch, commit the fix, and open a PR linked back to the original. The hardest part was getting the diff parsing right.",
    },
    {
      question: "How is authentication handled?",
      answer:
        "Supabase Auth handles the heavy lifting — users authenticate via GitHub OAuth, which gives us their GitHub identity. For API-level auth on the server, we verify JWTs from Supabase and extract the user ID. The GitHub App installation uses separate installation tokens (not the user's personal token) to access repos, so we have scoped, minimal permissions. All database tables use Row Level Security (RLS) so users can only see their own data.",
    },
    {
      question: "What happens when the analysis fails?",
      answer:
        "Reliability was a priority. The webhook endpoint always returns 200 (so GitHub doesn't retry). If the analysis crashes mid-pipeline, the error is logged to the database with full context, and an error comment is posted on the PR so the developer knows something went wrong. The system degrades gracefully — if the security scan fails, the code quality review still posts; if Claude is down, we return a cached result or post a 'service unavailable' comment.",
    },
    {
      question: "What languages and frameworks are supported?",
      answer:
        "The AI analysis works on any language Claude understands — JavaScript, TypeScript, Python, Java, Go, Rust, C++, C#, Ruby, PHP, Swift, Kotlin, and more. The security scanner has specific rules for common vulnerability patterns across these languages. The supply chain analysis currently focuses on npm/yarn packages but the architecture supports adding pip, cargo, and other package managers.",
    },
  ];

  return (
    <section ref={elementRef as any} id="faq" className="relative py-32 overflow-hidden bg-black">
      <div className="absolute inset-0 grid-background opacity-30"></div>
      <div className="absolute bottom-1/3 left-1/4 w-72 h-72 bg-primary/15 rounded-full blur-3xl"></div>

      <div className="relative z-10 container mx-auto px-6 max-w-3xl">
        <div className={`text-center mb-16 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6">
            <HelpCircle className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wider">Technical Details</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Under The Hood
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Deep dives into implementation decisions and how things actually work
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className={`w-full space-y-4 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.2s' }}>
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-white/5 border border-white/10 rounded-lg px-6 hover:bg-white/10 transition-colors"
                data-testid={`accordion-faq-${index}`}
              >
                <AccordionTrigger className="text-left text-lg font-semibold text-white hover:text-primary">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-400 pt-2 pb-4 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
