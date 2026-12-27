"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card, PageHeader } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { ErrorState, FormError, LoadingState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCurrentUser } from "@/features/auth/auth-provider";
import { useCreateSession } from "@/features/sessions/queries";
import { isApiError } from "@/lib/api/errors";
import type { Template } from "@/lib/api/types";
import { formatDuration, formatTarget, isOwner } from "@/lib/utils";
import { useCopyTemplate, useDeleteTemplate, useTemplate } from "./queries";

export function TemplateDetail() {
  const params = useParams<{ id: string }>();
  const template = useTemplate(Number(params.id));

  if (template.isPending) return <LoadingState />;
  if (template.isError) {
    return isApiError(template.error) && template.error.status === 404 ? (
      <ErrorState error={new Error("This template doesn't exist, or it isn't shared with you.")} />
    ) : (
      <ErrorState error={template.error} onRetry={() => template.refetch()} />
    );
  }
  return <TemplateView template={template.data} />;
}

function TemplateView({ template }: { template: Template }) {
  const router = useRouter();
  const toast = useToast();
  const user = useCurrentUser();
  const owner = isOwner(template, user.id);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const remove = useDeleteTemplate();
  const copy = useCopyTemplate();
  const start = useCreateSession();

  return (
    <>
      <PageHeader
        title={template.name}
        description={template.comment ?? undefined}
        actions={
          <>
            <Link href="/templates">
              <Button variant="secondary">Back</Button>
            </Link>
            <Button
              variant="secondary"
              loading={copy.isPending}
              onClick={() =>
                copy.mutate(template.id, {
                  onSuccess: (created) => {
                    toast.success("Template copied to your templates");
                    router.push(`/templates/${created.id}`);
                  },
                })
              }
            >
              Copy
            </Button>
            {owner && (
              <>
                <Link href={`/templates/${template.id}/edit`}>
                  <Button variant="secondary">Edit</Button>
                </Link>
                <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
                  Delete
                </Button>
              </>
            )}
            <Button
              loading={start.isPending}
              onClick={() => start.mutate({ templateId: template.id }, { onSuccess: (session) => router.push(`/sessions/${session.id}`) })}
            >
              Start workout
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {template.isPublic && <Badge tone="primary">Public</Badge>}
        {!owner && <Badge>Shared by another user</Badge>}
        {template.copiedFromId && <Badge>Copied from a public template</Badge>}
      </div>
      <FormError error={copy.error ?? start.error} />

      <ol className="flex flex-col gap-3">
        {[...template.exercises]
          .sort((a, b) => a.position - b.position)
          .map((item, index) => (
            <li key={item.position}>
              <Card className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center border-2 border-border font-mono text-sm font-semibold">{index + 1}</span>
                  <Link href={`/exercises/${item.exerciseId}`} className="font-medium hover:underline">
                    {item.exerciseName}
                  </Link>
                </div>
                <div className="text-right text-sm">
                  <p className="font-mono font-semibold">{formatTarget(item)}</p>
                  {item.restSeconds != null && <p className="text-muted">Rest {formatDuration(item.restSeconds)}</p>}
                </div>
              </Card>
            </li>
          ))}
      </ol>

      <ConfirmDialog
        open={confirmingDelete}
        title="Delete template?"
        message={`“${template.name}” will be permanently deleted. Workouts you've already logged from it are kept.`}
        loading={remove.isPending}
        error={<FormError error={remove.error} />}
        onClose={() => {
          setConfirmingDelete(false);
          remove.reset();
        }}
        onConfirm={() =>
          remove.mutate(template.id, {
            onSuccess: () => {
              toast.success("Template deleted");
              router.replace("/templates");
            },
          })
        }
      />
    </>
  );
}
