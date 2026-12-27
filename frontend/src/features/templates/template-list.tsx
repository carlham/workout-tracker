"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { cn } from "@/lib/utils";
import type { Page, Template } from "@/lib/api/types";
import type { UseQueryResult } from "@tanstack/react-query";
import { useMyTemplates, usePublicTemplates } from "./queries";

type Tab = "mine" | "public";

export function TemplateList() {
  const [tab, setTab] = useState<Tab>("mine");
  const [pages, setPages] = useState<Record<Tab, number>>({ mine: 0, public: 0 });
  const mine = useMyTemplates(pages.mine);
  const community = usePublicTemplates(pages.public);
  const active = tab === "mine" ? mine : community;

  return (
    <>
      <PageHeader
        title="Templates"
        description="Reusable workout plans with set and rep targets."
        actions={
          <Link href="/templates/new">
            <Button>New template</Button>
          </Link>
        }
      />

      <div role="tablist" aria-label="Template source" className="mb-4 flex gap-1 border-b border-border">
        {(["mine", "public"] as const).map((value) => (
          <button
            key={value}
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={cn(
              "-mb-px border-b-2 px-4 py-2 text-sm font-medium",
              tab === value ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground",
            )}
          >
            {value === "mine" ? "My templates" : "Public templates"}
          </button>
        ))}
      </div>

      <TemplateGrid
        query={active}
        emptyTitle={tab === "mine" ? "You have no templates yet" : "No public templates yet"}
        emptyDescription={
          tab === "mine" ? "Create a template, or copy a public one to get started." : "Public templates shared by other users will show up here."
        }
        onPageChange={(page) => setPages((current) => ({ ...current, [tab]: page }))}
      />
    </>
  );
}

function TemplateGrid({
  query,
  emptyTitle,
  emptyDescription,
  onPageChange,
}: {
  query: UseQueryResult<Page<Template>>;
  emptyTitle: string;
  emptyDescription: string;
  onPageChange: (page: number) => void;
}) {
  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  if (query.data.empty) return <EmptyState title={emptyTitle} description={emptyDescription} />;

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2">
        {query.data.content.map((template) => (
          <li key={template.id}>
            <Link href={`/templates/${template.id}`} className="block rounded-lg focus-visible:outline-2 focus-visible:outline-primary">
              <Card className="h-full transition hover:border-primary">
                <div className="mb-1 flex items-start justify-between gap-2">
                  <h2 className="font-medium">{template.name}</h2>
                  {template.isPublic && <Badge tone="primary">Public</Badge>}
                </div>
                {template.comment && <p className="mb-2 line-clamp-2 text-sm text-muted">{template.comment}</p>}
                <p className="text-sm text-muted">
                  {template.exercises.length} {template.exercises.length === 1 ? "exercise" : "exercises"}
                  {template.exercises.length > 0 && ` · ${template.exercises.map((item) => item.exerciseName).slice(0, 3).join(", ")}${template.exercises.length > 3 ? "…" : ""}`}
                </p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
      <Pagination page={query.data} onPageChange={onPageChange} />
    </>
  );
}
