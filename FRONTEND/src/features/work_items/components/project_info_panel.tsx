import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ULIB } from "@/shared/ui";
import { mapValueLabel } from "@/shared/utils/value_labels";
import { Bookmark, MessageCircle, MoreHorizontal, Trash2, CheckCircle, X } from "react-feather";
import { useCurrentUser } from "@/features/auth/hooks/use_current_user";
import { useProjectSave } from "@/features/project/hooks/use_project_save";
import { useTickets } from "@/features/work_items/hooks/use_tickets";
import { useTodos } from "@/features/work_items/hooks/use_todos";
import { projectMutationService } from "@/features/project/service/project_mutation_service";
import { reviewService } from "@/features/reviews/service/review_service";
import { ReviewForm } from "@/features/reviews/components/review_form";
import { toast } from "@/shared/utils/toast_store";

interface ProjectInfoPanelProps {
  project: {
    id?: string;
    clientId?: string;
    programmerId?: string | null;
    title?: string;
    description?: string;
    category?: string;
    sub_category?: string | null;
    status?: string;
    minBudget?: number;
    maxBudget?: number;
    primaryLanguage?: string | null;
    audience?: string | null;
    platforms?: string[] | null;
    deadline?: string | Date | null;
    problem?: string | null;
    user_actions?: string | null;
    affectedUsers?: string | null;
    northQuestion?: string | null;
    hypothesis?: string | null;
    valueProposition?: string | null;
    differentiation?: string | null;
    audiencePainPoints?: string | null;
    audienceAssumptions?: string | null;
    notAudience?: string | null;
    requirements?: string | null;
    successCriteria?: string | null;
    isSaved?: boolean;
  };
  onOpenChat?: () => void;
  onProjectUpdated?: () => void;
}

const formatDeadline = (dateValue: string | Date | null | undefined): string | null => {
  if (!dateValue) return null;
  if (typeof dateValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    const [y, m, day] = dateValue.split("-");
    return `${day}/${m}/${y}`;
  }
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("pt-BR");
};

export function ProjectInfoPanel({ project, onOpenChat, onProjectUpdated }: ProjectInfoPanelProps) {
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
  const formattedDeadline = formatDeadline(project.deadline);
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

  const hasProblemDetails = Boolean(
    project.problem?.trim() || project.user_actions?.trim() || project.affectedUsers?.trim()
  );
  const hasSolutionDetails = Boolean(
    project.northQuestion?.trim() ||
      project.hypothesis?.trim() ||
      project.valueProposition?.trim() ||
      project.differentiation?.trim()
  );
  const hasAudienceDetails = Boolean(
    project.audiencePainPoints?.trim() ||
      project.notAudience?.trim() ||
      project.audienceAssumptions?.trim()
  );
  const hasExecutionDetails = Boolean(
    project.requirements?.trim() || project.successCriteria?.trim()
  );

  return (
    <div className="flex flex-col gap-6 p-6 border border-(--border) bg-(--surface-1) w-full">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {project.category && (
              <ULIB.badge tone="brand">{mapValueLabel(project.category)}</ULIB.badge>
            )}
            {project.sub_category && (
              <ULIB.badge tone="default">{mapValueLabel(project.sub_category)}</ULIB.badge>
            )}
            {displayStatus && (
              <ULIB.badge tone="secondary">{mapValueLabel(displayStatus)}</ULIB.badge>
            )}
          </div>

          <h1 data-testid="project-details-title" className="text-2xl font-bold text-(--text-primary)">{project.title}</h1>
          {project.description && (
            <p data-testid="project-details-description" className="text-(--text-secondary) leading-relaxed">{project.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
        {currentUser?.role === "PROGRAMMER" && (
          <ULIB.button type="button" tone="secondary" onClick={() => void toggleSave()} disabled={saving}
            className="flex items-center gap-2 px-3.5 py-2 cursor-pointer text-sm font-medium" title={isSaved ? "Remover projeto dos salvos" : "Salvar projeto"} aria-label={isSaved ? "Remover projeto dos salvos" : "Salvar projeto"}>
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
            className="flex items-center gap-2 px-3.5 py-2 shrink-0 cursor-pointer text-sm font-medium"
            title="Conversar com o criador do projeto"
            aria-label="Conversar com o criador do projeto"
          >
            <MessageCircle size={18} />
            <span>Mensagem</span>
          </ULIB.button>
        )}
        </div>
      </div>

      {currentUser?.role === "PROGRAMMER" && displayStatus === "COMPLETED" && (
        <ULIB.button type="button" tone="secondary" onClick={() => setReviewOpen("owner")} className="self-start text-sm">
          Avaliar proprietário do projeto
        </ULIB.button>
      )}

      {/* Technical & Budget Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border border-(--border-subtle) bg-(--surface-2)/30">
        <div>
          <span className="text-xs text-(--text-muted) block">Orçamento</span>
          <span className="text-sm font-semibold text-(--success)">
            R$ {project.minBudget?.toLocaleString("pt-BR")} - R$ {project.maxBudget?.toLocaleString("pt-BR")}
          </span>
        </div>
        <div>
          <span className="text-xs text-(--text-muted) block">Linguagem Principal</span>
          <span className="text-sm font-medium">
            {project.primaryLanguage ? mapValueLabel(project.primaryLanguage) : "Não especificada"}
          </span>
        </div>
        <div>
          <span className="text-xs text-(--text-muted) block">Público Principal</span>
          <span className="text-sm font-medium">
            {project.audience ? mapValueLabel(project.audience) : "Não especificado"}
          </span>
        </div>
        {formattedDeadline ? (
          <div>
            <span className="text-xs text-(--text-muted) block">Prazo Desejado</span>
            <span className="text-sm font-medium">{formattedDeadline}</span>
          </div>
        ) : (
          <div>
            <span className="text-xs text-(--text-muted) block">Prazo</span>
            <span className="text-sm font-medium text-(--text-muted)">A combinar</span>
          </div>
        )}
        <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-2 pt-3 border-t border-(--border-subtle)/50">
          <span className="text-xs text-(--text-muted)">Plataformas:</span>
          <div className="flex flex-wrap gap-1">
            {project.platforms && project.platforms.length > 0 ? (
              project.platforms.map((p: string) => (
                <span
                  key={p}
                  className="text-xs px-2 py-0.5 rounded bg-(--surface-1) border border-(--border-subtle)"
                >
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
      {(hasProblemDetails || hasSolutionDetails || hasAudienceDetails || hasExecutionDetails) && (
        <div className="flex flex-col gap-6 border-t border-(--border-subtle) pt-6">
          {/* Step 1: Problem & Scope */}
          {hasProblemDetails && (
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-(--text-muted)">
                Problema & Contexto
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.problem?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Problema a Resolver
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.problem}
                    </p>
                  </div>
                )}
                {project.user_actions?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Ações Esperadas do Usuário
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.user_actions}
                    </p>
                  </div>
                )}
                {project.affectedUsers?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Público Afetado
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.affectedUsers}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Solution & Vision */}
          {hasSolutionDetails && (
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-(--text-muted)">
                Solução Proposta & Visão
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.northQuestion?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Pergunta Central (North Star)
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.northQuestion}
                    </p>
                  </div>
                )}
                {project.hypothesis?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Hipótese da Solução
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.hypothesis}
                    </p>
                  </div>
                )}
                {project.valueProposition?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Proposta de Valor
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.valueProposition}
                    </p>
                  </div>
                )}
                {project.differentiation?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Diferencial Competitivo
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.differentiation}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Audience & Pain Points */}
          {hasAudienceDetails && (
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-(--text-muted)">
                Público-alvo & Dores
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.audiencePainPoints?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Principais Dores do Público
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.audiencePainPoints}
                    </p>
                  </div>
                )}
                {project.notAudience?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Quem NÃO é o público deste projeto
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.notAudience}
                    </p>
                  </div>
                )}
                {project.audienceAssumptions?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Suposições sobre o Público
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.audienceAssumptions}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Execution & Requirements */}
          {hasExecutionDetails && (
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-(--text-muted)">
                Requisitos & Critérios de Sucesso
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {project.requirements?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Requisitos
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.requirements}
                    </p>
                  </div>
                )}
                {project.successCriteria?.trim() && (
                  <div className="p-4 bg-(--surface-2)/20 border border-(--border-subtle)">
                    <h4 className="text-sm font-semibold text-(--text-primary) mb-1.5">
                      Critérios de Sucesso
                    </h4>
                    <p className="text-sm text-(--text-secondary) whitespace-pre-line leading-relaxed">
                      {project.successCriteria}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {(deleteOpen || incompleteOpen || reviewOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto border border-(--border) bg-(--surface-1) p-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h2 className="text-lg font-semibold">{deleteOpen ? "Excluir projeto?" : incompleteOpen ? "Há itens pendentes" : "Avaliação do projeto"}</h2>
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
