import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, CreditCard, Zap } from "lucide-react";

const PRO_FEATURES = [
  "Unlimited mock servers",
  "Unlimited endpoints per server",
  "30-day request logs",
  "Custom response delays",
  "Team sharing (5 members)",
  "Priority email support",
  "Custom base URL",
  "Webhook forwarding",
];

export default function BillingPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="text-slate-400 mt-1">Manage your subscription and usage</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        {/* Current Plan */}
        <Card className="bg-slate-900 border-slate-800 p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-slate-400 text-sm mb-1">Current Plan</p>
              <div className="flex items-center gap-2">
                <h2 className="text-white text-xl font-bold">Pro</h2>
                <Badge className="bg-indigo-500/15 text-indigo-400 border-indigo-500/20">Active</Badge>
              </div>
              <p className="text-slate-400 text-sm mt-0.5">$9 / month</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
              <Zap className="h-5 w-5 text-indigo-400" />
            </div>
          </div>

          <div className="space-y-2 mb-5">
            <p className="text-slate-500 text-xs uppercase font-semibold tracking-wider">Includes</p>
            {PRO_FEATURES.slice(0, 4).map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400 flex-shrink-0" />
                {f}
              </div>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-4">
            <p className="text-slate-500 text-xs mb-3">
              Next billing date: <span className="text-slate-300">April 6, 2026</span>
            </p>
            <Button variant="outline" size="sm" className="border-slate-700 text-slate-300 hover:bg-slate-800 gap-2">
              <CreditCard className="h-3.5 w-3.5" />
              Update Payment Method
            </Button>
          </div>
        </Card>

        {/* Usage */}
        <Card className="bg-slate-900 border-slate-800 p-6">
          <h2 className="text-white font-semibold mb-4">Usage This Month</h2>
          <div className="space-y-4">
            {[
              { label: "Mock Servers", used: 3, limit: "Unlimited" },
              { label: "Total Endpoints", used: 23, limit: "Unlimited" },
              { label: "Requests Today", used: 6152, limit: "Unlimited" },
              { label: "Log Retention", used: 30, limit: "30 days" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-slate-300">{item.label}</span>
                  <span className="text-slate-500">{typeof item.used === "number" ? item.used.toLocaleString() : item.used} / {item.limit}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: item.limit === "Unlimited" ? "30%" : "100%" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Cancel */}
        <Card className="bg-slate-900 border-slate-800 p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-slate-300 font-medium">Cancel Subscription</h3>
              <p className="text-slate-500 text-sm mt-0.5">
                You can cancel anytime. Your plan remains active until the end of the billing period.
              </p>
            </div>
            <Button variant="outline" className="border-rose-800 text-rose-400 hover:bg-rose-500/10 flex-shrink-0">
              Cancel Plan
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
