"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { useCurrentUser } from "@/features/auth/auth-provider";
import { formatVolume, sessionStats } from "@/features/sessions/grouping";
import { useSessions } from "@/features/sessions/queries";
import { useMyTemplates } from "@/features/templates/queries";
import { formatDateTime } from "@/lib/utils";

export function Dashboard() {
  const user = useCurrentUser();
  const sessions = useSessions(0, 5);
  const templates = useMyTemplates(0, 4);

  return (
    <>
      <PageHeader
        title={`Hi, ${user.username}`}
        description="Ready to train?"
        actions={
          <Link href="/sessions/new">
            <Button>Start a workout</Button>
          </Link>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="recent-heading">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="recent-heading" className="text-3xl">
              <span className="label mr-2 align-middle">01</span>Recent workouts
            </h2>
            <Link href="/sessions" className="label hover:text-primary">
              View all{sessions.data ? ` (${sessions.data.totalElements})` : ""}
            </Link>
          </div>
          {sessions.isPending ? (
            <LoadingState />
          ) : sessions.isError ? (
            <ErrorState error={sessions.error} onRetry={() => sessions.refetch()} />
          ) : sessions.data.empty ? (
            <EmptyState title="No workouts logged yet" description="Your first workout will show up here." />
          ) : (
            <ul className="flex flex-col gap-3">
              {sessions.data.content.map((session) => {
                const stats = sessionStats(session);
                return (
                  <li key={session.id}>
                    <Link href={`/sessions/${session.id}`} className="block focus-visible:outline-2 focus-visible:outline-primary">
                      <Card className="flex items-center justify-between gap-3 lift">
                        <div>
                          <p className="font-display text-xl font-bold uppercase">{session.name || "Workout"}</p>
                          <p className="text-sm text-muted">{formatDateTime(session.performedAt)}</p>
                        </div>
                        <div className="flex gap-2">
                          <Badge tone="primary">{stats.sets} sets</Badge>
                          {stats.volumeKg > 0 && <Badge>{formatVolume(stats.volumeKg)}</Badge>}
                        </div>
                      </Card>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="templates-heading">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="templates-heading" className="text-3xl">
              <span className="label mr-2 align-middle">02</span>Your templates
            </h2>
            <Link href="/templates" className="label hover:text-primary">
              View all
            </Link>
          </div>
          {templates.isPending ? (
            <LoadingState />
          ) : templates.isError ? (
            <ErrorState error={templates.error} onRetry={() => templates.refetch()} />
          ) : templates.data.empty ? (
            <EmptyState
              title="No templates yet"
              description="Plan a workout once, reuse it every time."
              action={
                <Link href="/templates/new">
                  <Button variant="secondary">Create a template</Button>
                </Link>
              }
            />
          ) : (
            <ul className="flex flex-col gap-3">
              {templates.data.content.map((template) => (
                <li key={template.id}>
                  <Link href={`/templates/${template.id}`} className="block focus-visible:outline-2 focus-visible:outline-primary">
                    <Card className="lift">
                      <p className="font-display text-xl font-bold uppercase">{template.name}</p>
                      <p className="text-sm text-muted">{template.exercises.length} exercises</p>
                    </Card>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
