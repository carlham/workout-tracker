import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sessionApi } from "@/lib/api/endpoints";
import type { CreateSessionRequest, SetRequest, UpdateSessionRequest, UpdateSetRequest } from "@/lib/api/types";

export const sessionKeys = {
  all: ["sessions"] as const,
  list: (page: number, size: number) => [...sessionKeys.all, "list", page, size] as const,
  detail: (id: number) => [...sessionKeys.all, "detail", id] as const,
};

export function useSessions(page: number, size = 10) {
  return useQuery({
    queryKey: sessionKeys.list(page, size),
    queryFn: () => sessionApi.list({ page, size }),
    placeholderData: keepPreviousData,
  });
}

export function useSession(id: number) {
  return useQuery({ queryKey: sessionKeys.detail(id), queryFn: () => sessionApi.get(id), enabled: Number.isFinite(id) });
}

export function useCreateSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateSessionRequest) => sessionApi.create(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionKeys.all }),
  });
}

export function useUpdateSession(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: UpdateSessionRequest) => sessionApi.update(id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionKeys.all }),
  });
}

export function useDeleteSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => sessionApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionKeys.all }),
  });
}

/** Set mutations all refresh the session, since set numbers are assigned and renumbered by the server. */
export function useSessionSets(sessionId: number) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: sessionKeys.all });
  return {
    add: useMutation({ mutationFn: (request: SetRequest) => sessionApi.addSet(sessionId, request), onSuccess: refresh }),
    update: useMutation({
      mutationFn: ({ setId, request }: { setId: number; request: UpdateSetRequest }) => sessionApi.updateSet(sessionId, setId, request),
      onSuccess: refresh,
    }),
    remove: useMutation({ mutationFn: (setId: number) => sessionApi.removeSet(sessionId, setId), onSuccess: refresh }),
  };
}
