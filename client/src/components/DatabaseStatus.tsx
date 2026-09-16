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

  const glowColor = {
    checking: 'shadow-amber-400/50',
    connected: 'shadow-emerald-400/50',
    disconnected: 'shadow-red-400/50',
  }[state];

  const ringColor = {
    checking: 'bg-amber-400/30',
    connected: 'bg-emerald-400/30',
    disconnected: 'bg-red-400/30',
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
      {/* Animated dot */}
      <div className="relative flex items-center justify-center w-5 h-5">
        {/* Ping ring animation */}
        {state === 'checking' && (
          <span className={`absolute inline-flex h-full w-full rounded-full ${ringColor} animate-ping opacity-75`} />
        )}
        {state === 'connected' && (
          <span className={`absolute inline-flex h-3 w-3 rounded-full ${ringColor} animate-ping opacity-50`} />
        )}
        {/* Core dot */}
        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${dotColor} shadow-lg ${glowColor}`} />
      </div>

      {/* Label text */}
      <span className={`text-xs font-medium hidden sm:inline ${
        state === 'connected' ? 'text-emerald-400/80' :
        state === 'disconnected' ? 'text-red-400/80' :
        'text-amber-400/80'
      }`}>
        {label}
      </span>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute top-full mt-2 right-0 z-[100] min-w-[220px] bg-gray-900/95 backdrop-blur-xl border border-white/10 rounded-xl p-4 shadow-2xl shadow-black/50">
          <div className="absolute -top-1.5 right-4 w-3 h-3 bg-gray-900/95 border-l border-t border-white/10 rotate-45" />
          
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className={`inline-flex rounded-full h-2 w-2 ${dotColor}`} />
              <span className="text-sm font-semibold text-white">
                Database {state === 'connected' ? 'Connected' : state === 'disconnected' ? 'Disconnected' : 'Checking...'}
              </span>
            </div>

            {health && (
              <>
                <div className="h-px bg-white/10" />
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <span className="text-gray-500">Latency</span>
                  <span className="text-gray-300 text-right font-mono">{health.latency_ms}ms</span>
                  <span className="text-gray-500">Status</span>
                  <span className="text-gray-300 text-right">{health.status}</span>
                </div>
              </>
            )}

            {health?.error && (
              <div className="text-xs text-red-400/80 bg-red-400/10 rounded-lg p-2 border border-red-400/20">
                {health.error}
              </div>
            )}

            {lastChecked && (
              <>
                <div className="h-px bg-white/10" />
                <div className="text-xs text-gray-500">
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
