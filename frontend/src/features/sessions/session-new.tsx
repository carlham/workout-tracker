"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, PageHeader } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/field";
import { FormError } from "@/components/ui/states";
import { useMyTemplates } from "@/features/templates/queries";
import { fromDateTimeLocal, optionalNumber, toDateTimeLocal } from "@/lib/utils";
import { useCreateSession } from "./queries";

/**
 * Start a workout now (leave everything blank and log sets as you go), or record one afterwards by
 * setting the date. Sets are logged on the workout page in both cases.
 */
export function NewSession() {
  const router = useRouter();
  const preselected = useSearchParams().get("template") ?? "";
  const templates = useMyTemplates(0, 100);
  const create = useCreateSession();
  const [templateId, setTemplateId] = useState(preselected);
  const [name, setName] = useState("");
  const [performedAt, setPerformedAt] = useState(() => toDateTimeLocal(new Date()));
  const [duration, setDuration] = useState("");
  const [comment, setComment] = useState("");

  const durationValue = optionalNumber(duration);
  const durationInvalid = duration !== "" && (durationValue === undefined || !Number.isInteger(durationValue) || durationValue < 1);

  return (
    <>
      <PageHeader title="Start or log a workout" description="Start now and log sets as you train, or enter a date to log a workout you've already done." />
      <Card>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate(
              {
                templateId: templateId ? Number(templateId) : null,
                name: name.trim() || null,
                comment: comment.trim() || null,
                durationMinutes: durationValue ?? null,
                performedAt: fromDateTimeLocal(performedAt),
              },
              { onSuccess: (session) => router.push(`/sessions/${session.id}`) },
            );
          }}
        >
          <FormError error={create.error} />
          <Select
            label="Follow a template"
            hint={templates.isError ? "Couldn't load your templates." : "Optional. Its exercises and targets are shown while you log."}
            value={templateId}
            onChange={(event) => setTemplateId(event.target.value)}
          >
            <option value="">No template</option>
            {templates.data?.content.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </Select>
          <Input label="Name" hint="Defaults to the template's name." value={name} onChange={(e) => setName(e.target.value)} maxLength={200} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Date and time" type="datetime-local" value={performedAt} onChange={(e) => setPerformedAt(e.target.value)} required />
            <Input
              label="Duration (minutes)"
              inputMode="numeric"
              placeholder="Optional"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              error={durationInvalid ? "Whole minutes, at least 1" : undefined}
            />
          </div>
          <Textarea label="Comment" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending} disabled={durationInvalid || !performedAt}>
              Start workout
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
