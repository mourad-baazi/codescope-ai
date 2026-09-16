import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Github, Linkedin, Mail } from "lucide-react";

export default function Team() {
  const teamMembers = [
    {
      name: "Alex Thompson",
      role: "CEO & Founder",
      bio: "Former Google engineer with 8+ years in AI/ML. Built scalable systems for 10M+ users.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
      links: {
        github: "https://github.com",
        linkedin: "https://linkedin.com",
        email: "alex@vicode.app"
      }
    },
    {
      name: "Sarah Chen",
      role: "CTO & Co-Founder", 
      bio: "Ex-Microsoft Azure architect. Expert in distributed systems and security analysis.",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face",
      links: {
        github: "https://github.com",
        linkedin: "https://linkedin.com",
        email: "sarah@vicode.app"
      }
    },
    {
      name: "Marcus Rodriguez",
      role: "Lead AI Engineer",
      bio: "PhD in Computer Science. Previously at OpenAI, specializing in code analysis and LLMs.",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face",
      links: {
        github: "https://github.com",
        linkedin: "https://linkedin.com",
        email: "marcus@vicode.app"
      }
    },
    {
      name: "Emily Davis",
      role: "Head of Product",
      bio: "Former Stripe PM. Expert in developer tools and enterprise software solutions.",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face",
      links: {
        github: "https://github.com",
        linkedin: "https://linkedin.com",
        email: "emily@vicode.app"
      }
    },
    {
      name: "David Kim",
      role: "Senior DevOps Engineer",
      bio: "Kubernetes expert with experience at AWS. Ensures ViCode scales to millions of reviews.",
      avatar: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=400&h=400&fit=crop&crop=face",
      links: {
        github: "https://github.com",
        linkedin: "https://linkedin.com", 
        email: "david@vicode.app"
      }
    }
  ];

  return (
    <div className="relative min-h-screen bg-black text-white">
      <div className="grain"></div>
      <Header />
      
      <main className="pt-20">
        {/* Hero Section */}
        <section className="relative py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-black via-black/95 to-black"></div>
          <div className="absolute inset-0 grid-background opacity-30"></div>
          
          <div className="relative z-10 container mx-auto px-6 text-center">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Meet the{" "}
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                ViCode Team
              </span>
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-12">
              We're a team of passionate engineers, designers, and AI researchers dedicated to 
              revolutionizing code review with cutting-edge artificial intelligence.
            </p>
          </div>
        </section>

        {/* Team Grid */}
        <section className="relative py-20">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {teamMembers.map((member, index) => (
                <div 
                  key={member.name}
                  className={`group relative bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-blue-500/50 transition-all duration-300 hover:transform hover:scale-105 ${
                    index === 0 ? 'md:col-span-2 lg:col-span-1 lg:col-start-2' : ''
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  <div className="relative z-10 text-center">
                    <div className="relative mx-auto mb-6 w-32 h-32">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-full h-full rounded-full object-cover border-4 border-blue-500/30 group-hover:border-blue-500/70 transition-colors duration-300"
                      />
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 group-hover:from-blue-500/30 group-hover:to-purple-500/30 transition-all duration-300"></div>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-white mb-2">{member.name}</h3>
                    <div className="text-blue-400 font-semibold mb-4 text-lg">{member.role}</div>
                    <p className="text-gray-400 text-sm leading-relaxed mb-6">{member.bio}</p>
                    
                    <div className="flex justify-center space-x-4">
                      <a
                        href={member.links.github}
                        className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors duration-200 hover:text-blue-400"
                      >
                        <Github className="w-5 h-5" />
                      </a>
                      <a
                        href={member.links.linkedin}
                        className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors duration-200 hover:text-blue-400"
                      >
                        <Linkedin className="w-5 h-5" />
                      </a>
                      <a
                        href={`mailto:${member.links.email}`}
                        className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors duration-200 hover:text-blue-400"
                      >
                        <Mail className="w-5 h-5" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="relative py-20 border-t border-white/10">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Want to{" "}
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Join Us?
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
              We're always looking for talented individuals to join our mission of revolutionizing code review.
            </p>
            <a
              href="mailto:careers@vicode.app"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-lg font-semibold transition-all duration-200 hover:scale-105 shadow-lg shadow-blue-500/25"
            >
              <Mail className="w-5 h-5" />
              Get in Touch
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
