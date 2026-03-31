import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { store, type Task, type TaskHistoryEntry } from "@/lib/store";

function statusLabel(s: string) {
  if (s === "pending") return "Pendiente";
  if (s === "in_progress") return "En progreso";
  return "Completada";
}

function priorityLabel(p: string) {
  if (p === "high") return "Alta";
  if (p === "medium") return "Media";
  return "Baja";
}

function categoryLabel(c: string) {
  if (c === "administrative") return "Administrativo";
  if (c === "communication") return "Comunicación";
  if (c === "digital_content") return "Contenido Digital";
  if (c === "follow_up") return "Seguimiento";
  return c;
}

function priorityClass(p: string) {
  if (p === "high") return "text-red-400 bg-red-500/10 border-red-500/20";
  if (p === "medium") return "text-amber-400 bg-amber-500/10 border-amber-500/20";
  return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
}

function statusClass(s: string) {
  if (s === "pending") return "text-slate-400 bg-slate-500/10 border-slate-500/20";
  if (s === "in_progress") return "text-blue-400 bg-blue-500/10 border-blue-500/20";
  return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
}

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-UY", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function actionIcon(action: string) {
  if (action === "created") return { d: "M12 4v16m8-8H4", color: "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" };
  if (action === "completed") return { d: "M5 13l4 4L19 7", color: "bg-primary/20 border-primary/30 text-primary" };
  return { d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z", color: "bg-amber-500/20 border-amber-500/30 text-amber-400" };
}

function actionLabel(action: string) {
  if (action === "created") return "Creada";
  if (action === "completed") return "Completada";
  return "Editada";
}

export default function TaskDetail() {
  const [, params] = useRoute("/tasks/:id");
  const id = params?.id;
  const [task, setTask] = useState<Task | null>(null);
  const [history, setHistory] = useState<TaskHistoryEntry[]>([]);

  function load() {
    if (!id) return;
    const t = store.getTask(id);
    if (t) { setTask(t); setHistory(store.getTaskHistory(id)); }
  }

  useEffect(() => { load(); }, [id]);

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 fade-in">
        <p className="text-muted-foreground text-sm">Tarea no encontrada</p>
        <Link href="/tasks"><button className="text-primary hover:underline text-sm">Volver a tareas</button></Link>
      </div>
    );
  }

  const daysLeft = task.dueDate ? Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / 86400000) : null;
  const isOverdue = daysLeft !== null && daysLeft < 0 && task.status !== "completed";

  function handleStatusChange(status: Task["status"]) {
    store.updateTask(task!.id, { status });
    load();
  }

  const progress = task.status === "pending" ? 0 : task.status === "in_progress" ? 50 : 100;

  return (
    <div className="p-6 max-w-4xl mx-auto fade-in space-y-5">
      {/* Back */}
      <Link href="/tasks">
        <button data-testid="button-back-tasks" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Volver a tareas
        </button>
      </Link>

      {/* Task header */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${priorityClass(task.priority)}`}>
                {priorityLabel(task.priority)} prioridad
              </span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${statusClass(task.status)}`}>
                {statusLabel(task.status)}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs text-muted-foreground bg-secondary border border-border">
                {categoryLabel(task.category)}
              </span>
            </div>
            <h1 className="text-xl font-bold text-foreground">{task.title}</h1>
            {task.description && (
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{task.description}</p>
            )}
          </div>
        </div>

        {/* Progress */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-muted-foreground">Progreso</span>
            <span className="text-xs font-semibold text-foreground">{progress}%</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>Pendiente</span><span>En progreso</span><span>Completada</span>
          </div>
        </div>

        {/* Meta */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5 border-t border-border">
          <div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">Creada</p>
            <p className="text-xs text-foreground">{formatDate(task.createdAt)}</p>
          </div>
          <div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">Vencimiento</p>
            <p className={`text-xs font-medium ${isOverdue ? "text-red-400" : daysLeft !== null && daysLeft <= 3 ? "text-amber-400" : "text-foreground"}`}>
              {formatDate(task.dueDate)}{isOverdue ? " · VENCIDA" : daysLeft !== null && daysLeft <= 3 && task.status !== "completed" ? ` · ${daysLeft}d restantes` : ""}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">Pasos completados</p>
            <p className="text-xs text-foreground">{history.filter((h) => h.action === "completed").length > 0 ? "Sí" : "No"}</p>
          </div>
          <div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">Modificaciones</p>
            <p className="text-xs text-foreground">{history.filter((h) => h.action === "edited").length}</p>
          </div>
        </div>
      </div>

      {/* Status actions */}
      {task.status !== "completed" && (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground mb-3">Cambiar estado</p>
          <div className="flex gap-2 flex-wrap">
            {task.status !== "pending" && (
              <button onClick={() => handleStatusChange("pending")} data-testid="button-set-pending" className="px-4 py-2 rounded-lg bg-secondary border border-border hover:border-slate-500/50 text-sm font-medium text-slate-300 transition-colors">
                Marcar como pendiente
              </button>
            )}
            {task.status !== "in_progress" && (
              <button onClick={() => handleStatusChange("in_progress")} data-testid="button-set-in-progress" className="px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 text-sm font-medium text-blue-400 transition-colors">
                Iniciar progreso
              </button>
            )}
            <button onClick={() => handleStatusChange("completed")} data-testid="button-set-completed" className="px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-sm font-medium text-emerald-400 transition-colors">
              Marcar como completada
            </button>
          </div>
        </div>
      )}

      {/* History */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Historial de cambios</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{history.length} entrada{history.length !== 1 ? "s" : ""}</p>
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Sin historial registrado</p>
        ) : (
          <div className="relative">
            <div className="absolute left-10 top-0 bottom-0 w-px bg-border" />
            <div className="divide-y divide-border/50">
              {history.map((entry) => {
                const { d, color } = actionIcon(entry.action);
                return (
                  <div key={entry.id} data-testid={`history-entry-${entry.id}`} className="flex items-start gap-4 px-5 py-4 relative">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full border flex items-center justify-center ${color} z-10 bg-card`}>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0 pt-1.5">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-sm font-medium text-foreground">{actionLabel(entry.action)}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(entry.timestamp).toLocaleDateString("es-UY", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{entry.details}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
