"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { formatDateTime } from "@/lib/utils";
import { formatVolume, sessionStats } from "./grouping";
import { useSessions } from "./queries";

export function SessionList() {
  const [page, setPage] = useState(0);
  const sessions = useSessions(page);

  return (
    <>
      <PageHeader
        title="Workouts"
        description="Your training history."
        actions={
          <Link href="/sessions/new">
            <Button>Start or log a workout</Button>
          </Link>
        }
      />

      {sessions.isPending ? (
        <LoadingState />
      ) : sessions.isError ? (
        <ErrorState error={sessions.error} onRetry={() => sessions.refetch()} />
      ) : sessions.data.empty ? (
        <EmptyState
          title="No workouts yet"
          description="Start a workout now and log sets as you go, or log one you've already done."
          action={
            <Link href="/sessions/new">
              <Button>Start a workout</Button>
            </Link>
          }
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {sessions.data.content.map((session) => {
              const stats = sessionStats(session);
              return (
                <li key={session.id}>
                  <Link href={`/sessions/${session.id}`} className="block rounded-lg focus-visible:outline-2 focus-visible:outline-primary">
                    <Card className="transition hover:border-primary">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h2 className="font-medium">{session.name || "Workout"}</h2>
                          <p className="text-sm text-muted">{formatDateTime(session.performedAt)}</p>
                        </div>
                        <div className="flex gap-2">
                          {session.durationMinutes && <Badge>{session.durationMinutes} min</Badge>}
                          <Badge tone="primary">{stats.sets} {stats.sets === 1 ? "set" : "sets"}</Badge>
                          {stats.volumeKg > 0 && <Badge>{formatVolume(stats.volumeKg)}</Badge>}
                        </div>
                      </div>
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Pagination page={sessions.data} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
