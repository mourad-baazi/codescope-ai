import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { ArrowRight, GitPullRequest, Server, Brain, Shield, Package, Wrench, MessageSquare, Database, FileCode, Zap } from 'lucide-react';

interface PipelineNodeProps {
  icon: React.ElementType;
  label: string;
  detail: string;
  color: string;
  delay: number;
  isVisible: boolean;
}

function PipelineNode({ icon: Icon, label, detail, color, delay, isVisible }: PipelineNodeProps) {
  return (
    <div
      className={`group relative stagger-item ${isVisible ? 'animate-in' : ''}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className={`relative bg-white/[0.03] border border-white/10 rounded-2xl p-5 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-500 hover:-translate-y-1`}>
        {/* Glow on hover */}
        <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl -z-10 ${color}`} />
        
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <h4 className="text-sm font-semibold text-white mb-1">{label}</h4>
        <p className="text-xs text-gray-500 leading-relaxed">{detail}</p>
      </div>
    </div>
  );
}

export default function ArchitectureSection() {
  const { elementRef, isVisible } = useScrollAnimation({ threshold: 0.1 });

  const pipelineSteps = [
    {
      icon: GitPullRequest,
      label: 'GitHub Webhook',
      detail: 'PR event fires, HMAC-verified Express endpoint receives payload',
      color: 'bg-violet-500/20',
    },
    {
      icon: FileCode,
      label: 'File Filtering',
      detail: 'Skips lock files, build artifacts, node_modules — only real code',
      color: 'bg-blue-500/20',
    },
    {
      icon: Zap,
      label: 'Smart Priority',
      detail: 'Auth/payment/security files analyzed first by file-risk scoring',
      color: 'bg-cyan-500/20',
    },
    {
      icon: Brain,
      label: 'Claude AI Analysis',
      detail: 'Structured prompt → Claude returns categorized issues with severity',
      color: 'bg-emerald-500/20',
    },
    {
      icon: Shield,
      label: 'Security Scan',
      detail: 'Separate pass for SQLi, XSS, hardcoded secrets, insecure crypto',
      color: 'bg-red-500/20',
    },
    {
      icon: Package,
      label: 'Supply Chain',
      detail: 'Flags typosquatting, unmaintained packages, low download counts',
      color: 'bg-orange-500/20',
    },
    {
      icon: Wrench,
      label: 'Auto-Fix Generation',
      detail: 'Generates unified diff patch, opens a fix PR linked to original',
      color: 'bg-amber-500/20',
    },
    {
      icon: MessageSquare,
      label: 'PR Comment',
      detail: 'Formatted markdown review with risk score posted directly on PR',
      color: 'bg-pink-500/20',
    },
  ];

  const fallbackChain = [
    { step: '1', method: 'GitHub Contents API', desc: 'Direct file fetch via Octokit' },
    { step: '2', method: 'Blob SHA API', desc: 'Fetch by git blob SHA reference' },
    { step: '3', method: 'raw_url fetch', desc: 'Download from raw GitHub URL' },
    { step: '4', method: 'Reconstruct from diff', desc: 'Rebuild file from PR diff hunks' },
  ];

  const costControls = [
    { icon: Database, label: 'SHA256 Cache', value: '~60%', desc: 'API calls saved' },
    { icon: Zap, label: 'Token Estimator', value: '1000', desc: 'Max lines/PR' },
    { icon: Server, label: 'Model Fallback', value: '3-tier', desc: 'Cheapest first' },
  ];

  return (
    <section ref={elementRef as any} id="architecture" className="relative py-32 overflow-hidden bg-black">
      <div className="absolute inset-0 grid-background opacity-20" />
      <div className="absolute top-1/3 left-1/5 w-[500px] h-[500px] bg-violet-500/8 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/5 w-[400px] h-[400px] bg-cyan-500/8 rounded-full blur-[120px]" />

      <div className="relative z-10 container mx-auto px-6">
        {/* Section Header */}
        <div className={`text-center mb-20 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1.5 mb-6">
            <Server className="w-3.5 h-3.5 text-violet-400" />
            <span className="text-xs font-medium text-violet-300 uppercase tracking-wider">System Architecture</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            The Review Pipeline
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            From PR event to posted review in ~10-15 seconds. Here's every step the code travels through.
          </p>
        </div>

        {/* Pipeline Flow */}
        <div className="max-w-6xl mx-auto mb-24">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {pipelineSteps.map((step, index) => (
              <div key={index} className="relative">
                <PipelineNode
                  icon={step.icon}
                  label={step.label}
                  detail={step.detail}
                  color={step.color}
                  delay={index * 0.1}
                  isVisible={isVisible}
                />
                {/* Arrow connector (hidden on last item and at row breaks) */}
                {index < pipelineSteps.length - 1 && index % 4 !== 3 && (
                  <div className="hidden md:flex absolute top-1/2 -right-2 transform -translate-y-1/2 z-20">
                    <ArrowRight className="w-4 h-4 text-white/20" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Two-column: Fallback Chain + Cost Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* File Content Fallback Chain */}
          <div className={`bg-white/[0.02] border border-white/10 rounded-2xl p-8 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.3s' }}>
            <h3 className="text-xl font-bold text-white mb-2">File Content Fallback Chain</h3>
            <p className="text-sm text-gray-500 mb-6">
              Getting actual file content for auto-fixes is surprisingly tricky. This 4-step cascade ensures one always works.
            </p>
            <div className="space-y-3">
              {fallbackChain.map((item, index) => (
                <div key={index} className="flex items-start gap-4 group">
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 flex items-center justify-center text-xs font-bold text-cyan-400">
                    {item.step}
                  </div>
                  <div className="flex-1 pt-1">
                    <div className="text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors">{item.method}</div>
                    <div className="text-xs text-gray-500">{item.desc}</div>
                  </div>
                  {index < fallbackChain.length - 1 && (
                    <div className="absolute left-[39px] mt-8 w-px h-3 bg-white/10" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Cost Controls */}
          <div className={`bg-white/[0.02] border border-white/10 rounded-2xl p-8 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`} style={{ animationDelay: '0.5s' }}>
            <h3 className="text-xl font-bold text-white mb-2">Cost Management</h3>
            <p className="text-sm text-gray-500 mb-6">
              Every decision in the pipeline has cost implications. Smart caching and model selection minimize API spend.
            </p>
            <div className="space-y-4">
              {costControls.map((control, index) => (
                <div key={index} className="flex items-center gap-4 bg-white/[0.02] rounded-xl p-4 border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <control.icon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">{control.label}</div>
                    <div className="text-xs text-gray-500">{control.desc}</div>
                  </div>
                  <div className="text-lg font-bold text-emerald-400 font-mono">{control.value}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-lg">
              <p className="text-xs text-emerald-400/80">
                <span className="font-semibold">Model fallback chain:</span> Claude 4.5 Haiku (cheapest) → Claude 3.5 Haiku → handles graceful degradation
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
