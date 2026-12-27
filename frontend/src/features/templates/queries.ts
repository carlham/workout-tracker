import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { templateApi } from "@/lib/api/endpoints";
import type { TemplateRequest } from "@/lib/api/types";

export const templateKeys = {
  all: ["templates"] as const,
  mine: (page: number, size: number) => [...templateKeys.all, "mine", page, size] as const,
  public: (page: number, size: number) => [...templateKeys.all, "public", page, size] as const,
  detail: (id: number) => [...templateKeys.all, "detail", id] as const,
};

export function useMyTemplates(page: number, size = 12) {
  return useQuery({
    queryKey: templateKeys.mine(page, size),
    queryFn: () => templateApi.listMine({ page, size, sort: "name" }),
    placeholderData: keepPreviousData,
  });
}

export function usePublicTemplates(page: number, size = 12) {
  return useQuery({
    queryKey: templateKeys.public(page, size),
    queryFn: () => templateApi.listPublic({ page, size, sort: "name" }),
    placeholderData: keepPreviousData,
  });
}

/** `enabled` lets callers skip the request, e.g. for a session whose template was deleted. */
export function useTemplate(id: number | null | undefined, enabled = true) {
  return useQuery({
    queryKey: templateKeys.detail(id ?? 0),
    queryFn: () => templateApi.get(id as number),
    enabled: enabled && id != null && Number.isFinite(id),
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: TemplateRequest) => templateApi.create(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: templateKeys.all }),
  });
}

export function useUpdateTemplate(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: TemplateRequest) => templateApi.update(id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: templateKeys.all }),
  });
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => templateApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: templateKeys.all }),
  });
}

export function useCopyTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => templateApi.copy(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: templateKeys.all }),
  });
}
