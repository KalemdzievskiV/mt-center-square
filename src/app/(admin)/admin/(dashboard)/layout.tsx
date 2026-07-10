import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { logout } from "../actions";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Middleware already redirects, but a layout is a server component and this
  // is the boundary that actually protects the data below it.
  const session = await getSession();
  if (!session) redirect("/admin/login");

  return (
    <div className="min-h-dvh">
      <header className="border-b border-ink-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4">
          <Link href="/admin" className="font-display text-lg font-semibold">
            MT Center Square
          </Link>

          <AdminNav />

          <div className="ml-auto flex items-center gap-4 text-sm">
            <Link
              href="/"
              target="_blank"
              className="text-ink-500 transition-colors hover:text-ink-900"
            >
              View site ↗
            </Link>
            <span className="hidden text-ink-400 sm:inline">
              {session.email}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-lg border border-ink-200 px-3 py-1.5 text-ink-700 transition-colors hover:bg-ink-50"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
    </div>
  );
}
