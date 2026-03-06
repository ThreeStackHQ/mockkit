import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-950">
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-bold text-slate-50">
          Mock<span className="text-indigo-500">Kit</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-md">
          Professional mock interview platform. Practice, improve, succeed.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-medium transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/signup"
            className="px-6 py-3 border border-slate-700 hover:border-slate-500 text-slate-300 rounded-lg font-medium transition-colors"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </main>
  );
}
