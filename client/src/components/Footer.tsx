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
    <footer className="relative py-16 overflow-hidden border-t border-white/10">
      <div className="relative z-10 container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-1">
            <div className="flex items-center mb-6">
              <span className="text-white font-bold text-xl font-mono tracking-tight">CodeScopeAI</span>
            </div>
            <p className="text-gray-600 text-sm">
              AI-powered code review pipeline. Analyzes pull requests for security vulnerabilities, performance issues, and code quality. Generates auto-fix PRs.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-mono font-semibold text-gray-600 uppercase tracking-widest mb-4">
              Sections
            </h3>
            <ul className="space-y-3">
              {navigation.sections.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-500 hover:text-primary transition-colors text-sm"
                    data-testid={`link-footer-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-mono font-semibold text-gray-600 uppercase tracking-widest mb-4">
              App
            </h3>
            <ul className="space-y-3">
              {navigation.project.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-500 hover:text-primary transition-colors text-sm"
                    data-testid={`link-footer-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-mono font-semibold text-gray-600 uppercase tracking-widest mb-4">
              Social
            </h3>
            <ul className="space-y-3">
              {navigation.social.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-gray-500 hover:text-primary transition-colors text-sm flex items-center gap-2"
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

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-700 text-xs font-mono">
            &copy; {new Date().getFullYear()} CodeScopeAI
          </p>
          <p className="text-gray-700 text-xs font-mono">
            Full-stack portfolio project
          </p>
        </div>
      </div>
    </footer>
  );
}
