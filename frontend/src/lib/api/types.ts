// Types mirroring the Spring Boot API's request and response records.

export type Role = "USER" | "ADMIN";
export type MuscleRole = "PRIMARY" | "SECONDARY";

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface PageParams {
  page?: number;
  size?: number;
  sort?: string;
}

// Auth and users

export interface User {
  id: number;
  username: string;
  role: Role;
}

export interface Credentials {
  username: string;
  password: string;
}

export interface TokenResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

// Muscle groups

export interface MuscleGroup {
  id: number;
  name: string;
}

// Exercises

export interface ExerciseMuscleGroup {
  id: number;
  name: string;
  role: MuscleRole;
}

export interface Exercise {
  id: number;
  name: string;
  comment: string | null;
  description: string | null;
  preset: boolean;
  muscleGroups: ExerciseMuscleGroup[];
}

export interface CreateExerciseRequest {
  name: string;
  comment?: string | null;
  description?: string | null;
  muscleGroups: { muscleGroupId: number; role: MuscleRole }[];
}

export interface UpdateExerciseRequest {
  name: string;
  comment?: string | null;
  description?: string | null;
}

// Templates

export interface TemplateExercise {
  position: number;
  exerciseId: number;
  exerciseName: string;
  targetSets: number;
  targetRepsMin: number | null;
  targetRepsMax: number | null;
  targetSeconds: number | null;
  restSeconds: number | null;
}

export interface Template {
  id: number;
  ownerId: number;
  name: string;
  comment: string | null;
  isPublic: boolean;
  copiedFromId: number | null;
  exercises: TemplateExercise[];
}

export interface TemplateExerciseRequest {
  exerciseId: number;
  targetSets: number;
  targetRepsMin?: number | null;
  targetRepsMax?: number | null;
  targetSeconds?: number | null;
  restSeconds?: number | null;
}

export interface TemplateRequest {
  name: string;
  comment?: string | null;
  isPublic: boolean;
  exercises: TemplateExerciseRequest[];
}

// Sessions

export interface SessionSet {
  id: number;
  exerciseId: number;
  exerciseName: string;
  setNumber: number;
  reps: number | null;
  durationSeconds: number | null;
  weightKg: number | null;
}

export interface Session {
  id: number;
  templateId: number | null;
  name: string | null;
  comment: string | null;
  durationMinutes: number | null;
  performedAt: string;
  sets: SessionSet[];
}

export interface SetRequest {
  exerciseId: number;
  reps?: number | null;
  durationSeconds?: number | null;
  weightKg?: number | null;
}

export interface UpdateSetRequest {
  reps?: number | null;
  durationSeconds?: number | null;
  weightKg?: number | null;
}

export interface CreateSessionRequest {
  templateId?: number | null;
  name?: string | null;
  comment?: string | null;
  durationMinutes?: number | null;
  performedAt?: string | null;
  sets?: SetRequest[];
}

export interface UpdateSessionRequest {
  name?: string | null;
  comment?: string | null;
  durationMinutes?: number | null;
  performedAt: string;
}
