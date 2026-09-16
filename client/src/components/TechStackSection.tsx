import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { SiReact, SiTypescript, SiExpress, SiSupabase, SiVite, SiTailwindcss, SiGithub } from 'react-icons/si';
import { Brain, Shield, Key, Gauge, Database, Layers, Code2, Lock } from 'lucide-react';

interface TechCardProps {
  icon: React.ReactNode;
  name: string;
  reason: string;
  category: string;
  delay: number;
  isVisible: boolean;
}

function TechCard({ icon, name, reason, category, delay, isVisible }: TechCardProps) {
  return (
    <div
      className={`stagger-item ${isVisible ? 'animate-in' : ''} group relative bg-white/[0.03] border border-white/10 rounded-2xl p-5 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-500 hover:-translate-y-1`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-semibold text-white">{name}</h4>
            <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wider bg-white/5 px-2 py-0.5 rounded-full">{category}</span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">{reason}</p>
        </div>
      </div>
    </div>
  );
}

export default function TechStackSection() {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.1 });

  const technologies = [
    {
      icon: <SiReact className="w-5 h-5" />,
      name: 'React 18 + TypeScript',
      reason: 'Type-safe component architecture with concurrent rendering for smooth UI',
      category: 'Frontend',
    },
    {
      icon: <SiVite className="w-5 h-5" />,
      name: 'Vite',
      reason: 'Instant HMR and blazing fast builds — 10x faster than Webpack',
      category: 'Build',
    },
    {
      icon: <SiTailwindcss className="w-5 h-5" />,
      name: 'Tailwind + Radix UI',
      reason: 'Utility-first styling with accessible component primitives',
      category: 'Styling',
    },
    {
      icon: <Layers className="w-5 h-5" />,
      name: 'TanStack Query',
      reason: 'Server state management with caching, auto-refetching, and optimistic updates',
      category: 'State',
    },
    {
      icon: <SiExpress className="w-5 h-5" />,
      name: 'Express.js',
      reason: 'Minimal, flexible Node.js server with massive middleware ecosystem',
      category: 'Backend',
    },
    {
      icon: <SiSupabase className="w-5 h-5" />,
      name: 'Supabase (Postgres)',
      reason: 'Built-in auth, RLS policies, realtime — no separate auth service needed',
      category: 'Database',
    },
    {
      icon: <Brain className="w-5 h-5" />,
      name: 'Claude AI (Anthropic)',
      reason: 'Best code comprehension in testing — structured output, deep reasoning',
      category: 'AI',
    },
    {
      icon: <SiGithub className="w-5 h-5" />,
      name: 'GitHub Apps + Octokit',
      reason: 'Webhooks, installation tokens, granular repo access control',
      category: 'Integration',
    },
    {
      icon: <Key className="w-5 h-5" />,
      name: 'Supabase Auth + JWT',
      reason: 'GitHub OAuth flow with session management and token refresh',
      category: 'Auth',
    },
    {
      icon: <Shield className="w-5 h-5" />,
      name: 'Helmet + Rate Limiting',
      reason: 'Standard hardening: CSP headers, HMAC webhook verification, rate limits',
      category: 'Security',
    },
    {
      icon: <Code2 className="w-5 h-5" />,
      name: 'Wouter',
      reason: 'Tiny client-side router (2KB) — does exactly what\'s needed, nothing more',
      category: 'Routing',
    },
    {
      icon: <Database className="w-5 h-5" />,
      name: 'Drizzle ORM',
      reason: 'Type-safe SQL with zero-overhead, Zod schema validation baked in',
      category: 'ORM',
    },
  ];

  return (
    <section ref={elementRef as any} id="tech-stack" className="relative py-32 overflow-hidden bg-black">
      <div className="absolute inset-0 grid-background opacity-20" />
      <div className="absolute top-1/2 right-1/4 w-[400px] h-[400px] bg-blue-500/8 rounded-full blur-[120px]" />

      <div className="relative z-10 container mx-auto px-6">
        {/* Section Header */}
        <div className={`text-center mb-16 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 mb-6">
            <Gauge className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-xs font-medium text-blue-300 uppercase tracking-wider">Tech Stack</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Built With
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Every technology was chosen for a reason — not just because it's popular
          </p>
        </div>

        {/* Tech Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
          {technologies.map((tech, index) => (
            <TechCard
              key={index}
              icon={tech.icon}
              name={tech.name}
              reason={tech.reason}
              category={tech.category}
              delay={index * 0.05}
              isVisible={isVisible}
            />
          ))}
        </div>

        {/* Bottom note */}
        <div className={`text-center mt-12 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.6s' }}>
          <div className="inline-flex items-center gap-3 bg-white/[0.03] border border-white/10 rounded-full px-6 py-3">
            <Lock className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-400">
              Row Level Security on every table — users can only see their own data, even if the API has a bug
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
