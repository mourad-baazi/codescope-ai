export default function ArchitectureSection() {
  const pipelineSteps = [
    { label: 'GitHub Webhook', detail: 'PR event fires, HMAC-verified Express endpoint receives payload', tag: 'TRIGGER' },
    { label: 'File Filtering', detail: 'Skips lock files, build artifacts, node_modules', tag: 'FILTER' },
    { label: 'Smart Priority', detail: 'Auth/payment/security files analyzed first by file-risk scoring', tag: 'PRIORITY' },
    { label: 'Claude AI Analysis', detail: 'Structured prompt sent to Claude, returns categorized issues with severity', tag: 'ANALYZE' },
    { label: 'Security Scan', detail: 'Separate pass for SQLi, XSS, hardcoded secrets, insecure crypto', tag: 'SECURITY' },
    { label: 'Supply Chain', detail: 'Flags typosquatting, unmaintained packages, low download counts', tag: 'DEPS' },
    { label: 'Auto-Fix Generation', detail: 'Generates unified diff patch, opens a fix PR linked to original', tag: 'FIX' },
    { label: 'PR Comment', detail: 'Formatted markdown review with risk score posted directly on PR', tag: 'OUTPUT' },
  ];

  const fallbackChain = [
    { step: '1', method: 'GitHub Contents API', desc: 'Direct file fetch via Octokit' },
    { step: '2', method: 'Blob SHA API', desc: 'Fetch by git blob SHA reference' },
    { step: '3', method: 'raw_url fetch', desc: 'Download from raw GitHub URL' },
    { step: '4', method: 'Reconstruct from diff', desc: 'Rebuild file from PR diff hunks' },
  ];

  const costControls = [
    { label: 'SHA256 Cache', value: '~60%', desc: 'API calls saved' },
    { label: 'Token Estimator', value: '1000', desc: 'Max lines/PR' },
    { label: 'Model Fallback', value: '3-tier', desc: 'Cheapest first' },
  ];

  return (
    <section id="architecture" className="relative py-24 overflow-hidden bg-black border-t border-white/5">
      <div className="relative z-10 container mx-auto px-6">
        {/* Section Header */}
        <div className="mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">System Architecture</p>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            The Review Pipeline
          </h2>
          <p className="text-base text-gray-500 max-w-xl">
            From PR event to posted review in 10-15 seconds. Every step the code travels through.
          </p>
        </div>

        {/* Pipeline Flow — vertical numbered list */}
        <div className="max-w-4xl mb-20">
          <div className="border border-white/10">
            {pipelineSteps.map((step, index) => (
              <div
                key={index}
                className="flex items-start gap-4 px-4 py-4 border-b border-white/5 last:border-b-0 hover:bg-white/[0.02] transition-colors duration-150"
              >
                <span className="text-xs font-mono text-gray-700 pt-0.5 w-6 flex-shrink-0">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-xs font-mono uppercase tracking-wider text-primary w-20 flex-shrink-0 pt-0.5">
                  {step.tag}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-white">{step.label}</h4>
                  <p className="text-xs text-gray-600 mt-1">{step.detail}</p>
                </div>
                {index < pipelineSteps.length - 1 && (
                  <span className="text-gray-800 text-xs font-mono pt-0.5">&#8595;</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Two-column: Fallback Chain + Cost Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl">
          {/* File Content Fallback Chain */}
          <div className="border border-white/10 p-6">
            <h3 className="text-lg font-bold text-white mb-2 font-mono">File Content Fallback Chain</h3>
            <p className="text-sm text-gray-600 mb-6">
              Getting actual file content for auto-fixes is surprisingly tricky. This 4-step cascade ensures one always works.
            </p>
            <div className="space-y-0">
              {fallbackChain.map((item, index) => (
                <div key={index} className="flex items-start gap-4 py-3 border-b border-white/5 last:border-b-0">
                  <span className="text-xs font-mono text-primary font-bold w-4 flex-shrink-0">{item.step}</span>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">{item.method}</div>
                    <div className="text-xs text-gray-600">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cost Controls */}
          <div className="border border-white/10 p-6">
            <h3 className="text-lg font-bold text-white mb-2 font-mono">Cost Management</h3>
            <p className="text-sm text-gray-600 mb-6">
              Every decision in the pipeline has cost implications. Smart caching and model selection minimize API spend.
            </p>
            <div className="space-y-0">
              {costControls.map((control, index) => (
                <div key={index} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-b-0">
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">{control.label}</div>
                    <div className="text-xs text-gray-600">{control.desc}</div>
                  </div>
                  <div className="text-lg font-bold text-primary font-mono">{control.value}</div>
                </div>
              ))}
            </div>
            <div className="mt-6 text-xs text-gray-600 font-mono border-l-2 border-primary/40 pl-3">
              Model fallback chain: Claude 4.5 Haiku (cheapest) → Claude 3.5 Haiku → graceful degradation
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
