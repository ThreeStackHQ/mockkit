import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-1">Manage your account and preferences</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <Card className="bg-slate-900 border-slate-800 p-6">
          <h2 className="text-white font-semibold mb-4">Profile</h2>
          <div className="space-y-4">
            <div>
              <Label className="text-slate-300 text-sm">Name</Label>
              <Input
                defaultValue="John Doe"
                className="mt-1.5 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label className="text-slate-300 text-sm">Email</Label>
              <Input
                defaultValue="user@example.com"
                className="mt-1.5 bg-slate-800 border-slate-700 text-white"
              />
            </div>
          </div>
          <Button className="mt-5 bg-indigo-600 hover:bg-indigo-500 text-white">Save Changes</Button>
        </Card>

        <Card className="bg-slate-900 border-slate-800 p-6">
          <h2 className="text-white font-semibold mb-1">API Keys</h2>
          <p className="text-slate-500 text-sm mb-4">Use these keys to authenticate your requests</p>
          <div className="bg-slate-800 rounded-lg p-3 flex items-center justify-between gap-3">
            <code className="text-slate-300 font-mono text-sm truncate">mk_live_••••••••••••••••••••••••••••</code>
            <Button variant="outline" size="sm" className="flex-shrink-0 border-slate-700 text-slate-300 hover:bg-slate-800">
              Reveal
            </Button>
          </div>
        </Card>

        <Separator className="bg-slate-800" />

        <Card className="bg-slate-900 border-slate-800 p-6 border-rose-800/30">
          <h2 className="text-rose-400 font-semibold mb-1">Danger Zone</h2>
          <p className="text-slate-500 text-sm mb-4">These actions are irreversible</p>
          <Button variant="outline" size="sm" className="border-rose-700 text-rose-400 hover:bg-rose-500/10">
            Delete Account
          </Button>
        </Card>
      </div>
    </div>
  );
}
