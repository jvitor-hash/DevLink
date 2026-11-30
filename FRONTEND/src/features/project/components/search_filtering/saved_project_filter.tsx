import { Bookmark } from "react-feather";
import { useCurrentUser } from "@/features/auth/hooks/use_current_user";

export default function SearchSavedFilter({ value = "all", onSelect }) {
  const currentUser = useCurrentUser();
  if (currentUser?.role !== "PROGRAMMER") return null;

  return (
    <fieldset className="flex flex-col gap-1.5" aria-label="Escopo dos projetos">
      <legend className="text-xs font-medium text-(--text-secondary)">Projetos</legend>
      <label className={`flex items-center gap-2 p-2 border cursor-pointer transition-colors ${
        value === "all"
          ? "border-(--primary) bg-(--primary)/10 text-(--text-primary)"
          : "border-(--border-subtle) text-(--text-muted) hover:border-(--primary)/50"
      }`}>
        <input
          type="radio"
          name="project-scope"
          value="all"
          checked={value === "all"}
          onChange={() => onSelect("all")}
          className="accent-(--primary)"
        />
        <span className="text-xs">Todos os projetos</span>
      </label>
      <label className={`flex items-center gap-2 p-2 border cursor-pointer transition-colors ${
        value === "saved"
          ? "border-(--primary) bg-(--primary)/10 text-(--text-primary)"
          : "border-(--border-subtle) text-(--text-muted) hover:border-(--primary)/50"
      }`}>
        <input
          type="radio"
          name="project-scope"
          value="saved"
          checked={value === "saved"}
          onChange={() => onSelect("saved")}
          className="accent-(--primary)"
        />
        <Bookmark size={14} className={value === "saved" ? "text-(--primary)" : "text-(--text-muted)"} fill={value === "saved" ? "currentColor" : "none"} />
        <span className="text-xs">Projetos salvos</span>
      </label>
    </fieldset>
  );
}
