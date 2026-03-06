"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Search, ChevronLeft, ChevronRight, RefreshCw, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

interface LogEntry {
  id: string;
  timestamp: string;
  method: HttpMethod;
  path: string;
  statusCode: number;
  duration: number;
  requestId: string;
  requestHeaders: Record<string, string>;
  requestBody: string;
  responseHeaders: Record<string, string>;
  responseBody: string;
  serverName: string;
}

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  POST: "bg-sky-500/15 text-sky-400 border-sky-500/20",
  PUT: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  DELETE: "bg-rose-500/15 text-rose-400 border-rose-500/20",
  PATCH: "bg-orange-500/15 text-orange-400 border-orange-500/20",
};

function statusColor(code: number) {
  if (code < 300) return "text-emerald-400";
  if (code < 400) return "text-sky-400";
  if (code < 500) return "text-amber-400";
  return "text-rose-400";
}

function generateLogs(): LogEntry[] {
  const methods: HttpMethod[] = ["GET", "POST", "GET", "DELETE", "PUT", "GET", "PATCH", "POST", "GET", "DELETE"];
  const paths = ["/users", "/users/1", "/products", "/users/5", "/orders", "/users", "/orders/42", "/auth/login", "/health", "/users/9"];
  const statuses = [200, 201, 200, 204, 200, 404, 200, 401, 200, 403];
  const durations = [23, 145, 12, 8, 201, 15, 89, 320, 5, 11];
  const servers = ["User Service Mock", "User Service Mock", "Payment API Mock", "User Service Mock", "Payment API Mock", "User Service Mock", "Payment API Mock", "Auth Service Dev", "User Service Mock", "User Service Mock"];

  return Array.from({ length: 10 }, (_, i) => {
    const d = new Date(Date.now() - i * 1000 * 60 * (i + 1));
    return {
      id: `log-${i + 1}`,
      timestamp: d.toISOString(),
      method: methods[i],
      path: paths[i],
      statusCode: statuses[i],
      duration: durations[i],
      requestId: `req_${Math.random().toString(36).slice(2, 10)}`,
      serverName: servers[i],
      requestHeaders: {
        "content-type": "application/json",
        authorization: "Bearer sk_test_...",
        "user-agent": "axios/1.3.4",
      },
      requestBody: i % 2 === 0 ? "" : JSON.stringify({ name: "Alice", email: "alice@example.com" }, null, 2),
      responseHeaders: {
        "content-type": "application/json",
        "x-request-id": `req_${Math.random().toString(36).slice(2, 10)}`,
      },
      responseBody: JSON.stringify(
        statuses[i] === 204 ? null : statuses[i] >= 400
          ? { error: "Not found", code: statuses[i] }
          : { id: i + 1, name: "Alice", email: "alice@example.com" },
        null,
        2
      ),
    };
  });
}

const PAGE_SIZE = 5;

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour12: false });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>(generateLogs);
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selected, setSelected] = useState<LogEntry | null>(null);
  const [page, setPage] = useState(1);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const refresh = useCallback(() => {
    // Simulate adding a new log entry
    const newLog: LogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      method: "GET",
      path: "/users",
      statusCode: 200,
      duration: Math.floor(Math.random() * 100) + 5,
      requestId: `req_${Math.random().toString(36).slice(2, 10)}`,
      serverName: "User Service Mock",
      requestHeaders: { "content-type": "application/json" },
      requestBody: "",
      responseHeaders: { "content-type": "application/json" },
      responseBody: JSON.stringify({ users: [], total: 0 }, null, 2),
    };
    setLogs((prev) => [newLog, ...prev.slice(0, 49)]);
    setLastRefresh(new Date());
  }, []);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(refresh, 5000);
    return () => clearInterval(interval);
  }, [refresh]);

  const filtered = logs.filter((l) => {
    if (search && !l.path.toLowerCase().includes(search.toLowerCase()) && !l.requestId.includes(search)) return false;
    if (methodFilter !== "ALL" && l.method !== methodFilter) return false;
    if (statusFilter === "2xx" && (l.statusCode < 200 || l.statusCode >= 300)) return false;
    if (statusFilter === "4xx" && (l.statusCode < 400 || l.statusCode >= 500)) return false;
    if (statusFilter === "5xx" && l.statusCode < 500) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const clearLogs = () => {
    setLogs([]);
    setSelected(null);
    setPage(1);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Request Logs</h1>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-400 text-xs">Live • auto-refresh 5s</span>
            </div>
            <span className="text-slate-600 text-xs">
              Last: {formatTime(lastRefresh.toISOString())}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={refresh}
            className="text-slate-400 hover:text-slate-200 hover:bg-slate-800 gap-1.5"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={clearLogs}
            className="border-rose-800 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 gap-1.5"
          >
            <X className="h-3.5 w-3.5" />
            Clear Logs
          </Button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search path or request ID..."
            className="pl-9 bg-slate-900 border-slate-700 text-white placeholder:text-slate-600"
          />
        </div>
        <Select value={methodFilter} onValueChange={(v) => { setMethodFilter(v); setPage(1); }}>
          <SelectTrigger className="w-36 bg-slate-900 border-slate-700 text-slate-300">
            <Filter className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
            <SelectValue placeholder="Method" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-700">
            {["ALL", "GET", "POST", "PUT", "DELETE", "PATCH"].map((m) => (
              <SelectItem key={m} value={m} className="text-white hover:bg-slate-800">{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-36 bg-slate-900 border-slate-700 text-slate-300">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-slate-700">
            {["ALL", "2xx", "4xx", "5xx"].map((s) => (
              <SelectItem key={s} value={s} className="text-white hover:bg-slate-800">{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="bg-slate-900 border-slate-800 overflow-hidden mb-4">
        {paginated.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Search className="h-10 w-10 text-slate-700 mb-3" />
            <p className="text-slate-400 font-medium">No logs found</p>
            <p className="text-slate-600 text-sm mt-1">Try adjusting your filters or make some API requests</p>
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="grid grid-cols-[100px_80px_1fr_80px_90px_120px] gap-3 px-5 py-3 border-b border-slate-800 text-slate-500 text-xs font-medium uppercase tracking-wider">
              <span>Time</span>
              <span>Method</span>
              <span>Path</span>
              <span>Status</span>
              <span>Duration</span>
              <span className="hidden md:block">Request ID</span>
            </div>
            {paginated.map((log) => (
              <div
                key={log.id}
                onClick={() => setSelected(log)}
                className={`grid grid-cols-[100px_80px_1fr_80px_90px_120px] gap-3 px-5 py-3.5 border-b border-slate-800/50 cursor-pointer hover:bg-slate-800/50 transition-colors text-sm ${
                  selected?.id === log.id ? "bg-slate-800" : ""
                }`}
              >
                <div>
                  <p className="text-slate-300 font-mono text-xs">{formatTime(log.timestamp)}</p>
                  <p className="text-slate-600 font-mono text-xs">{formatDate(log.timestamp)}</p>
                </div>
                <Badge className={`w-16 justify-center text-xs font-mono font-bold h-5 ${METHOD_COLORS[log.method]}`}>
                  {log.method}
                </Badge>
                <span className="text-slate-200 font-mono truncate self-center">{log.path}</span>
                <span className={`font-mono font-semibold self-center ${statusColor(log.statusCode)}`}>
                  {log.statusCode}
                </span>
                <span className="text-slate-400 font-mono text-xs self-center">{log.duration}ms</span>
                <span className="hidden md:block text-slate-600 font-mono text-xs truncate self-center">{log.requestId}</span>
              </div>
            ))}
          </>
        )}
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-500">
          Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} logs
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </Button>
          <span className="text-slate-400 text-xs px-2">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Detail Panel */}
      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-lg bg-slate-900 border-slate-800 overflow-y-auto"
        >
          {selected && (
            <>
              <SheetHeader className="mb-4">
                <SheetTitle className="text-white text-left">Request Detail</SheetTitle>
              </SheetHeader>

              {/* Summary */}
              <div className="bg-slate-800/60 rounded-lg p-4 mb-5 space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs font-mono ${METHOD_COLORS[selected.method]}`}>{selected.method}</Badge>
                  <code className="text-slate-200 text-sm">{selected.path}</code>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-400">
                  <span className={`font-semibold ${statusColor(selected.statusCode)}`}>
                    {selected.statusCode}
                  </span>
                  <span>{selected.duration}ms</span>
                  <span>{new Date(selected.timestamp).toLocaleString()}</span>
                </div>
                <div className="text-xs text-slate-500 font-mono">{selected.requestId}</div>

                {/* Timeline bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span>Processing time</span>
                    <span>{selected.duration}ms</span>
                  </div>
                  <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (selected.duration / 500) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Request */}
              <div className="mb-5">
                <h3 className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Request Headers</h3>
                <div className="bg-slate-800 rounded-lg p-3 space-y-1">
                  {Object.entries(selected.requestHeaders).map(([k, v]) => (
                    <div key={k} className="flex gap-2 text-xs">
                      <span className="text-slate-500 font-mono w-36 flex-shrink-0">{k}</span>
                      <span className="text-slate-300 font-mono break-all">{v}</span>
                    </div>
                  ))}
                </div>

                {selected.requestBody && (
                  <div className="mt-3">
                    <h3 className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Request Body</h3>
                    <pre className="bg-slate-800 rounded-lg p-3 text-xs text-sky-300 font-mono overflow-x-auto whitespace-pre-wrap">
                      {selected.requestBody}
                    </pre>
                  </div>
                )}
              </div>

              <Separator className="bg-slate-800 mb-5" />

              {/* Response */}
              <div>
                <h3 className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Response Headers</h3>
                <div className="bg-slate-800 rounded-lg p-3 space-y-1 mb-3">
                  {Object.entries(selected.responseHeaders).map(([k, v]) => (
                    <div key={k} className="flex gap-2 text-xs">
                      <span className="text-slate-500 font-mono w-36 flex-shrink-0">{k}</span>
                      <span className="text-slate-300 font-mono break-all">{v}</span>
                    </div>
                  ))}
                </div>

                {selected.responseBody && selected.responseBody !== "null" && (
                  <div>
                    <h3 className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Response Body</h3>
                    <pre className="bg-slate-800 rounded-lg p-3 text-xs text-emerald-300 font-mono overflow-x-auto whitespace-pre-wrap">
                      {selected.responseBody}
                    </pre>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
