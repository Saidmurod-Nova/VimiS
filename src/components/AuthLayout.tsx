import Link from "next/link";
import React, { type ReactNode } from "react";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import VimiLogo from "@/components/vimi/VimiLogo";
import { useTheme } from "@/lib/ThemeContext";

type AuthLayoutProps = {
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  backHref?: string;
  children: ReactNode;
};

export default function AuthLayout({
  title,
  subtitle,
  footer,
  backHref,
  children,
}: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <main className="auth-shell relative flex min-h-screen items-center justify-center bg-background px-4 py-8 text-foreground sm:px-6">
      {backHref && <div className="absolute left-4 top-4 z-10 sm:left-6 sm:top-6"><Link href={backHref} className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground shadow-sm transition hover:bg-secondary"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Orqaga</Link></div>}
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Yorug‘ mavzuga o‘tish" : "Qorong‘i mavzuga o‘tish"}
          title={theme === "dark" ? "Yorug‘ mavzu" : "Qorong‘i mavzu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>

      <section className="w-full max-w-[472px] animate-fade-in">
        <div className="mb-7 flex justify-center">
          <Link href="/" aria-label="VimiS bosh sahifasi">
            <VimiLogo showTagline />
          </Link>
        </div>

        <div className="surface-card w-full rounded-2xl p-5 shadow-sm sm:p-8">
          <header className="mb-7">
            <h1 className="text-3xl font-display font-semibold tracking-normal text-foreground sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-6 text-muted-foreground">{subtitle}</p>}
          </header>
          {children}
        </div>

        {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
      </section>
    </main>
  );
}
