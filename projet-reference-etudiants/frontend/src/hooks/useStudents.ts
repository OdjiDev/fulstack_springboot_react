import { useCallback, useEffect, useState } from "react";
import { studentApi } from "../api/studentApi";
import { isApiError } from "../api/axiosClient";
import type { Student } from "../types";

/**
 * Hook de chargement de la liste : centralise isLoading, error et reload.
 * Les étudiants peuvent créer useCourses / useEnrollments sur le même modèle.
 */
export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setStudents(await studentApi.getAll());
    } catch (err) {
      setError(isApiError(err) ? err.message : "Erreur inattendue.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { students, isLoading, error, reload: load };
}
