import { ULIB } from "@/shared/ui";
import { useRedirect } from "@/shared/hooks/use_redirect";
import { useCurrentUser } from "@/features/auth/hooks/use_current_user";
import { useProjectSave } from "../hooks/use_project_save";
import { Bookmark } from "react-feather";
import { mapSubCategoryLabel, mapValueLabel } from "@/shared/utils/value_labels";

export default function ProjectPreview(project) {
    const redirect = useRedirect();
    const currentUser = useCurrentUser();
    const { isSaved, saving, toggleSave } = useProjectSave(project.id, project.isSaved);

    return (
        <ULIB.card data-testid="project-card" className="flex h-full min-h-80 min-w-0 flex-col overflow-hidden p-5 border border-(--border) hover:border-(--primary)/50 cursor-pointer" onClick={() => redirect(`/project/open/${project.id}`)}>
            <div className="flex min-w-0 flex-1 flex-col gap-4">
                <div className="flex items-start justify-between gap-2">
                    <h3 data-testid="project-title" className="min-w-0 flex-1 text-lg text-(--text-primary) line-clamp-1 break-words">{project.title}</h3>
                    {currentUser?.role === "PROGRAMMER" && (
                        <button type="button" onClick={(event) => { event.stopPropagation(); void toggleSave(); }} disabled={saving}
                            className="shrink-0 p-1.5 text-(--text-muted) hover:text-(--primary) disabled:opacity-50 cursor-pointer" title={isSaved ? "Remover dos salvos" : "Salvar projeto"} aria-label={isSaved ? "Remover dos salvos" : "Salvar projeto"}>
                            <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
                        </button>
                    )}
                </div>
                <p className="text-sm text-(--text-secondary) line-clamp-2">{project.description}</p>
            </div>

            <div className="mt-1">
                <ul className="flex flex-col gap-1.5">
                    <li className="flex min-w-0 justify-between gap-3 border-b border-(--border-subtle)">
                        <span className="text-(--text-muted)">Categoria: </span>
                        <span className="min-w-0 text-right text-(--text-primary) break-words">{mapValueLabel(project.category)}</span>
                    </li>
                    <li className="flex min-w-0 justify-between gap-3 border-b border-(--border-subtle)">
                        <span className="text-(--text-muted)">Sub-Categoria: </span>
                        <span className="min-w-0 text-right text-(--text-primary) break-words">{mapSubCategoryLabel(project.sub_category)}</span>
                    </li>
                    <li className="flex min-w-0 justify-between gap-3">
                        <span className="text-(--text-muted)">Status: </span>
                        <span className="min-w-0 text-right text-(--text-primary) break-words">{mapValueLabel(project.status)}</span>
                    </li>
                </ul>
            </div>

            <div>
                <span className="block max-w-full whitespace-normal break-words text-xs px-2 py-0.5 bg-(--surface-2) text-(--text-muted)">
                    {project.platforms.map((platform) => mapValueLabel(platform)).join(", ")}
                </span>
            </div>

            <div className="mt-auto flex min-w-0 items-start justify-between gap-3 pt-2 border-t border-(--border-subtle) text-sm">
                <span className="text-(--text-muted)">Orçamento:</span>
                <span className="text-right font-medium text-(--success) break-words">
                    R$ {project.minBudget.toLocaleString("pt-BR")} - R$ {project.maxBudget.toLocaleString("pt-BR")}
                </span>
            </div>
        </ULIB.card>
    );
}
