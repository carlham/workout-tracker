import { api, setAccessToken } from "./client";
import type {
  CreateExerciseRequest,
  CreateSessionRequest,
  Credentials,
  Exercise,
  MuscleGroup,
  Page,
  PageParams,
  Session,
  SessionSet,
  SetRequest,
  Template,
  TemplateRequest,
  TokenResponse,
  UpdateExerciseRequest,
  UpdateSessionRequest,
  UpdateSetRequest,
  User,
} from "./types";

export const authApi = {
  register: (credentials: Credentials) => api.post<User>("/api/auth/register", credentials, { auth: false }),
  login: async (credentials: Credentials) => {
    const tokens = await api.post<TokenResponse>("/api/auth/login", credentials, { auth: false });
    setAccessToken(tokens.accessToken);
    return tokens;
  },
  logout: async () => {
    try {
      await api.post<void>("/api/auth/logout", undefined, { auth: false });
    } finally {
      setAccessToken(null);
    }
  },
  me: () => api.get<User>("/api/users/me"),
};

export const muscleGroupApi = {
  list: () => api.get<MuscleGroup[]>("/api/muscle-groups"),
  create: (name: string) => api.post<MuscleGroup>("/api/muscle-groups", { name }),
};

export const exerciseApi = {
  list: (params: PageParams = {}) => api.get<Page<Exercise>>("/api/exercises", { ...params }),
  get: (id: number) => api.get<Exercise>(`/api/exercises/${id}`),
  create: (request: CreateExerciseRequest) => api.post<Exercise>("/api/exercises", request),
  update: (id: number, request: UpdateExerciseRequest) => api.put<Exercise>(`/api/exercises/${id}`, request),
  remove: (id: number) => api.delete(`/api/exercises/${id}`),
};

export const templateApi = {
  listMine: (params: PageParams = {}) => api.get<Page<Template>>("/api/templates", { ...params }),
  listPublic: (params: PageParams = {}) => api.get<Page<Template>>("/api/templates/public", { ...params }),
  get: (id: number) => api.get<Template>(`/api/templates/${id}`),
  create: (request: TemplateRequest) => api.post<Template>("/api/templates", request),
  update: (id: number, request: TemplateRequest) => api.put<Template>(`/api/templates/${id}`, request),
  remove: (id: number) => api.delete(`/api/templates/${id}`),
  copy: (id: number) => api.post<Template>(`/api/templates/${id}/copy`),
};

export const sessionApi = {
  list: (params: PageParams = {}) => api.get<Page<Session>>("/api/sessions", { ...params }),
  get: (id: number) => api.get<Session>(`/api/sessions/${id}`),
  create: (request: CreateSessionRequest) => api.post<Session>("/api/sessions", request),
  update: (id: number, request: UpdateSessionRequest) => api.put<Session>(`/api/sessions/${id}`, request),
  remove: (id: number) => api.delete(`/api/sessions/${id}`),
  addSet: (id: number, request: SetRequest) => api.post<SessionSet>(`/api/sessions/${id}/sets`, request),
  updateSet: (id: number, setId: number, request: UpdateSetRequest) =>
    api.put<SessionSet>(`/api/sessions/${id}/sets/${setId}`, request),
  removeSet: (id: number, setId: number) => api.delete(`/api/sessions/${id}/sets/${setId}`),
};
