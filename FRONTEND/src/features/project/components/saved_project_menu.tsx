import { ULIB } from "@/shared/ui";
import { useState } from "react";
import { Bookmark } from "react-feather";
import { useSavedProjects } from "../hooks/use_saved_projects";
import ProjectSavedPreview from "./project_saved_preview";
import { useRedirect } from "@/shared/hooks/use_redirect";

export default function SavedProjectMenu() {
    const [open, setOpen] = useState<boolean>(false);
    const { projects, loading, error, unsave } = useSavedProjects();
    const redirect = useRedirect();

    return (
        <>
            <button
                type="button" onClick={() => setOpen(true)}
                className="relative p-2 text-(--text-secondary) hover:text-(--text-primary) cursor-pointer"
                aria-label="Abrir projetos salvos"
            >
                <Bookmark size={20}/>
            </button>

            <ULIB.drawer open={open} onClose={() => setOpen(false)} title="Projetos salvos" placement="right">
                <div className="flex flex-col">
                    {loading && <p className="p-8 text-center text-sm text-(--text-muted)">Carregando projetos salvos...</p>}
                    {error && !loading && <p className="p-8 text-center text-sm text-(--error)">{error}</p>}
                    {!loading && !error && projects.length === 0 && <p className="p-8 text-center text-sm text-(--text-muted) italic">Nenhum projeto salvo.</p>}
                    {!loading && !error && projects.map((project) => (
                        <ProjectSavedPreview key={project.id} project={project}
                            onOpen={() => { setOpen(false); redirect(`/project/open/${project.id}`); }}
                            onRemove={unsave} />
                    ))}
                </div>
            </ULIB.drawer>
        </>
    )
}
