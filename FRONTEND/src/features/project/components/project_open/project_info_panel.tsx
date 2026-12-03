import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ULIB } from "@/shared/ui";
import { mapSubCategoryLabel, mapValueLabel } from "@/shared/utils/value_labels";
import { Bookmark, MessageCircle, MoreHorizontal, Trash2, CheckCircle, X } from "react-feather";
import { useCurrentUser } from "@/features/auth/hooks/use_current_user";
import { useProjectSave } from "@/features/project/hooks/use_project_save";
import { useTickets } from "@/features/work_items/hooks/use_tickets";
import { useTodos } from "@/features/work_items/hooks/use_todos";
import { projectMutationService } from "@/features/project/service/project_mutation_service";
import { reviewService } from "@/features/reviews/service/review_service";
import { ReviewForm } from "@/features/reviews/components/review_form";
import { toast } from "@/shared/utils/toast_store";
import { formatDeadline } from "@/shared/utils/time_formatting";

export function ProjectInfoPanel({ project, onOpenChat, onProjectUpdated }) {
  const currentUser = useCurrentUser();
  const navigate = useNavigate();
  const isOwner = currentUser?.id === project.clientId;
  const { tickets, loading: ticketsLoading } = useTickets(isOwner ? project.id ?? "" : "");
  const { todos, loading: todosLoading } = useTodos(isOwner ? project.id ?? "" : "");
  const [actionsOpen, setActionsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [incompleteOpen, setIncompleteOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState<"owner" | "programmer" | null>(null);
  const [completedLocally, setCompletedLocally] = useState(false);
  const [busy, setBusy] = useState(false);
  const { isSaved, saving, toggleSave } = useProjectSave(project.id, project.isSaved);
  const displayStatus = completedLocally ? "COMPLETED" : project.status;
  const incompleteTickets = tickets.filter((ticket: { status?: string }) => ticket.status !== "DONE").length;
  const incompleteTodos = todos.filter((todo: { isDone?: boolean }) => !todo.isDone).length;

  const completeProject = async () => {
    if (!project.id || project.status !== "IN_DEVELOPMENT") return;
    setBusy(true);
    const result = await projectMutationService.completeProject(project.id);
    setBusy(false);
    if (!result.success) return toast.error(result.errors?.message || "Não foi possível concluir o projeto.");
    setIncompleteOpen(false);
    setActionsOpen(false);
    setCompletedLocally(true);
    setReviewOpen("programmer");
  };

  const deleteProject = async () => {
    if (!project.id) return;
    setBusy(true);
    const result = await projectMutationService.deleteProject(project.id);
    setBusy(false);
    if (!result.success) return toast.error(result.errors?.message || "Não foi possível excluir o projeto.");
    navigate("/project");
  };

  return (
    <div className="flex flex-col gap-6 p-6 border border-(--border) bg-(--surface-1) w-full">
      {/* Header */}
      <div className="flex justify-end gap-2 shrink-0">
        {currentUser?.role === "PROGRAMMER" && (
          <ULIB.button type="button" tone="secondary" onClick={() => void toggleSave()} disabled={saving}
            className="flex items-center gap-2 px-3.5 py-2 cursor-pointer text-sm" title={isSaved ? "Remover projeto dos salvos" : "Salvar projeto"} aria-label={isSaved ? "Remover projeto dos salvos" : "Salvar projeto"}>
            <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
            <span>{isSaved ? "Salvo" : "Salvar"}</span>
          </ULIB.button>
        )}
        {isOwner && (
          <div className="relative">
            <ULIB.button type="button" tone="secondary" aria-label="Ações" title="Ações" onClick={() => setActionsOpen((open) => !open)} className="flex items-center gap-2 px-3.5 py-2 cursor-pointer text-sm font-medium">
              <MoreHorizontal size={18} /><span>Ações</span>
            </ULIB.button>
            {actionsOpen && (
              <div className="absolute right-0 top-full z-20 mt-2 w-56 border border-(--border) bg-(--surface-1) shadow-lg p-1">
                <button type="button" disabled={displayStatus !== "IN_DEVELOPMENT" || busy || ticketsLoading || todosLoading} onClick={() => incompleteTickets + incompleteTodos > 0 ? setIncompleteOpen(true) : void completeProject()} className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm hover:bg-(--surface-2) disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                  <CheckCircle size={16} /> Marcar como concluído
                </button>
                <button type="button" disabled={busy} onClick={() => setDeleteOpen(true)} className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-(--error) hover:bg-(--surface-2) disabled:opacity-50 cursor-pointer">
                  <Trash2 size={16} /> Excluir projeto
                </button>
              </div>
            )}
          </div>
        )}
        {onOpenChat && (
          <ULIB.button
            data-testid="project-message-button"
            type="button"
            onClick={onOpenChat}
            className="flex items-center gap-2 px-3.5 py-2 shrink-0 cursor-pointer text-sm"
            title="Conversar com o criador do projeto"
            aria-label="Conversar com o criador do projeto"
          >
            <MessageCircle size={18} />
            <span>Mensagem</span>
          </ULIB.button>
        )}
      </div>

      <h1 data-testid="project-details-title" className="text-xl font-bold text-(--text-primary)">{project.title}</h1>
      <p data-testid="project-details-description" className="text-(--text-secondary)">{project.description}</p>
      
      <div className="flex gap-2">
        <span className="text-sm text-(--text-muted)">Autor:</span>
        <div className="text-xs bg-(--surface-1) border border-(--border-subtle) px-2 py-0.5">{project.clientName || "Não informado"}</div>
      </div>

      <div className="flex gap-2">
        <span className="text-sm text-(--text-muted)">Programador:</span>
        <div className="text-xs bg-(--surface-1) border border-(--border-subtle) px-2 py-0.5">{project.programmerName || "Ainda não atribuído"}</div>
      </div>

      <div className="grid grid-cols-3 gap-4 p-4 border border-(--border-subtle) bg-(--surface-2)/30">
          <div>
            <span className="text-xs text-(--text-muted) block">Categoria</span>
            {mapValueLabel(project.category)}
          </div>

          <div>
            <span className="text-xs text-(--text-muted) block">Sub-Categoria</span>
            {mapSubCategoryLabel(project.sub_category)}
          </div>

          <div>
            <span className="text-xs text-(--text-muted) block">Status</span>
            {mapValueLabel(displayStatus)}
          </div>
      </div>

      {currentUser?.role === "PROGRAMMER" && displayStatus === "COMPLETED" && (
        <ULIB.button type="button" tone="secondary" onClick={() => setReviewOpen("owner")} className="self-start text-sm">
          Avaliar proprietário do projeto
        </ULIB.button>
      )}

      {/* Technical & Budget Overview */}
      <div className="p-4 border border-(--border-subtle) bg-(--surface-2)/30">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <span className="text-xs text-(--text-muted) block">Orçamento</span>
            <span className="text-sm text-(--success)">
              R$ {project.minBudget?.toLocaleString("pt-BR")} - R$ {project.maxBudget?.toLocaleString("pt-BR")}
            </span>
          </div>
          <div>
            <span className="text-xs text-(--text-muted) block">Linguagem Principal</span>
            <span className="text-sm">
              {project.primaryLanguage ? mapValueLabel(project.primaryLanguage) : "Não especificada"}
            </span>
          </div>
          <div>
            <span className="text-xs text-(--text-muted) block">Público Principal</span>
            <span className="text-sm">
              {project.audience ? mapValueLabel(project.audience) : "Não especificado"}
            </span>
          </div>

          <div>
            <span className="text-xs text-(--text-muted) block">Prazo Desejado</span>
            <span className="text-sm">{formatDeadline(project.deadline)}</span>
          </div>
        </div>

        <div className="border-t border-(--border-subtle) my-2"></div>

        <div className="flex gap-2">
          <span className="text-xs text-(--text-muted)">Plataformas:</span>
          <div className="flex flex-wrap gap-1">
            {project.platforms && project.platforms.length > 0 ? (
              project.platforms.map((p: string) => (
                <span key={p} className="text-xs px-2 py-0.5 bg-(--surface-1) border border-(--border-subtle)">
                  {mapValueLabel(p)}
                </span>
              ))
            ) : (
              <span className="text-xs text-(--text-muted)">Nenhuma</span>
            )}
          </div>
        </div>
      </div>

      {/* Questionnaire Detailed Sections */}
      <div className="flex flex-col gap-6 border-t border-(--border-subtle) pt-6">
        {/* Step 1: Problem & Scope */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm text-(--text-primary)">Problema & Contexto</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
              <h4 className="text-sm text-(--text-muted)">Problema a Resolver</h4>
              <p className="text-sm text-(--text-secondary)">{project.problem}</p>
            </div>
            <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
              <h4 className="text-sm text-(--text-muted)">Ações Esperadas do Usuário</h4>
              <p className="text-sm text-(--text-secondary)">{project.user_actions}</p>
            </div>
          </div>
        </div>

        {/* Step 2: Solution & Vision */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm text-(--text-priamry)">Solução Proposta & Visão</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
              <h4 className="text-sm text-(--text-muted)">Pergunta Central (estrela norte)</h4>
              <p className="text-sm text-(--text-secondary)">{project.northQuestion}</p>
            </div>
            <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
              <h4 className="text-sm text-(--text-muted)">Hipótese da Solução</h4>
              <p className="text-sm text-(--text-secondary)">
                {project.hypothesis}
              </p>
            </div>
          </div>
        </div>

        {/* Step 3: Audience & Pain Points */}
        <div className="flex flex-col gap-3">
          <h3 className="text-sm text-(--text-primary)">Público-alvo & Dores</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
              <h4 className="text-sm text-(--text-muted)">Principais Dores do Público</h4>
              <p className="text-sm text-(--text-secondary)">
                {project.audiencePainPoints}
              </p>
            </div>
            <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
              <h4 className="text-sm text-(--text-muted)">Quem não é o público deste projeto</h4>
              <p className="text-sm text-(--text-secondary)">{project.notAudience}</p>
            </div>
          </div>
        </div>
      </div>

      {(deleteOpen || incompleteOpen || reviewOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto border border-(--border) bg-(--surface-1) p-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h2 className="text-lg">{deleteOpen ? "Excluir projeto?" : incompleteOpen ? "Há itens pendentes" : "Avaliação do projeto"}</h2>
              <button type="button" aria-label="Fechar" onClick={() => { setDeleteOpen(false); setIncompleteOpen(false); setReviewOpen(null); }} className="text-(--text-muted) cursor-pointer"><X size={18} /></button>
            </div>
            {deleteOpen && <div className="flex flex-col gap-4 text-sm text-(--text-secondary)"><p>Esta ação é permanente e não pode ser desfeita. Deseja excluir este projeto?</p><div className="flex justify-end gap-2"><ULIB.button type="button" tone="secondary" onClick={() => setDeleteOpen(false)}>Cancelar</ULIB.button><ULIB.button type="button" onClick={() => void deleteProject()} disabled={busy} className="bg-(--error)">{busy ? "Excluindo..." : "Excluir permanentemente"}</ULIB.button></div></div>}
            {incompleteOpen && <div className="flex flex-col gap-4 text-sm text-(--text-secondary)"><p>Existem {incompleteTickets} item(ns) do Kanban e {incompleteTodos} tarefa(s) ainda não concluídos. Deseja marcar o projeto como concluído mesmo assim?</p><div className="flex justify-end gap-2"><ULIB.button type="button" tone="secondary" onClick={() => setIncompleteOpen(false)}>Voltar</ULIB.button><ULIB.button type="button" onClick={() => void completeProject()} disabled={busy}>{busy ? "Concluindo..." : "Continuar"}</ULIB.button></div></div>}
            {reviewOpen && <ReviewForm projectId={project.id!} reviewedUserId={reviewOpen === "programmer" ? project.programmerId : project.clientId} onCancel={() => { setReviewOpen(null); onProjectUpdated?.(); }} onSubmit={async (data) => { const result = await reviewService.createReview(data); if (result.success) { toast.success("Avaliação publicada."); setReviewOpen(null); onProjectUpdated?.(); } else toast.error(result.errors?.message || "Não foi possível publicar a avaliação."); }} />}
          </div>
        </div>
      )}
    </div>
  );
}
