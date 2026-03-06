import type { Metadata } from "next";
import Link from "next/link";
import {
  Zap,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Server,
  FileText,
  Clock,
  Users,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "MockKit — Instant Mock APIs for Indie Devs",
  description:
    "Create instant mock API servers in seconds. Build faster without waiting for the backend. MockKit is the affordable alternative to Mockoon Cloud at just $9/mo.",
  openGraph: {
    title: "MockKit — Instant Mock APIs",
    description: "Build faster without waiting for the backend. $9/mo vs Mockoon Cloud $19.",
    url: "https://mockkit.threestack.io",
    siteName: "MockKit",
    type: "website",
    images: [
      {
        url: "https://mockkit.threestack.io/og.png",
        width: 1200,
        height: 630,
        alt: "MockKit — Instant Mock APIs",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MockKit — Instant Mock APIs",
    description: "Build faster without waiting for the backend. $9/mo vs Mockoon Cloud $19.",
  },
  metadataBase: new URL("https://mockkit.threestack.io"),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "MockKit",
  description: "Instant mock API servers for indie developers",
  applicationCategory: "DeveloperApplication",
  offers: {
    "@type": "Offer",
    price: "9",
    priceCurrency: "USD",
    priceSpecification: { "@type": "UnitPriceSpecification", billingDuration: "P1M" },
  },
  url: "https://mockkit.threestack.io",
};

const FEATURES = [
  {
    icon: Zap,
    title: "Instant Setup",
    desc: "Create a fully working mock server in under 30 seconds. No CLI, no config files.",
  },
  {
    icon: FileText,
    title: "Custom Responses",
    desc: "Return any JSON body, status code, and headers you need. Full control.",
  },
  {
    icon: Activity,
    title: "Request Logging",
    desc: "Every request is logged with full detail — headers, body, response, timing.",
  },
  {
    icon: Server,
    title: "Multiple Servers",
    desc: "Run unlimited isolated mock servers for different projects and teams.",
  },
  {
    icon: Users,
    title: "Team Sharing",
    desc: "Invite teammates to collaborate on mock servers. Shared workspaces.",
  },
  {
    icon: Clock,
    title: "Custom Delays",
    desc: "Simulate real-world latency with configurable delays from 0 to 5000ms.",
  },
];

const COMPARISON = [
  {
    feature: "Custom Response Bodies",
    mockkit: true,
    mockoon: true,
    beeceptor: true,
  },
  { feature: "Request Logging", mockkit: true, mockoon: true, beeceptor: false },
  { feature: "Multiple Servers", mockkit: true, mockoon: true, beeceptor: false },
  { feature: "Team Sharing", mockkit: true, mockoon: true, beeceptor: false },
  { feature: "Custom Delays", mockkit: true, mockoon: false, beeceptor: true },
  { feature: "Webhook Forwarding", mockkit: true, mockoon: false, beeceptor: false },
  { feature: "Price / month", mockkit: "$9", mockoon: "$19", beeceptor: "$15" },
];

const FAQS = [
  {
    q: "What is MockKit?",
    a: "MockKit is a hosted mock API server platform. Create mock REST APIs in seconds without writing any backend code — perfect for frontend developers and teams waiting on backend services.",
  },
  {
    q: "How is MockKit different from Postman or Insomnia mocks?",
    a: "MockKit is purpose-built for hosting persistent mock servers accessible from anywhere. Unlike Postman mocks, it's cheap, fast, and designed specifically for indie developers.",
  },
  {
    q: "Can I use MockKit in production?",
    a: "MockKit is designed for development and testing environments. It's not recommended for production use as a primary data source, but works great as a fallback or feature flag service.",
  },
  {
    q: "What frameworks work with MockKit?",
    a: "Any HTTP client works — fetch, axios, curl, React, Vue, Angular, mobile apps, and more. Your mock URL is a real HTTPS endpoint anyone can hit.",
  },
  {
    q: "How do I share mocks with my team?",
    a: "On the Pro plan, invite up to 5 teammates. They get access to all your servers and endpoints. You can also share the base URL with anyone — no account required to hit the endpoints.",
  },
];

function Check({ val }: { val: boolean | string }) {
  if (typeof val === "string") {
    return <span className="text-slate-200 font-semibold text-sm">{val}</span>;
  }
  return val ? (
    <CheckCircle2 className="h-5 w-5 text-emerald-400 mx-auto" />
  ) : (
    <XCircle className="h-5 w-5 text-slate-700 mx-auto" />
  );
}

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen bg-slate-950 text-slate-100">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <span className="text-white font-bold text-lg">MockKit</span>
            </Link>
            <nav className="hidden sm:flex items-center gap-6 text-sm text-slate-400">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
              <a href="#" className="hover:text-white transition-colors">Docs</a>
            </nav>
            <div className="flex items-center gap-3">
              <Button asChild variant="ghost" size="sm" className="text-slate-400 hover:text-white hidden sm:flex">
                <Link href="/login">Log In</Link>
              </Button>
              <Button asChild size="sm" className="bg-indigo-600 hover:bg-indigo-500 text-white">
                <Link href="/signup">Get Started Free</Link>
              </Button>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-3xl" />
          </div>
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20 text-center">
            <Badge className="bg-indigo-500/15 text-indigo-400 border-indigo-500/20 mb-6 text-xs">
              🎉 Now with team sharing — still just $9/mo
            </Badge>
            <h1 className="text-4xl sm:text-6xl font-extrabold text-white mb-6 leading-tight tracking-tight">
              Instant Mock APIs
              <br />
              <span className="text-indigo-400">for indie devs</span>
            </h1>
            <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10">
              Build faster without waiting for the backend. Create mock API servers in seconds,
              get real HTTPS endpoints, and ship your frontend today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
              <Button asChild size="lg" className="bg-indigo-600 hover:bg-indigo-500 text-white text-base px-8">
                <Link href="/signup">Get Started Free</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800 text-base">
                <Link href="/dashboard/servers">View Demo →</Link>
              </Button>
            </div>

            {/* Code snippet */}
            <div className="max-w-lg mx-auto bg-slate-900 rounded-xl border border-slate-800 overflow-hidden text-left shadow-2xl">
              <div className="flex items-center gap-1.5 px-4 py-3 bg-slate-800/50 border-b border-slate-800">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-500 text-xs ml-2 font-mono">GET /users/1</span>
              </div>
              <pre className="p-4 text-sm font-mono overflow-x-auto">
                <code>
                  <span className="text-slate-500">{"// Response 200 OK (23ms)\n"}</span>
                  <span className="text-emerald-300">{"{\n"}</span>
                  <span className="text-sky-300">{"  \"id\""}</span>
                  <span className="text-slate-400">{": "}</span>
                  <span className="text-amber-300">{"1"}</span>
                  <span className="text-slate-400">{",\n"}</span>
                  <span className="text-sky-300">{"  \"name\""}</span>
                  <span className="text-slate-400">{": "}</span>
                  <span className="text-orange-300">{"\"Alice\""}</span>
                  <span className="text-slate-400">{",\n"}</span>
                  <span className="text-sky-300">{"  \"role\""}</span>
                  <span className="text-slate-400">{": "}</span>
                  <span className="text-orange-300">{"\"admin\""}</span>
                  <span className="text-emerald-300">{"\n}"}</span>
                </code>
              </pre>
            </div>
          </div>
        </section>

        {/* Stats bar */}
        <section className="border-y border-slate-800 bg-slate-900/50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { value: "2,400+", label: "Developers" },
              { value: "50ms", label: "Avg Response" },
              { value: "99.9%", label: "Uptime" },
              { value: "$9/mo", label: "vs $19 Mockoon" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-2xl sm:text-3xl font-bold text-white">{s.value}</p>
                <p className="text-slate-500 text-sm mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="text-3xl font-bold text-white text-center mb-3">How It Works</h2>
          <p className="text-slate-400 text-center mb-12">Three steps to your first mock API</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Create a Server", desc: "Give it a name. Get a unique HTTPS base URL instantly. No setup required." },
              { step: "2", title: "Add Endpoints", desc: "Define your routes, methods, response bodies, status codes, and delays." },
              { step: "3", title: "Start Mocking", desc: "Hit your endpoints from any app. Watch live logs stream in real time." },
            ].map((s) => (
              <div key={s.step} className="relative bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-lg mb-4">
                  {s.step}
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{s.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-slate-900/50 border-y border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
            <h2 className="text-3xl font-bold text-white text-center mb-3">Everything You Need</h2>
            <p className="text-slate-400 text-center mb-12">Built for speed. Designed for indie devs.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-indigo-500/30 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-3">
                    <f.icon className="h-4 w-4 text-indigo-400" />
                  </div>
                  <h3 className="text-white font-semibold mb-1.5">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Competitor Table */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="text-3xl font-bold text-white text-center mb-3">How We Compare</h2>
          <p className="text-slate-400 text-center mb-12">MockKit gives you more, for less.</p>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left px-6 py-4 text-slate-400 font-medium">Feature</th>
                  <th className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center">
                      <span className="text-white font-bold">MockKit</span>
                      <Badge className="bg-indigo-500/15 text-indigo-400 border-indigo-500/20 text-xs mt-1">$9/mo</Badge>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-slate-500 font-medium">
                    Mockoon Cloud
                    <br />
                    <span className="text-xs font-normal text-slate-600">$19/mo</span>
                  </th>
                  <th className="px-6 py-4 text-center text-slate-500 font-medium">
                    Beeceptor
                    <br />
                    <span className="text-xs font-normal text-slate-600">$15/mo</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={`border-b border-slate-800/50 ${i % 2 === 0 ? "bg-slate-900/30" : ""}`}
                  >
                    <td className="px-6 py-4 text-slate-300">{row.feature}</td>
                    <td className="px-6 py-4 text-center bg-indigo-500/5">
                      <Check val={row.mockkit} />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Check val={row.mockoon} />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Check val={row.beeceptor} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="bg-slate-900/50 border-y border-slate-800">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
            <h2 className="text-3xl font-bold text-white text-center mb-3">Simple Pricing</h2>
            <p className="text-slate-400 text-center mb-12">No hidden fees. Cancel anytime.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Free */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-7">
                <h3 className="text-white font-bold text-xl mb-1">Free</h3>
                <p className="text-slate-400 text-sm mb-4">Perfect for quick experiments</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white">$0</span>
                  <span className="text-slate-500 text-sm ml-1">/month</span>
                </div>
                <ul className="space-y-2.5 mb-7">
                  {[
                    "1 mock server",
                    "10 endpoints",
                    "7-day logs",
                    "Community support",
                    "Public endpoints",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-slate-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" className="w-full border-slate-700 text-slate-300 hover:bg-slate-800">
                  <Link href="/signup">Get Started Free</Link>
                </Button>
              </div>

              {/* Pro */}
              <div className="bg-indigo-600/10 border-2 border-indigo-500 rounded-xl p-7 relative">
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white border-0 text-xs">
                  Most Popular
                </Badge>
                <h3 className="text-white font-bold text-xl mb-1">Pro</h3>
                <p className="text-slate-400 text-sm mb-4">For indie devs who ship</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white">$9</span>
                  <span className="text-slate-400 text-sm ml-1">/month</span>
                </div>
                <ul className="space-y-2.5 mb-7">
                  {[
                    "Unlimited mock servers",
                    "Unlimited endpoints",
                    "30-day request logs",
                    "Custom response delays",
                    "Team sharing (5 members)",
                    "Priority email support",
                    "Custom base URL",
                    "Webhook forwarding",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-200">
                      <CheckCircle2 className="h-4 w-4 text-indigo-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild className="w-full bg-indigo-600 hover:bg-indigo-500 text-white">
                  <Link href="/signup">Start Pro Trial</Link>
                </Button>
                <p className="text-slate-500 text-xs text-center mt-3">14-day free trial, no credit card required</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.q} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-white font-semibold text-sm">{faq.q}</h3>
                  <ChevronDown className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" />
                </div>
                <p className="text-slate-400 text-sm mt-3 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-gradient-to-br from-indigo-600/20 via-slate-900 to-slate-950 border-t border-indigo-500/20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Ready to mock your APIs?
            </h2>
            <p className="text-slate-400 text-lg mb-8">
              Join 2,400+ developers shipping faster with MockKit.
            </p>
            <Button asChild size="lg" className="bg-indigo-600 hover:bg-indigo-500 text-white text-base px-10">
              <Link href="/signup">Start for Free</Link>
            </Button>
            <p className="text-slate-600 text-sm mt-4">No credit card required · Cancel anytime</p>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-800 bg-slate-950">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-indigo-600 flex items-center justify-center">
                <Zap className="h-3 w-3 text-white" />
              </div>
              <span className="text-slate-400 text-sm">© 2026 MockKit. All rights reserved.</span>
            </div>
            <div className="flex items-center gap-6 text-slate-500 text-sm">
              <a href="#" className="hover:text-slate-300 transition-colors">Privacy</a>
              <a href="#" className="hover:text-slate-300 transition-colors">Terms</a>
              <a href="#" className="hover:text-slate-300 transition-colors">Docs</a>
              <a href="#" className="hover:text-slate-300 transition-colors">Status</a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
