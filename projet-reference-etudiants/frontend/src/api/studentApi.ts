import api from "./axiosClient";
import type { Student, StudentInput } from "../types";

/**
 * Toutes les requêtes HTTP liées aux étudiants.
 * Les composants n'appellent jamais axios directement.
 */
export const studentApi = {
  getAll: async (): Promise<Student[]> => {
    const { data } = await api.get<Student[]>("/students");
    return data;
  },

  getById: async (id: number): Promise<Student> => {
    const { data } = await api.get<Student>(`/students/${id}`);
    return data;
  },

  create: async (input: StudentInput): Promise<Student> => {
    const { data } = await api.post<Student>("/students", input);
    return data;
  },

  update: async (id: number, input: StudentInput): Promise<Student> => {
    const { data } = await api.put<Student>(`/students/${id}`, input);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/students/${id}`);
  },
};
