import { useEffect, useState, useCallback } from 'react';

interface HealthStatus {
  status: 'ok' | 'degraded';
  database: 'connected' | 'disconnected';
  timestamp: string;
  latency_ms: number;
  error?: string;
}

type ConnectionState = 'checking' | 'connected' | 'disconnected';

export default function DatabaseStatus() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [state, setState] = useState<ConnectionState>('checking');
  const [showTooltip, setShowTooltip] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkHealth = useCallback(async () => {
    setState('checking');
    try {
      const response = await fetch('/api/health', {
        signal: AbortSignal.timeout(8000),
      });
      const data: HealthStatus = await response.json();
      setHealth(data);
      setState(data.database === 'connected' ? 'connected' : 'disconnected');
      setLastChecked(new Date());
    } catch {
      setState('disconnected');
      setHealth(null);
      setLastChecked(new Date());
    }
  }, []);

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, [checkHealth]);

  const dotColor = {
    checking: 'bg-amber-400',
    connected: 'bg-emerald-400',
    disconnected: 'bg-red-400',
  }[state];

  const label = {
    checking: 'Checking...',
    connected: 'DB Online',
    disconnected: 'DB Offline',
  }[state];

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div
      className="relative flex items-center gap-2 cursor-pointer select-none"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      data-testid="database-status"
    >
      {/* Status dot */}
      <div className="relative flex items-center justify-center w-5 h-5">
        <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColor}`} />
      </div>

      {/* Label text */}
      <span className={`text-xs font-mono hidden sm:inline ${
        state === 'connected' ? 'text-emerald-400/80' :
        state === 'disconnected' ? 'text-red-400/80' :
        'text-amber-400/80'
      }`}>
        {label}
      </span>

      {/* Tooltip — opaque, no glassmorphism */}
      {showTooltip && (
        <div className="absolute top-full mt-2 right-0 z-[100] min-w-[220px] bg-gray-950 border border-white/10 p-4 shadow-2xl shadow-black/80">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className={`inline-flex rounded-full h-2 w-2 ${dotColor}`} />
              <span className="text-sm font-semibold text-white font-mono">
                Database {state === 'connected' ? 'Connected' : state === 'disconnected' ? 'Disconnected' : 'Checking...'}
              </span>
            </div>

            {health && (
              <>
                <div className="h-px bg-white/10" />
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <span className="text-gray-600">Latency</span>
                  <span className="text-gray-300 text-right">{health.latency_ms}ms</span>
                  <span className="text-gray-600">Status</span>
                  <span className="text-gray-300 text-right">{health.status}</span>
                </div>
              </>
            )}

            {health?.error && (
              <div className="text-xs text-red-400/80 bg-red-400/5 p-2 border border-red-400/20 font-mono">
                {health.error}
              </div>
            )}

            {lastChecked && (
              <>
                <div className="h-px bg-white/10" />
                <div className="text-xs text-gray-600 font-mono">
                  Last checked: {formatTime(lastChecked)}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
