export default function VerticalVideoSection() {
  return (
    <section className="py-20 bg-black relative overflow-hidden">
      <div className="absolute inset-0 grid-background opacity-30"></div>
      <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Live Integration Demo
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            See how ViCode integrates seamlessly into your existing GitHub workflow
          </p>
        </div>
        
        <div className="flex flex-col lg:flex-row items-center gap-12 max-w-7xl mx-auto">
          {/* TikTok-style vertical video */}
          <div className="flex-1 flex justify-center">
            <div className="relative w-80 h-[640px] rounded-3xl overflow-hidden bg-gray-900 border-2 border-gray-800 shadow-2xl">
              {/* Video placeholder */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full flex items-center justify-center mb-4 mx-auto">
                    <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                  <p className="text-gray-400 font-medium">Demo Video</p>
                  <p className="text-sm text-gray-500 mt-2 px-4">
                    Vertical video will be loaded from /videos/demo-vertical.mp4
                  </p>
                </div>
              </div>
              {/* Mobile-style interface overlay */}
              <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">CS</span>
                  </div>
                  <span className="text-white text-sm font-medium">ViCode</span>
                </div>
                <div className="text-white text-xs">Live Demo</div>
              </div>
              
              {/* Actual video element - commented out until video is added */}
              {/* 
              <video 
                controls 
                className="w-full h-full object-cover"
                poster="/images/demo-vertical-thumbnail.jpg"
                playsInline
                muted
                loop
              >
                <source src="/videos/demo-vertical.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
              */}
            </div>
          </div>
          
          {/* Content alongside the video */}
          <div className="flex-1 space-y-8">
            <div className="bg-gray-900/50 rounded-xl p-8 border border-gray-800">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Instant Bug Detection</h3>
                  <p className="text-gray-300">Watch AI catch potential bugs, security vulnerabilities, and performance issues in real-time as code is submitted.</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-900/50 rounded-xl p-8 border border-gray-800">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Lightning Fast Reviews</h3>
                  <p className="text-gray-300">Complete code reviews in 30 seconds instead of 30 minutes. See how much time your team can save.</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-900/50 rounded-xl p-8 border border-gray-800">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Smart Suggestions</h3>
                  <p className="text-gray-300">Get contextual improvement suggestions, best practices recommendations, and optimization tips.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
