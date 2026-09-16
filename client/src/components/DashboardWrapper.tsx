import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface DashboardWrapperProps {
  children: React.ReactNode;
}

interface OnboardingStatus {
  step: string;
  github_connected: boolean;
  repos_selected: boolean;
  setup_completed: boolean;
}

interface UserStatus {
  onboarding: OnboardingStatus;
  github_connected: boolean;
  installation: any;
  repositories_count: number;
}

export default function DashboardWrapper({ children }: DashboardWrapperProps) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [userStatus, setUserStatus] = useState<UserStatus | null>(null);
  const [statusChecked, setStatusChecked] = useState(() => {
    // Clear any stale session storage to fix stuck state
    if (user?.id) {
      sessionStorage.removeItem(`status_checked_${user.id}`);
    }
    return false; // Always start fresh
  });

  // Debug authentication state
  console.log('🔐 DashboardWrapper - Authentication state:');
  console.log('🔐 User object:', user);
  console.log('🔐 User exists:', !!user);
  console.log('🔐 Status checked:', statusChecked);
  console.log('🔐 Is checking status:', isCheckingStatus);

  useEffect(() => {
    if (user && !statusChecked) {
      checkUserStatus();
    }
  }, [user, statusChecked]);

  const checkUserStatus = async () => {
    try {
      setIsCheckingStatus(true);
      console.log('🔍 Checking user status for:', user?.id);
      console.log('📋 Full user object:', user);
      
      // Check if user ID is valid
      if (!user?.id) {
        console.error('❌ No user ID found, cannot check status');
        setIsCheckingStatus(false);
        setStatusChecked(true);
        setLocation('/onboarding/welcome');
        return;
      }
      
      // Add timeout to prevent infinite loading
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const apiUrl = `/api/github/status?user_id=${user.id}`;
      console.log('🌐 API URL:', apiUrl);
      
      const response = await fetch(apiUrl, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log('✅ Status check response:', response.status);
      
      if (response.ok) {
        const status = await response.json();
        setUserStatus(status);
        
        // Check if user needs to complete GitHub onboarding
        if (!status.github_connected) {
          // User hasn't connected GitHub yet, redirect to welcome
          setLocation('/onboarding/welcome');
          return;
        }
        
        if (status.github_connected && !status.onboarding.repos_selected) {
          // User connected GitHub but didn't select repos
          setLocation('/onboarding/select-repos');
          return;
        }
        
        if (status.onboarding.repos_selected && !status.onboarding.setup_completed) {
          // User selected repos but didn't complete setup
          setLocation('/onboarding/setup-complete');
          return;
        }
        
        // User has completed onboarding, show dashboard
        console.log('✅ User has completed onboarding, showing dashboard');
        setIsCheckingStatus(false);
        setStatusChecked(true);
        // Save status check to session storage to prevent repeated checks
        if (user?.id) {
          sessionStorage.setItem(`status_checked_${user.id}`, 'true');
        }
        return; // Don't fall through to error handling
      } else {
        console.error('Failed to fetch user status');
        // If we can't check status, assume they need onboarding
        setLocation('/onboarding/welcome');
      }
    } catch (error) {
      console.error('Error checking user status:', error);
      // On error, redirect to welcome to be safe
      setLocation('/onboarding/welcome');
    } finally {
      setIsCheckingStatus(false);
      setStatusChecked(true);
      // Save status check to session storage to prevent repeated checks
      if (user?.id) {
        sessionStorage.setItem(`status_checked_${user.id}`, 'true');
      }
    }
  };

  if (isCheckingStatus) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600 dark:text-slate-400">Checking your setup...</p>
        </div>
      </div>
    );
  }

  // If we get here, user has completed onboarding
  return <>{children}</>;
}
