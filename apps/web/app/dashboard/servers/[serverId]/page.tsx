"use client";

import { useState } from "react";
import { ArrowLeft, Plus, Trash2, Edit2, Copy, Server, Clock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

interface Header {
  key: string;
  value: string;
}

interface Endpoint {
  id: string;
  method: HttpMethod;
  path: string;
  statusCode: number;
  description: string;
  responseBody: string;
  headers: Header[];
  delay: number;
}

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  POST: "bg-sky-500/15 text-sky-400 border-sky-500/20",
  PUT: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  DELETE: "bg-rose-500/15 text-rose-400 border-rose-500/20",
  PATCH: "bg-orange-500/15 text-orange-400 border-orange-500/20",
};

const mockEndpoints: Endpoint[] = [
  {
    id: "ep-001",
    method: "GET",
    path: "/users",
    statusCode: 200,
    description: "List all users",
    responseBody: JSON.stringify({ users: [{ id: 1, name: "Alice" }, { id: 2, name: "Bob" }], total: 2 }, null, 2),
    headers: [{ key: "Content-Type", value: "application/json" }],
    delay: 0,
  },
  {
    id: "ep-002",
    method: "POST",
    path: "/users",
    statusCode: 201,
    description: "Create a new user",
    responseBody: JSON.stringify({ id: 3, name: "Charlie", createdAt: "2026-03-06T12:00:00Z" }, null, 2),
    headers: [{ key: "Content-Type", value: "application/json" }],
    delay: 150,
  },
  {
    id: "ep-003",
    method: "GET",
    path: "/users/:id",
    statusCode: 200,
    description: "Get user by ID",
    responseBody: JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com", role: "admin" }, null, 2),
    headers: [{ key: "Content-Type", value: "application/json" }],
    delay: 50,
  },
  {
    id: "ep-004",
    method: "DELETE",
    path: "/users/:id",
    statusCode: 204,
    description: "Delete user",
    responseBody: "",
    headers: [],
    delay: 0,
  },
];

const EMPTY_ENDPOINT: Omit<Endpoint, "id"> = {
  method: "GET",
  path: "",
  statusCode: 200,
  description: "",
  responseBody: "{\n  \n}",
  headers: [{ key: "Content-Type", value: "application/json" }],
  delay: 0,
};

function StatusBadge({ code }: { code: number }) {
  const color =
    code < 300 ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
    : code < 400 ? "bg-sky-500/15 text-sky-400 border-sky-500/20"
    : code < 500 ? "bg-amber-500/15 text-amber-400 border-amber-500/20"
    : "bg-rose-500/15 text-rose-400 border-rose-500/20";
  return <Badge className={`text-xs font-mono ${color}`}>{code}</Badge>;
}

export default function ServerDetailPage({ params }: { params: { serverId: string } }) {
  const [endpoints, setEndpoints] = useState<Endpoint[]>(mockEndpoints);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Endpoint, "id">>(EMPTY_ENDPOINT);
  const [copied, setCopied] = useState(false);

  const serverName = "User Service Mock";
  const baseUrl = `https://mock.mockkit.io/${params.serverId}`;

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_ENDPOINT);
    setShowModal(true);
  };

  const openEdit = (ep: Endpoint) => {
    setEditingId(ep.id);
    setForm({
      method: ep.method,
      path: ep.path,
      statusCode: ep.statusCode,
      description: ep.description,
      responseBody: ep.responseBody,
      headers: ep.headers,
      delay: ep.delay,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.path) return;
    if (editingId) {
      setEndpoints((prev) =>
        prev.map((ep) => (ep.id === editingId ? { ...form, id: editingId } : ep))
      );
    } else {
      setEndpoints((prev) => [...prev, { ...form, id: `ep-${Date.now()}` }]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    setEndpoints((prev) => prev.filter((ep) => ep.id !== id));
  };

  const addHeader = () => setForm((f) => ({ ...f, headers: [...f.headers, { key: "", value: "" }] }));
  const removeHeader = (i: number) =>
    setForm((f) => ({ ...f, headers: f.headers.filter((_, idx) => idx !== i) }));
  const updateHeader = (i: number, field: "key" | "value", val: string) =>
    setForm((f) => ({
      ...f,
      headers: f.headers.map((h, idx) => (idx === i ? { ...h, [field]: val } : h)),
    }));

  const copyUrl = () => {
    navigator.clipboard.writeText(baseUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Button asChild variant="ghost" size="icon" className="text-slate-400 hover:text-slate-200 hover:bg-slate-800">
          <Link href="/dashboard/servers">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-indigo-400" />
            <h1 className="text-xl font-bold text-white">{serverName}</h1>
            <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20 text-xs">Active</Badge>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-slate-500 text-xs font-mono">{baseUrl}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5 text-slate-500 hover:text-slate-300"
              onClick={copyUrl}
            >
              <Copy className="h-3 w-3" />
            </Button>
            {copied && <span className="text-emerald-400 text-xs">Copied!</span>}
          </div>
        </div>
        <Button
          onClick={openCreate}
          className="bg-indigo-600 hover:bg-indigo-500 text-white gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Endpoint
        </Button>
      </div>

      {/* Endpoint list */}
      <Card className="bg-slate-900 border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-slate-200 font-semibold text-sm">
            Endpoints <span className="text-slate-500 font-normal ml-1">{endpoints.length}</span>
          </h2>
        </div>

        {endpoints.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Server className="h-10 w-10 text-slate-700 mb-3" />
            <p className="text-slate-400 font-medium">No endpoints yet</p>
            <p className="text-slate-600 text-sm mt-1">Add your first endpoint to start mocking</p>
            <Button
              onClick={openCreate}
              className="bg-indigo-600 hover:bg-indigo-500 text-white gap-2 mt-4"
            >
              <Plus className="h-4 w-4" />
              Add Endpoint
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {endpoints.map((ep) => (
              <div
                key={ep.id}
                className="flex items-center gap-4 px-5 py-4 hover:bg-slate-800/50 transition-colors"
              >
                <Badge className={`w-16 justify-center text-xs font-mono font-bold ${METHOD_COLORS[ep.method]}`}>
                  {ep.method}
                </Badge>
                <code className="text-slate-200 font-mono text-sm flex-1">{ep.path}</code>
                <div className="hidden sm:flex items-center gap-4">
                  <StatusBadge code={ep.statusCode} />
                  {ep.delay > 0 && (
                    <div className="flex items-center gap-1 text-slate-500 text-xs">
                      <Clock className="h-3 w-3" />
                      {ep.delay}ms
                    </div>
                  )}
                  <span className="text-slate-500 text-sm truncate max-w-48">{ep.description}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-slate-500 hover:text-slate-200 hover:bg-slate-800"
                    onClick={() => openEdit(ep)}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
                    onClick={() => handleDelete(ep.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Endpoint Create/Edit Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="bg-slate-900 border-slate-700 text-slate-100 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingId ? "Edit Endpoint" : "Add Endpoint"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 py-2">
            {/* Method + Path */}
            <div className="flex gap-3">
              <div className="w-36">
                <Label className="text-slate-300 text-sm mb-1.5 block">Method</Label>
                <Select
                  value={form.method}
                  onValueChange={(v: HttpMethod) => setForm((f) => ({ ...f, method: v }))}
                >
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {(["GET", "POST", "PUT", "DELETE", "PATCH"] as HttpMethod[]).map((m) => (
                      <SelectItem key={m} value={m} className="text-white hover:bg-slate-700">
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <Label className="text-slate-300 text-sm mb-1.5 block">Path</Label>
                <Input
                  value={form.path}
                  onChange={(e) => setForm((f) => ({ ...f, path: e.target.value }))}
                  placeholder="/users/:id"
                  className="bg-slate-800 border-slate-700 text-white font-mono placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Status + Description */}
            <div className="flex gap-3">
              <div className="w-36">
                <Label className="text-slate-300 text-sm mb-1.5 block">Status Code</Label>
                <Input
                  type="number"
                  value={form.statusCode}
                  onChange={(e) => setForm((f) => ({ ...f, statusCode: parseInt(e.target.value) || 200 }))}
                  className="bg-slate-800 border-slate-700 text-white font-mono"
                />
              </div>
              <div className="flex-1">
                <Label className="text-slate-300 text-sm mb-1.5 block">Description</Label>
                <Input
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="What does this endpoint do?"
                  className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Response Body */}
            <div>
              <Label className="text-slate-300 text-sm mb-1.5 block">Response Body (JSON)</Label>
              <div className="relative rounded-lg overflow-hidden border border-slate-700">
                <div className="bg-slate-800/50 px-3 py-1.5 text-xs text-slate-500 border-b border-slate-700 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="ml-2 font-mono">response.json</span>
                </div>
                <Textarea
                  value={form.responseBody}
                  onChange={(e) => setForm((f) => ({ ...f, responseBody: e.target.value }))}
                  rows={8}
                  className="bg-slate-900 border-0 text-emerald-300 font-mono text-sm resize-y focus-visible:ring-0 focus-visible:ring-offset-0 rounded-none"
                  placeholder='{\n  "key": "value"\n}'
                />
              </div>
            </div>

            {/* Headers KV */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label className="text-slate-300 text-sm">Response Headers</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 h-7 gap-1.5"
                  onClick={addHeader}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Header
                </Button>
              </div>
              <div className="space-y-2">
                {form.headers.map((h, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <Input
                      value={h.key}
                      onChange={(e) => updateHeader(i, "key", e.target.value)}
                      placeholder="Header name"
                      className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-600 font-mono text-sm"
                    />
                    <Input
                      value={h.value}
                      onChange={(e) => updateHeader(i, "value", e.target.value)}
                      placeholder="Header value"
                      className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-600 font-mono text-sm"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 flex-shrink-0 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
                      onClick={() => removeHeader(i)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                {form.headers.length === 0 && (
                  <p className="text-slate-600 text-sm py-2">No headers added</p>
                )}
              </div>
            </div>

            {/* Delay */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <Label className="text-slate-300 text-sm">Response Delay</Label>
                <span className="text-indigo-400 text-sm font-mono font-semibold">
                  {form.delay}ms
                </span>
              </div>
              <Slider
                value={[form.delay]}
                onValueChange={([v]) => setForm((f) => ({ ...f, delay: v }))}
                min={0}
                max={5000}
                step={50}
                className="w-full"
              />
              <div className="flex justify-between text-slate-600 text-xs mt-1.5">
                <span>0ms</span>
                <span>2500ms</span>
                <span>5000ms</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setShowModal(false)}
              className="text-slate-400 hover:text-slate-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              {editingId ? "Save Changes" : "Add Endpoint"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
