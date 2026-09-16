import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Analytics } from "@vercel/analytics/react";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Home from "@/pages/Home";
import SignUp from "@/pages/SignUp";
import Login from "@/pages/Login";
import DashboardImproved from "@/pages/DashboardNew";
import DashboardRepos from "@/pages/DashboardRepos";
import DashboardReviews from "@/pages/DashboardReviews";
import ReviewDetail from "@/pages/ReviewDetail";
import DashboardSettings from "@/pages/DashboardSettings";
import DashboardBilling from "@/pages/DashboardBilling";
import DashboardWrapper from "@/components/DashboardWrapper";
import Welcome from "@/pages/Welcome";
import ConnectGitHub from "@/pages/ConnectGitHub";
import SelectRepos from "@/pages/SelectRepos";
import SetupComplete from "@/pages/SetupComplete";
import NotFound from "@/pages/not-found";
import Team from "@/pages/Team";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/team" component={Team} />
      <Route path="/signup" component={SignUp} />
      <Route path="/login" component={Login} />
      <Route path="/dashboard">
        <ProtectedRoute>
          <DashboardWrapper>
            <DashboardImproved />
          </DashboardWrapper>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/repos">
        <ProtectedRoute>
          <DashboardWrapper>
            <DashboardRepos />
          </DashboardWrapper>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/reviews">
        <ProtectedRoute>
          <DashboardWrapper>
            <DashboardReviews />
          </DashboardWrapper>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/reviews/:id">
        <ProtectedRoute>
          <DashboardWrapper>
            <ReviewDetail />
          </DashboardWrapper>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/settings">
        <ProtectedRoute>
          <DashboardWrapper>
            <DashboardSettings />
          </DashboardWrapper>
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/billing">
        <ProtectedRoute>
          <DashboardWrapper>
            <DashboardBilling />
          </DashboardWrapper>
        </ProtectedRoute>
      </Route>
      <Route path="/onboarding/welcome">
        <ProtectedRoute>
          <Welcome />
        </ProtectedRoute>
      </Route>
      <Route path="/onboarding/connect-github">
        <ProtectedRoute>
          <ConnectGitHub />
        </ProtectedRoute>
      </Route>
      <Route path="/onboarding/select-repos">
        <ProtectedRoute>
          <SelectRepos />
        </ProtectedRoute>
      </Route>
      <Route path="/onboarding/setup-complete">
        <ProtectedRoute>
          <SetupComplete />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Analytics />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
