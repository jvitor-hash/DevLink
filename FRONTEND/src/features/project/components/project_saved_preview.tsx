import { Archive, Bookmark, ChevronRight } from "react-feather";

export default function ProjectSavedPreview({ project, onOpen, onRemove }) {
    return (
        <div onClick={onOpen} className="p-3 border-b border-(--border-subtle) flex items-start gap-3 hover:bg-(--surface-2) cursor-pointer group">
            <Bookmark size={16} className="mt-0.5 shrink-0 text-(--primary)" fill="currentColor" />
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm text-(--text-primary) truncate">{project.title}</h4>
                    <span className="text-[10px] text-(--text-muted) shrink-0">
                        {project.createdAt ? new Date(project.createdAt).toLocaleDateString("pt-BR") : ""}
                    </span>
                </div>
                <p className="text-xs text-(--text-secondary) line-clamp-1">{project.description}</p>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button type="button" onClick={(event) => { event.stopPropagation(); void onRemove(project.id); }} className="p-1 text-(--text-muted) hover:text-(--error) cursor-pointer" title="Remover dos salvos" aria-label="Remover dos salvos">
                    <Archive size={14} />
                </button>
                <ChevronRight size={14} className="text-(--text-muted)" />
            </div>
        </div>
    );
}
