import { GitBranch } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const allEndpoints = [
  { method: "GET", path: "/users", server: "User Service Mock", serverId: "srv-001", status: 200 },
  { method: "POST", path: "/users", server: "User Service Mock", serverId: "srv-001", status: 201 },
  { method: "GET", path: "/users/:id", server: "User Service Mock", serverId: "srv-001", status: 200 },
  { method: "DELETE", path: "/users/:id", server: "User Service Mock", serverId: "srv-001", status: 204 },
  { method: "POST", path: "/charge", server: "Payment API Mock", serverId: "srv-002", status: 200 },
  { method: "GET", path: "/subscriptions", server: "Payment API Mock", serverId: "srv-002", status: 200 },
];

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  POST: "bg-sky-500/15 text-sky-400 border-sky-500/20",
  PUT: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  DELETE: "bg-rose-500/15 text-rose-400 border-rose-500/20",
  PATCH: "bg-orange-500/15 text-orange-400 border-orange-500/20",
};

export default function EndpointsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">All Endpoints</h1>
        <p className="text-slate-400 mt-1">View all endpoints across your mock servers</p>
      </div>

      <Card className="bg-slate-900 border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <p className="text-slate-400 text-sm">
            <span className="text-white font-semibold">{allEndpoints.length}</span> total endpoints
          </p>
        </div>
        <div className="divide-y divide-slate-800">
          {allEndpoints.map((ep, i) => (
            <Link
              key={i}
              href={`/dashboard/servers/${ep.serverId}`}
              className="flex items-center gap-4 px-5 py-4 hover:bg-slate-800/50 transition-colors"
            >
              <Badge className={`w-16 justify-center text-xs font-mono font-bold ${METHOD_COLORS[ep.method]}`}>
                {ep.method}
              </Badge>
              <code className="text-slate-200 font-mono text-sm flex-1">{ep.path}</code>
              <div className="flex items-center gap-3">
                <span className="text-slate-500 text-xs hidden sm:block">{ep.server}</span>
                <GitBranch className="h-3.5 w-3.5 text-slate-600" />
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
