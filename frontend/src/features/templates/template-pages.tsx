"use client";

import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { useCurrentUser } from "@/features/auth/auth-provider";
import { isApiError } from "@/lib/api/errors";
import { isOwner } from "@/lib/utils";
import { useCreateTemplate, useTemplate, useUpdateTemplate } from "./queries";
import { fromTemplate } from "./schema";
import { TemplateForm } from "./template-form";

export function NewTemplate() {
  const router = useRouter();
  const toast = useToast();
  const create = useCreateTemplate();

  return (
    <>
      <PageHeader title="New template" />
      <TemplateForm
        submitLabel="Create template"
        pending={create.isPending}
        error={create.error}
        onSubmit={(request) =>
          create.mutate(request, {
            onSuccess: (template) => {
              toast.success("Template created");
              router.push(`/templates/${template.id}`);
            },
          })
        }
      />
    </>
  );
}

export function EditTemplate() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();
  const toast = useToast();
  const user = useCurrentUser();
  const template = useTemplate(id);
  const update = useUpdateTemplate(id);

  if (template.isPending) return <LoadingState />;
  if (template.isError) {
    return isApiError(template.error) && template.error.status === 404 ? (
      <ErrorState error={new Error("This template doesn't exist.")} />
    ) : (
      <ErrorState error={template.error} onRetry={() => template.refetch()} />
    );
  }
  if (!isOwner(template.data, user.id)) {
    return <ErrorState error={new Error("Only the owner can edit this template. Copy it to make your own version.")} />;
  }

  return (
    <>
      <PageHeader title={`Edit ${template.data.name}`} description="Saving replaces the template's exercise list." />
      <TemplateForm
        initialValues={fromTemplate(template.data)}
        submitLabel="Save changes"
        pending={update.isPending}
        error={update.error}
        onSubmit={(request) =>
          update.mutate(request, {
            onSuccess: () => {
              toast.success("Template saved");
              router.push(`/templates/${id}`);
            },
          })
        }
      />
    </>
  );
}
