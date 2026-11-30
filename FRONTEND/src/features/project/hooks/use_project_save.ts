import { useState } from "react";
import { projectSaveService } from "../service/project_save_service";
import { toast } from "@/shared/utils/toast_store";

export function useProjectSave(projectId: string | undefined, initiallySaved = false) {
  const [isSaved, setIsSaved] = useState(initiallySaved);
  const [saving, setSaving] = useState(false);

  const toggleSave = async () => {
    if (!projectId || saving) return;
    setSaving(true);
    const result = isSaved
      ? await projectSaveService.unsaveProject(projectId)
      : await projectSaveService.saveProject(projectId);

    if (result.success) {
      setIsSaved(!isSaved);
      window.dispatchEvent(new CustomEvent("project-save-changed", {
        detail: { projectId, isSaved: !isSaved },
      }));
      toast.success(isSaved ? "Projeto removido dos salvos." : "Projeto salvo.");
    } else {
      toast.error(result.errors?.message || "Não foi possível atualizar o projeto salvo.");
    }
    setSaving(false);
  };

  return { isSaved, saving, toggleSave };
}
