import { SiGithub, SiX, SiLinkedin } from "react-icons/si";

export default function Footer() {
  const navigation = {
    sections: [
      { name: "Architecture", href: "#architecture" },
      { name: "Tech Stack", href: "#tech-stack" },
      { name: "Features", href: "#features" },
      { name: "How It Works", href: "#how-it-works" },
      { name: "Project Highlights", href: "#highlights" },
      { name: "Technical Details", href: "#faq" },
    ],
    project: [
      { name: "Dashboard", href: "/dashboard" },
      { name: "Login", href: "/login" },
      { name: "Sign Up", href: "/signup" },
    ],
    social: [
      { name: "GitHub", href: "#", Icon: SiGithub },
      { name: "X/Twitter", href: "#", Icon: SiX },
      { name: "LinkedIn", href: "#", Icon: SiLinkedin },
    ],
  };

  return (
    <footer className="relative py-20 overflow-hidden border-t border-white/10">
      <div className="absolute inset-0 bg-gradient-to-b from-black to-black/95"></div>
      <div className="absolute inset-0 grid-background opacity-50"></div>

      <div className="relative z-10 container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          <div className="md:col-span-1">
            <div className="flex items-center mb-6">
              <span className="text-white font-bold text-3xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent tracking-tight">CodeScopeAI</span>
            </div>
            <p className="text-gray-400 text-sm max-w-xs">
              AI-powered code review pipeline that automatically analyzes pull requests for security vulnerabilities, performance issues, and code quality — then generates auto-fix PRs.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
              Sections
            </h3>
            <ul className="space-y-3">
              {navigation.sections.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                    data-testid={`link-footer-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
              App
            </h3>
            <ul className="space-y-3">
              {navigation.project.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                    data-testid={`link-footer-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
              Social
            </h3>
            <ul className="space-y-3">
              {navigation.social.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm flex items-center gap-2"
                    data-testid={`link-social-${item.name.toLowerCase()}`}
                  >
                    <item.Icon className="w-4 h-4" />
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-center">
          <div className="relative inline-block">
            <div className="text-8xl md:text-[12rem] font-bold text-white/5 mb-8 select-none">
              CodeScopeAI
            </div>
            <div className="absolute inset-0 text-8xl md:text-[12rem] font-bold bg-gradient-to-r from-primary/30 via-blue-400/30 to-primary/30 bg-clip-text text-transparent blur-xl select-none animate-pulse-glow">
              CodeScopeAI
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()}, CodeScopeAI
          </p>
          <p className="text-gray-500 text-sm">
            Built as a full-stack portfolio project
          </p>
        </div>
      </div>
    </footer>
  );
}
