import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function FAQSection() {
  const faqs = [
    {
      question: "How does the webhook processing work?",
      answer:
        "When a PR is opened or updated, GitHub sends a POST request to our Express endpoint. The server first verifies the HMAC-SHA256 signature using the webhook secret, then parses the payload to extract the PR diff. Files are filtered (lock files, build artifacts, node_modules are skipped) and prioritized (auth/payment/security files first). The analysis runs asynchronously so the webhook always returns 200 immediately. This prevents GitHub from retrying and spamming the endpoint.",
    },
    {
      question: "How do you manage Claude API costs?",
      answer:
        "Three main strategies: (1) SHA256 content hashing for response caching. If the same code is reviewed again, we serve the cached result, saving ~60% of API calls. (2) Token estimation before calling the API. We estimate token count and intelligently truncate if needed, preventing wasted requests. (3) A model fallback chain. We try Claude 4.5 Haiku first (cheapest), then fall back to 3.5 Haiku. There is also a hard 1000-line limit per PR that tells developers to split large PRs.",
    },
    {
      question: "What is the auto-fix pipeline?",
      answer:
        "When the analyzer finds a fixable issue (missing input validation, deprecated function, unsafe pattern), it generates a unified diff patch. Getting the actual file content for the fix is tricky. We use a 4-step fallback chain: GitHub Contents API, Blob SHA API, raw_url fetch, reconstruct from diff. Once we have the content, we apply the patch, create a new branch, commit the fix, and open a PR linked back to the original.",
    },
    {
      question: "How is authentication handled?",
      answer:
        "Supabase Auth handles the heavy lifting. Users authenticate via GitHub OAuth, which gives us their GitHub identity. For API-level auth on the server, we verify JWTs from Supabase and extract the user ID. The GitHub App installation uses separate installation tokens (not the user's personal token) to access repos, so we have scoped, minimal permissions. All database tables use Row Level Security (RLS) so users can only see their own data.",
    },
    {
      question: "What happens when the analysis fails?",
      answer:
        "Reliability was a priority. The webhook endpoint always returns 200 (so GitHub does not retry). If the analysis crashes mid-pipeline, the error is logged to the database with full context, and an error comment is posted on the PR so the developer knows something went wrong. The system degrades gracefully. If the security scan fails, the code quality review still posts. If Claude is down, we return a cached result or post a service-unavailable comment.",
    },
    {
      question: "What languages and frameworks are supported?",
      answer:
        "The AI analysis works on any language Claude understands: JavaScript, TypeScript, Python, Java, Go, Rust, C++, C#, Ruby, PHP, Swift, Kotlin, and more. The security scanner has specific rules for common vulnerability patterns across these languages. The supply chain analysis currently focuses on npm/yarn packages but the architecture supports adding pip, cargo, and other package managers.",
    },
  ];

  return (
    <section id="faq" className="relative py-24 overflow-hidden bg-black border-t border-white/5">
      <div className="relative z-10 container mx-auto px-6 max-w-3xl">
        <div className="mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">Technical Details</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Under The Hood
          </h2>
          <p className="text-base text-gray-500 max-w-xl">
            Implementation decisions and how things actually work.
          </p>
        </div>

        <div className="max-w-3xl">
          <Accordion type="single" collapsible className="w-full space-y-0">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border border-white/10 border-b-0 last:border-b px-6 hover:bg-white/[0.02] transition-colors rounded-none"
                data-testid={`accordion-faq-${index}`}
              >
                <AccordionTrigger className="text-left text-sm font-semibold text-white hover:text-primary py-4 font-mono">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-500 text-sm pt-0 pb-4 leading-relaxed">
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
