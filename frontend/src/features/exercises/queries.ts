import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { exerciseApi, muscleGroupApi } from "@/lib/api/endpoints";
import type { CreateExerciseRequest, UpdateExerciseRequest } from "@/lib/api/types";

export const exerciseKeys = {
  all: ["exercises"] as const,
  list: () => [...exerciseKeys.all, "list"] as const,
  detail: (id: number) => [...exerciseKeys.all, "detail", id] as const,
  muscleGroups: ["muscle-groups"] as const,
};

/**
 * Every exercise the user can see (presets plus their own). The library is small, so it is loaded
 * in one request and filtered in the browser, which also keeps pickers instant.
 */
export function useExercises() {
  return useQuery({
    queryKey: exerciseKeys.list(),
    queryFn: async () => (await exerciseApi.list({ size: 1000, sort: "name" })).content,
    staleTime: 5 * 60_000,
  });
}

export function useExercise(id: number) {
  return useQuery({ queryKey: exerciseKeys.detail(id), queryFn: () => exerciseApi.get(id), enabled: Number.isFinite(id) });
}

export function useMuscleGroups() {
  return useQuery({ queryKey: exerciseKeys.muscleGroups, queryFn: muscleGroupApi.list, staleTime: 60 * 60_000 });
}

export function useCreateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateExerciseRequest) => exerciseApi.create(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: exerciseKeys.all }),
  });
}

export function useUpdateExercise(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: UpdateExerciseRequest) => exerciseApi.update(id, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: exerciseKeys.all }),
  });
}

export function useDeleteExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => exerciseApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: exerciseKeys.all }),
  });
}

export function useCreateMuscleGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => muscleGroupApi.create(name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: exerciseKeys.muscleGroups }),
  });
}
