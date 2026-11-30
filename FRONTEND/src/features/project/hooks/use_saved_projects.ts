import { useCallback, useEffect, useState } from "react";
import { projectViewService } from "../service/project_view_service";
import { projectSaveService } from "../service/project_save_service";
import { toast } from "@/shared/utils/toast_store";

export function useSavedProjects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await projectViewService.fetchSavedProjects({ limit: 50 });
    if (result.success && result.data) setProjects(result.data);
    else setError(result.errors?.message || "Falha ao carregar projetos salvos.");
    setLoading(false);
  }, []);

  useEffect(() => {
    void refetch();
    const handleSaveChange = () => { void refetch(); };
    window.addEventListener("project-save-changed", handleSaveChange);
    return () => window.removeEventListener("project-save-changed", handleSaveChange);
  }, [refetch]);

  const unsave = useCallback(async (projectId: string) => {
    const result = await projectSaveService.unsaveProject(projectId);
    if (!result.success) {
      toast.error(result.errors?.message || "Não foi possível remover o projeto.");
      return;
    }
    setProjects((current) => current.filter((project) => project.id !== projectId));
    toast.info("Projeto removido dos salvos.");
  }, []);

  return { projects, loading, error, refetch, unsave };
}
