"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Server, Activity, Clock, MoreHorizontal, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const mockServers = [
  {
    id: "srv-001",
    name: "User Service Mock",
    baseUrl: "https://mock.mockkit.io/srv-001",
    status: "active",
    endpoints: 12,
    requests: 4823,
    lastActive: "2 min ago",
  },
  {
    id: "srv-002",
    name: "Payment API Mock",
    baseUrl: "https://mock.mockkit.io/srv-002",
    status: "active",
    endpoints: 7,
    requests: 1240,
    lastActive: "15 min ago",
  },
  {
    id: "srv-003",
    name: "Auth Service Dev",
    baseUrl: "https://mock.mockkit.io/srv-003",
    status: "inactive",
    endpoints: 4,
    requests: 89,
    lastActive: "3 days ago",
  },
];

export default function ServersPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [servers, setServers] = useState(mockServers);

  const handleCreate = () => {
    if (!newName.trim()) return;
    setServers((prev) => [
      ...prev,
      {
        id: `srv-${Date.now()}`,
        name: newName,
        baseUrl: `https://mock.mockkit.io/srv-${Date.now()}`,
        status: "active",
        endpoints: 0,
        requests: 0,
        lastActive: "just now",
      },
    ]);
    setNewName("");
    setShowCreate(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Servers</h1>
          <p className="text-slate-400 mt-1">Manage your mock API servers</p>
        </div>
        <Button
          className="bg-indigo-600 hover:bg-indigo-500 text-white gap-2"
          onClick={() => setShowCreate(true)}
        >
          <Plus className="h-4 w-4" />
          Create Server
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Servers", value: servers.length, icon: Server },
          { label: "Active Servers", value: servers.filter((s) => s.status === "active").length, icon: Activity },
          { label: "Total Requests", value: servers.reduce((a, s) => a + s.requests, 0).toLocaleString(), icon: Clock },
        ].map((stat) => (
          <Card key={stat.label} className="bg-slate-900 border-slate-800 p-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                <stat.icon className="h-4 w-4 text-indigo-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-slate-400 text-xs">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Server List */}
      <div className="space-y-3">
        {servers.map((server) => (
          <Card key={server.id} className="bg-slate-900 border-slate-800 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="h-10 w-10 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                  <Server className="h-5 w-5 text-indigo-400" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-white font-semibold">{server.name}</p>
                    <Badge
                      className={`text-xs ${
                        server.status === "active"
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
                          : "bg-slate-700 text-slate-400 border-slate-600"
                      }`}
                    >
                      {server.status}
                    </Badge>
                  </div>
                  <p className="text-slate-500 text-xs font-mono truncate">{server.baseUrl}</p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-6 text-center mx-6">
                <div>
                  <p className="text-white font-semibold">{server.endpoints}</p>
                  <p className="text-slate-500 text-xs">Endpoints</p>
                </div>
                <div>
                  <p className="text-white font-semibold">{server.requests.toLocaleString()}</p>
                  <p className="text-slate-500 text-xs">Requests</p>
                </div>
                <div>
                  <p className="text-white font-semibold text-xs">{server.lastActive}</p>
                  <p className="text-slate-500 text-xs">Last Active</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button asChild variant="outline" size="sm" className="border-slate-700 text-slate-300 hover:bg-slate-800 gap-1.5">
                  <Link href={`/dashboard/servers/${server.id}`}>
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-200 hover:bg-slate-800">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-slate-900 border-slate-700">
                    <DropdownMenuItem className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 gap-2 cursor-pointer">
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-slate-900 border-slate-700 text-slate-100 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Create Mock Server</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-slate-300 text-sm">Server Name</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. User Service Mock"
                className="mt-1.5 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-200">
              Cancel
            </Button>
            <Button onClick={handleCreate} className="bg-indigo-600 hover:bg-indigo-500 text-white">
              Create Server
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
