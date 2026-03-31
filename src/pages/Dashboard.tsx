import { useState, useEffect } from "react";
import { Link } from "wouter";
import { store, type Task, type TaskHistoryEntry } from "@/lib/store";

function StatCard({ label, value, sub, color, icon }: { label: string; value: number; sub?: string; color: string; icon: string }) {
  return (
    <div className={`card-hover relative overflow-hidden rounded-xl border bg-card p-5 ${color}`} data-testid={`stat-card-${label.toLowerCase().replace(/\s/g, "-")}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/5 border border-white/10">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
          </svg>
        </div>
        {sub && <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{sub}</span>}
      </div>
      <p className="text-3xl font-bold text-foreground mb-0.5">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full opacity-5 bg-current" />
    </div>
  );
}

function priorityLabel(p: string) {
  if (p === "high") return "Alta";
  if (p === "medium") return "Media";
  return "Baja";
}

function statusLabel(s: string) {
  if (s === "pending") return "Pendiente";
  if (s === "in_progress") return "En progreso";
  return "Completada";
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

function actionIcon(action: string) {
  if (action === "created") return { d: "M12 4v16m8-8H4", color: "text-emerald-400" };
  if (action === "completed") return { d: "M5 13l4 4L19 7", color: "text-primary" };
  return { d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z", color: "text-amber-400" };
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "ahora";
  if (m < 60) return `hace ${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h}h`;
  return `hace ${Math.floor(h / 24)}d`;
}

export default function Dashboard() {
  const [summary, setSummary] = useState(store.getSummary());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activity, setActivity] = useState<TaskHistoryEntry[]>([]);

  useEffect(() => {
    setSummary(store.getSummary());
    const allTasks = store.getTasks();
    const upcoming = allTasks
      .filter((t) => t.status !== "completed" && t.dueDate)
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 5);
    setTasks(upcoming);
    setActivity(store.getTaskHistory().slice(0, 10));
  }, []);

  const completionRate = summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;

  return (
    <div className="p-6 space-y-6 fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString("es-UY", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <Link href="/tasks">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/15 hover:bg-primary/25 border border-primary/25 text-primary text-sm font-medium transition-colors" data-testid="button-new-task">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nueva tarea
          </button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Total tareas" value={summary.total} color="border-border" icon="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        <StatCard label="Pendientes" value={summary.pending} color="border-slate-700/50" icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        <StatCard label="En progreso" value={summary.inProgress} color="border-blue-700/40 text-blue-400" icon="M13 10V3L4 14h7v7l9-11h-7z" />
        <StatCard label="Completadas" value={summary.completed} color="border-emerald-700/40 text-emerald-400" icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        <StatCard label="Urgentes" value={summary.urgent} sub="alta prioridad" color="border-red-700/40 text-red-400" icon="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        <StatCard label="Vencen pronto" value={summary.dueSoon} sub="3 días" color="border-amber-700/40 text-amber-400" icon="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </div>

      {/* Progress bar */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm font-semibold text-foreground">Progreso global de tareas</p>
            <p className="text-xs text-muted-foreground">{summary.completed} de {summary.total} tareas completadas</p>
          </div>
          <span className="text-2xl font-bold text-primary">{completionRate}%</span>
        </div>
        <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-700"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <div className="flex gap-6 mt-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
            <span className="text-muted-foreground">Pendiente ({summary.pending})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span className="text-muted-foreground">En progreso ({summary.inProgress})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">Completada ({summary.completed})</span>
          </div>
        </div>
      </div>

      {/* Two columns */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming tasks */}
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">Tareas próximas a vencer</h2>
            <Link href="/tasks"><span className="text-xs text-primary hover:underline cursor-pointer">Ver todas</span></Link>
          </div>
          <div className="divide-y divide-border">
            {tasks.length === 0 && (
              <p className="text-sm text-muted-foreground px-5 py-8 text-center">No hay tareas pendientes</p>
            )}
            {tasks.map((task) => {
              const daysLeft = task.dueDate ? Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / 86400000) : null;
              return (
                <Link key={task.id} href={`/tasks/${task.id}`}>
                  <div className="flex items-start gap-3 px-5 py-3.5 hover:bg-secondary/30 cursor-pointer transition-colors" data-testid={`dashboard-task-${task.id}`}>
                    <div className="mt-0.5">
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${priorityClass(task.priority)}`}>
                        {priorityLabel(task.priority)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border ${statusClass(task.status)}`}>{statusLabel(task.status)}</span>
                        {daysLeft !== null && (
                          <span className={`text-xs ${daysLeft <= 1 ? "text-red-400" : daysLeft <= 3 ? "text-amber-400" : "text-muted-foreground"}`}>
                            {daysLeft <= 0 ? "Vencida" : `${daysLeft}d restantes`}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Activity feed */}
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">Actividad reciente</h2>
          </div>
          <div className="divide-y divide-border">
            {activity.length === 0 && (
              <p className="text-sm text-muted-foreground px-5 py-8 text-center">Sin actividad reciente</p>
            )}
            {activity.map((entry) => {
              const { d, color } = actionIcon(entry.action);
              return (
                <div key={entry.id} className="flex items-start gap-3 px-5 py-3.5" data-testid={`activity-${entry.id}`}>
                  <div className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center ${color}`}>
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={d} />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{entry.details}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{timeAgo(entry.timestamp)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Documentos", value: summary.documents, href: "/documents", icon: "M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" },
          { label: "Publicaciones", value: summary.content, href: "/content", icon: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" },
          { label: "Notificaciones", value: summary.unreadNotifications, href: "/notifications", icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" },
          { label: "Completadas hoy", value: 2, href: "/tasks", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
        ].map((item) => (
          <Link key={item.label} href={item.href}>
            <div className="card-hover flex items-center gap-3 px-4 py-3.5 rounded-xl border border-border bg-card cursor-pointer hover:border-primary/30 transition-colors" data-testid={`quick-stat-${item.label.toLowerCase()}`}>
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 border border-primary/20">
                <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
                </svg>
              </div>
              <div>
                <p className="text-lg font-bold text-foreground leading-tight">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
