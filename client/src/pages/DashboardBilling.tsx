import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, CreditCard, Download } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useSubscription } from "@/hooks/useSubscription";
import { format } from "date-fns";

export default function DashboardBilling() {
  const { subscription, invoices, loading } = useSubscription();

  const plans = [
    {
      name: "Free",
      price: 0,
      features: ["5 users", "100 PRs/month", "Basic AI analysis", "Email support"],
    },
    {
      name: "Pro",
      price: 79,
      features: [
        "20 users",
        "Unlimited PRs",
        "Advanced AI analysis",
        "Priority support",
        "Custom rules",
        "Team analytics",
      ],
    },
    {
      name: "Enterprise",
      price: 149,
      features: [
        "Unlimited users",
        "Unlimited PRs",
        "Enterprise AI",
        "24/7 dedicated support",
        "Custom training",
        "SLA guarantee",
      ],
    },
  ];

  const currentPlanName = subscription?.plan_name || "Free";
  const currentPlanStatus = subscription?.status || "active";

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in-up">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Billing & Plans</h1>
          <p className="text-gray-400">Manage your subscription and billing information</p>
        </div>

        {/* Current Plan */}
        <Card className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Current Plan: {loading ? "..." : currentPlanName}
              </h2>
              <p className="text-gray-400">
                {loading 
                  ? "Loading subscription details..." 
                  : currentPlanStatus === "active" 
                  ? `You're currently on the ${currentPlanName.toLowerCase()} plan`
                  : `Your subscription is ${currentPlanStatus}`
                }
              </p>
            </div>
            {currentPlanName !== "Enterprise" && (
              <Button className="bg-primary hover:bg-primary/90 text-white">
                Upgrade Plan
              </Button>
            )}
          </div>
        </Card>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, index) => {
            const isCurrent = plan.name === currentPlanName;
            return (
              <Card
                key={index}
                className={`stagger-item animate-in bg-white/5 border rounded-2xl p-6 ${
                  isCurrent
                    ? "border-primary/50 bg-primary/5"
                    : "border-white/10"
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {isCurrent && (
                  <div className="mb-4">
                    <span className="inline-block px-3 py-1 bg-primary/20 text-primary text-xs font-semibold rounded-full">
                      Current Plan
                    </span>
                  </div>
                )}
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-4xl font-bold text-white">${plan.price}</span>
                  <span className="text-gray-400">/month</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-gray-300">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full ${
                    isCurrent
                      ? "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                      : "bg-primary hover:bg-primary/90 text-white"
                  }`}
                  disabled={isCurrent}
                >
                  {isCurrent ? "Current Plan" : "Upgrade"}
                </Button>
              </Card>
            );
          })}
        </div>

        {/* Payment Method */}
        <Card className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Payment Method</h2>
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-white font-medium">•••• •••• •••• 4242</p>
                <p className="text-sm text-gray-400">Expires 12/25</p>
              </div>
            </div>
            <Button
              variant="outline"
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
            >
              Update
            </Button>
          </div>
        </Card>

        {/* Invoice History */}
        <Card className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Invoice History</h2>
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-8 text-gray-400">Loading invoices...</div>
            ) : invoices.length === 0 ? (
              <div className="text-center py-8 text-gray-400">No invoices yet</div>
            ) : (
              invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-white font-medium">{invoice.invoice_number}</p>
                      <p className="text-sm text-gray-400">
                        {format(new Date(invoice.invoice_date), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-white font-semibold">
                      ${invoice.amount.toFixed(2)}
                    </span>
                    <span 
                      className={`px-3 py-1 text-xs font-medium rounded-full ${
                        invoice.status === "paid"
                          ? "bg-green-500/20 text-green-500"
                          : invoice.status === "pending"
                          ? "bg-yellow-500/20 text-yellow-500"
                          : "bg-red-500/20 text-red-500"
                      }`}
                    >
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
