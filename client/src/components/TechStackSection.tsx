import { SiReact, SiTypescript, SiExpress, SiSupabase, SiVite, SiTailwindcss, SiGithub } from 'react-icons/si';

export default function TechStackSection() {
  const technologies = [
    { name: 'React 18 + TypeScript', reason: 'Type-safe component architecture with concurrent rendering', category: 'Frontend', icon: <SiReact className="w-4 h-4" /> },
    { name: 'Vite', reason: 'Instant HMR, 10x faster builds than Webpack', category: 'Build', icon: <SiVite className="w-4 h-4" /> },
    { name: 'Tailwind + Radix UI', reason: 'Utility-first styling with accessible primitives', category: 'Styling', icon: <SiTailwindcss className="w-4 h-4" /> },
    { name: 'TanStack Query', reason: 'Server state with caching, auto-refetch, optimistic updates', category: 'State', icon: null },
    { name: 'Express.js', reason: 'Minimal Node.js server with massive middleware ecosystem', category: 'Backend', icon: <SiExpress className="w-4 h-4" /> },
    { name: 'Supabase (Postgres)', reason: 'Built-in auth, RLS policies, realtime subscriptions', category: 'Database', icon: <SiSupabase className="w-4 h-4" /> },
    { name: 'Claude AI (Anthropic)', reason: 'Best code comprehension in testing, structured output', category: 'AI', icon: null },
    { name: 'GitHub Apps + Octokit', reason: 'Webhooks, installation tokens, granular repo access', category: 'Integration', icon: <SiGithub className="w-4 h-4" /> },
    { name: 'Supabase Auth + JWT', reason: 'GitHub OAuth with session management and refresh', category: 'Auth', icon: null },
    { name: 'Helmet + Rate Limiting', reason: 'CSP headers, HMAC webhook verification, rate limits', category: 'Security', icon: null },
    { name: 'Wouter', reason: 'Tiny client-side router (2KB), does exactly what is needed', category: 'Routing', icon: null },
    { name: 'Drizzle ORM', reason: 'Type-safe SQL with zero overhead, Zod validation', category: 'ORM', icon: null },
  ];

  return (
    <section id="tech-stack" className="relative py-24 overflow-hidden bg-black border-t border-white/5">
      <div className="relative z-10 container mx-auto px-6">
        <div className="mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">Tech Stack</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Built With
          </h2>
          <p className="text-base text-gray-500 max-w-xl">
            Every technology chosen for a reason, not because it is popular.
          </p>
        </div>

        {/* Dense table layout */}
        <div className="max-w-4xl">
          <div className="border border-white/10">
            {/* Table header */}
            <div className="grid grid-cols-12 gap-0 px-4 py-2 bg-white/[0.02] border-b border-white/10 text-xs font-mono uppercase tracking-wider text-gray-600">
              <div className="col-span-1"></div>
              <div className="col-span-3">Technology</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-6">Rationale</div>
            </div>
            
            {/* Table rows */}
            {technologies.map((tech, index) => (
              <div
                key={index}
                className="grid grid-cols-12 gap-0 px-4 py-3 border-b border-white/5 hover:bg-white/[0.02] transition-colors duration-150 items-center"
              >
                <div className="col-span-1 text-gray-600">
                  {tech.icon || <span className="text-xs font-mono text-gray-700">{String(index + 1).padStart(2, '0')}</span>}
                </div>
                <div className="col-span-3 text-sm font-semibold text-white">{tech.name}</div>
                <div className="col-span-2">
                  <span className="text-xs font-mono text-gray-600 uppercase tracking-wider">{tech.category}</span>
                </div>
                <div className="col-span-6 text-sm text-gray-500">{tech.reason}</div>
              </div>
            ))}
          </div>

          {/* Bottom note */}
          <div className="mt-6 text-xs text-gray-600 font-mono border-l-2 border-primary/40 pl-3">
            Row Level Security on every table. Users can only see their own data, even if the API has a bug.
          </div>
        </div>
      </div>
    </section>
  );
}
