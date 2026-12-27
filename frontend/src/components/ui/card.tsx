import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("border border-border bg-surface p-4", className)} {...props} />;
}

/** A stamped label: outlined by default, solid for emphasis. */
export function Badge({ className, tone = "neutral", ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "primary" | "success" }) {
  const tones = {
    neutral: "border-foreground/40 text-foreground",
    primary: "border-primary-solid bg-primary-solid text-primary-foreground",
    success: "border-success text-success",
  };
  return (
    <span
      className={cn("inline-flex items-center border px-1.5 py-0.5 font-mono text-[0.68rem] font-medium uppercase tracking-wider", tones[tone], className)}
      {...props}
    />
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-border pb-4">
      <div>
        <h1 className="text-5xl sm:text-6xl">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 border-2 border-dashed border-foreground/40 px-6 py-12 text-center">
      <p className="font-display text-2xl font-bold uppercase">{title}</p>
      {description && <p className="max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
