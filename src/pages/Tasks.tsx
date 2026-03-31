import { useState, useEffect } from "react";
import { Link } from "wouter";
import { store, type Task, type TaskStatus, type TaskPriority, type TaskCategory } from "@/lib/store";

const CATEGORIES: { value: TaskCategory; label: string }[] = [
  { value: "administrative", label: "Administrativo" },
  { value: "communication", label: "Comunicación" },
  { value: "digital_content", label: "Contenido Digital" },
  { value: "follow_up", label: "Seguimiento" },
];

const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: "pending", label: "Pendiente" },
  { value: "in_progress", label: "En progreso" },
  { value: "completed", label: "Completada" },
];

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: "low", label: "Baja" },
  { value: "medium", label: "Media" },
  { value: "high", label: "Alta" },
];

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

function categoryLabel(c: string) {
  return CATEGORIES.find((x) => x.value === c)?.label ?? c;
}

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-UY", { day: "2-digit", month: "short", year: "numeric" });
}

interface TaskFormProps {
  initial?: Partial<Task>;
  onSave: (data: Omit<Task, "id" | "createdAt">) => void;
  onCancel: () => void;
}

function TaskForm({ initial, onSave, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(initial?.status ?? "pending");
  const [priority, setPriority] = useState<TaskPriority>(initial?.priority ?? "medium");
  const [category, setCategory] = useState<TaskCategory>(initial?.category ?? "administrative");
  const [dueDate, setDueDate] = useState(initial?.dueDate ? initial.dueDate.slice(0, 10) : "");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError("El título es obligatorio"); return; }
    onSave({ title: title.trim(), description: description.trim(), status, priority, category, dueDate: dueDate ? new Date(dueDate).toISOString() : null });
  }

  const inputClass = "w-full px-3 py-2 rounded-lg border border-input bg-secondary text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-colors";
  const labelClass = "block text-xs font-medium text-muted-foreground mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}
      <div>
        <label className={labelClass}>Título *</label>
        <input data-testid="input-task-title" className={inputClass} placeholder="Título de la tarea..." value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label className={labelClass}>Descripción</label>
        <textarea data-testid="input-task-description" className={`${inputClass} resize-none`} rows={3} placeholder="Descripción detallada..." value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Estado</label>
          <select data-testid="select-task-status" className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Prioridad</label>
          <select data-testid="select-task-priority" className={inputClass} value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
            {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Categoría</label>
          <select data-testid="select-task-category" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value as TaskCategory)}>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Fecha límite</label>
          <input data-testid="input-task-due-date" type="date" className={inputClass} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <button type="submit" data-testid="button-save-task" className="flex-1 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold transition-colors">
          {initial?.id ? "Guardar cambios" : "Crear tarea"}
        </button>
        <button type="button" onClick={onCancel} data-testid="button-cancel-task" className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border text-sm font-medium text-foreground transition-colors">
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  function load() { setTasks(store.getTasks()); }
  useEffect(() => { load(); }, []);

  const filtered = tasks.filter((t) => {
    if (filterStatus && t.status !== filterStatus) return false;
    if (filterPriority && t.priority !== filterPriority) return false;
    if (filterCategory && t.category !== filterCategory) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function handleCreate(data: Omit<Task, "id" | "createdAt">) {
    store.createTask(data);
    load();
    setShowForm(false);
  }

  function handleEdit(data: Omit<Task, "id" | "createdAt">) {
    if (!editTask) return;
    store.updateTask(editTask.id, data);
    load();
    setEditTask(null);
  }

  function handleDelete(id: string) {
    store.deleteTask(id);
    load();
    setDeleteConfirm(null);
  }

  function handleComplete(task: Task) {
    store.updateTask(task.id, { status: "completed" });
    load();
  }

  const selectClass = "px-3 py-1.5 rounded-lg border border-input bg-secondary text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40";

  return (
    <div className="p-6 space-y-5 fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestión de Tareas</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} de {tasks.length} tareas</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditTask(null); }}
          data-testid="button-create-task"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nueva tarea
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            data-testid="input-search-tasks"
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-input bg-secondary text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            placeholder="Buscar tareas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select data-testid="select-filter-status" className={selectClass} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">Todos los estados</option>
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select data-testid="select-filter-priority" className={selectClass} value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="">Todas las prioridades</option>
          {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
        <select data-testid="select-filter-category" className={selectClass} value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        {(filterStatus || filterPriority || filterCategory || search) && (
          <button onClick={() => { setSearch(""); setFilterStatus(""); setFilterPriority(""); setFilterCategory(""); }} className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2">
            Limpiar
          </button>
        )}
      </div>

      {/* Form modal */}
      {(showForm || editTask) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl slide-in">
            <h2 className="text-base font-semibold text-foreground mb-5">
              {editTask ? "Editar tarea" : "Nueva tarea"}
            </h2>
            <TaskForm
              initial={editTask ?? undefined}
              onSave={editTask ? handleEdit : handleCreate}
              onCancel={() => { setShowForm(false); setEditTask(null); }}
            />
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl slide-in">
            <h2 className="text-base font-semibold text-foreground mb-2">Eliminar tarea</h2>
            <p className="text-sm text-muted-foreground mb-5">Esta acción no se puede deshacer.</p>
            <div className="flex gap-2">
              <button onClick={() => handleDelete(deleteConfirm)} data-testid="button-confirm-delete" className="flex-1 px-4 py-2 rounded-lg bg-destructive hover:bg-destructive/90 text-destructive-foreground text-sm font-semibold transition-colors">Eliminar</button>
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2 rounded-lg bg-secondary border border-border text-sm font-medium transition-colors">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Task list */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-16 rounded-xl border border-dashed border-border">
            <svg className="w-10 h-10 text-muted-foreground mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-sm text-muted-foreground">No se encontraron tareas</p>
          </div>
        )}
        {filtered.map((task) => {
          const daysLeft = task.dueDate ? Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / 86400000) : null;
          const isOverdue = daysLeft !== null && daysLeft < 0 && task.status !== "completed";
          return (
            <div key={task.id} data-testid={`task-card-${task.id}`} className="flex items-center gap-4 px-5 py-4 rounded-xl border border-border bg-card hover:border-primary/20 transition-all duration-150 group card-hover">
              {/* Complete checkbox */}
              <button
                onClick={() => task.status !== "completed" && handleComplete(task)}
                data-testid={`button-complete-${task.id}`}
                className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  task.status === "completed"
                    ? "border-emerald-500 bg-emerald-500/20"
                    : "border-border hover:border-primary group-hover:border-primary/50"
                }`}
              >
                {task.status === "completed" && (
                  <svg className="w-2.5 h-2.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>

              {/* Main content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link href={`/tasks/${task.id}`}>
                    <p className={`text-sm font-semibold cursor-pointer hover:text-primary transition-colors ${task.status === "completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>
                      {task.title}
                    </p>
                  </Link>
                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${priorityClass(task.priority)}`}>
                    {task.priority === "high" ? "Alta" : task.priority === "medium" ? "Media" : "Baja"}
                  </span>
                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${statusClass(task.status)}`}>
                    {task.status === "pending" ? "Pendiente" : task.status === "in_progress" ? "En progreso" : "Completada"}
                  </span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] text-muted-foreground bg-secondary border border-border">
                    {categoryLabel(task.category)}
                  </span>
                </div>
                {task.description && (
                  <p className="text-xs text-muted-foreground mt-1 truncate">{task.description}</p>
                )}
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-[11px] text-muted-foreground">Creada {formatDate(task.createdAt)}</span>
                  {task.dueDate && (
                    <span className={`text-[11px] font-medium ${isOverdue ? "text-red-400" : daysLeft !== null && daysLeft <= 3 ? "text-amber-400" : "text-muted-foreground"}`}>
                      Vence {formatDate(task.dueDate)}{isOverdue ? " · VENCIDA" : ""}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <Link href={`/tasks/${task.id}`}>
                  <button data-testid={`button-view-${task.id}`} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors" title="Ver detalle">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </Link>
                <button onClick={() => setEditTask(task)} data-testid={`button-edit-${task.id}`} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors" title="Editar">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button onClick={() => setDeleteConfirm(task.id)} data-testid={`button-delete-${task.id}`} className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors" title="Eliminar">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
