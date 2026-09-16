import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { LogOut } from "lucide-react";
import { useLocation } from "wouter";

export default function DashboardSettings() {
  const { user, signOut } = useAuth();
  const [, setLocation] = useLocation();

  const handleSignOut = async () => {
    try {
      await signOut();
      setLocation('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in-up max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Settings</h1>
          <p className="text-gray-400">Manage your account settings and preferences</p>
        </div>

        {/* Profile Settings */}
        <Card className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Profile Settings</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="email" className="text-gray-300 text-sm">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={user?.email || ""}
                disabled
                className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>
            <div>
              <Label htmlFor="name" className="text-gray-300 text-sm">
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>
            <div>
              <Label htmlFor="company" className="text-gray-300 text-sm">
                Company
              </Label>
              <Input
                id="company"
                type="text"
                placeholder="Acme Inc."
                className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>
            <Button className="bg-primary hover:bg-primary/90 text-white">
              Save Changes
            </Button>
          </div>
        </Card>

        {/* Notification Settings */}
        <Card className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Notifications</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-medium">Email Notifications</p>
                <p className="text-sm text-gray-400">Receive email alerts for new reviews</p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 rounded border-white/10 bg-white/5 text-primary focus:ring-primary"
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-medium">Critical Issues</p>
                <p className="text-sm text-gray-400">Get notified for critical security issues</p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 rounded border-white/10 bg-white/5 text-primary focus:ring-primary"
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-medium">Weekly Reports</p>
                <p className="text-sm text-gray-400">Receive weekly code quality reports</p>
              </div>
              <input
                type="checkbox"
                className="w-5 h-5 rounded border-white/10 bg-white/5 text-primary focus:ring-primary"
              />
            </div>
          </div>
        </Card>

        {/* API Keys */}
        <Card className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-6">API Keys</h2>
          <p className="text-gray-400 mb-4">Manage your API keys for integration</p>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="flex-1 font-mono text-sm text-gray-400">
                sk_live_••••••••••••••••••••••••
              </div>
              <Button
                variant="outline"
                size="sm"
                className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
              >
                Revoke
              </Button>
            </div>
            <Button
              variant="outline"
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
            >
              Generate New Key
            </Button>
          </div>
        </Card>

        {/* Account Management */}
        <Card className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Account Management</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Sign Out</p>
                <p className="text-sm text-gray-400">Sign out of your ViCode account</p>
              </div>
              <Button
                onClick={handleSignOut}
                variant="outline"
                className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </Card>

        {/* Danger Zone */}
        <Card className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-red-500 mb-6">Danger Zone</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Delete Account</p>
                <p className="text-sm text-gray-400">Permanently delete your account and all data</p>
              </div>
              <Button variant="destructive" className="bg-red-500 hover:bg-red-600 text-white">
                Delete Account
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
