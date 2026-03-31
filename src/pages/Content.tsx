import { useState, useEffect } from "react";
import { store, type ContentItem } from "@/lib/store";

const CATEGORIES = ["Infraestructura", "Participación Ciudadana", "Salud", "Servicios", "Administración", "Comunicación", "Educación", "Otro"];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-UY", { day: "2-digit", month: "long", year: "numeric" });
}

interface ContentFormProps {
  initial?: ContentItem;
  onSave: (data: Omit<ContentItem, "id" | "createdAt">) => void;
  onCancel: () => void;
}

function ContentForm({ initial, onSave, onCancel }: ContentFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [date, setDate] = useState(initial?.date ? initial.date.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError("El título es obligatorio"); return; }
    if (!content.trim()) { setError("El contenido es obligatorio"); return; }
    onSave({ title: title.trim(), content: content.trim(), category, date: new Date(date).toISOString() });
  }

  const inputClass = "w-full px-3 py-2 rounded-lg border border-input bg-secondary text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-colors";
  const labelClass = "block text-xs font-medium text-muted-foreground mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}
      <div>
        <label className={labelClass}>Título *</label>
        <input data-testid="input-content-title" className={inputClass} placeholder="Título de la publicación..." value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label className={labelClass}>Contenido *</label>
        <textarea data-testid="input-content-body" className={`${inputClass} resize-none`} rows={6} placeholder="Redacte el contenido institucional..." value={content} onChange={(e) => setContent(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Categoría</label>
          <select data-testid="select-content-category" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass}>Fecha</label>
          <input data-testid="input-content-date" type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <button type="submit" data-testid="button-save-content" className="flex-1 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold transition-colors">
          {initial ? "Guardar cambios" : "Publicar"}
        </button>
        <button type="button" onClick={onCancel} data-testid="button-cancel-content" className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 border border-border text-sm font-medium transition-colors">
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default function Content() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [filterCategory, setFilterCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<ContentItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  function load() { setItems(store.getContent()); }
  useEffect(() => { load(); }, []);

  const filtered = filterCategory ? items.filter((i) => i.category === filterCategory) : items;

  function handleCreate(data: Omit<ContentItem, "id" | "createdAt">) {
    store.createContent(data);
    load();
    setShowForm(false);
  }

  function handleEdit(data: Omit<ContentItem, "id" | "createdAt">) {
    if (!editItem) return;
    store.updateContent(editItem.id, data);
    load();
    setEditItem(null);
  }

  function handleDelete(id: string) {
    store.deleteContent(id);
    load();
    setDeleteConfirm(null);
  }

  const categoryColors: Record<string, string> = {
    "Infraestructura": "text-orange-400 bg-orange-500/10 border-orange-500/20",
    "Salud": "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    "Participación Ciudadana": "text-blue-400 bg-blue-500/10 border-blue-500/20",
    "Servicios": "text-purple-400 bg-purple-500/10 border-purple-500/20",
    "Administración": "text-slate-400 bg-slate-500/10 border-slate-500/20",
    "Comunicación": "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  };

  return (
    <div className="p-6 space-y-5 fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Contenido Institucional</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} publicaciones</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditItem(null); }}
          data-testid="button-create-content"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nueva publicación
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilterCategory("")} data-testid="filter-all" className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${!filterCategory ? "bg-primary/15 border-primary/30 text-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}>
          Todas
        </button>
        {CATEGORIES.slice(0, 6).map((c) => (
          <button key={c} onClick={() => setFilterCategory(filterCategory === c ? "" : c)} data-testid={`filter-${c.toLowerCase()}`} className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${filterCategory === c ? "bg-primary/15 border-primary/30 text-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Form modal */}
      {(showForm || editItem) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-2xl slide-in">
            <h2 className="text-base font-semibold text-foreground mb-5">
              {editItem ? "Editar publicación" : "Nueva publicación institucional"}
            </h2>
            <ContentForm
              initial={editItem ?? undefined}
              onSave={editItem ? handleEdit : handleCreate}
              onCancel={() => { setShowForm(false); setEditItem(null); }}
            />
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl slide-in">
            <h2 className="text-base font-semibold text-foreground mb-2">Eliminar publicación</h2>
            <p className="text-sm text-muted-foreground mb-5">Esta acción no se puede deshacer.</p>
            <div className="flex gap-2">
              <button onClick={() => handleDelete(deleteConfirm)} data-testid="button-confirm-delete-content" className="flex-1 px-4 py-2 rounded-lg bg-destructive hover:bg-destructive/90 text-destructive-foreground text-sm font-semibold transition-colors">Eliminar</button>
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2 rounded-lg bg-secondary border border-border text-sm font-medium transition-colors">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Content grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-border">
          <svg className="w-10 h-10 text-muted-foreground mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
          <p className="text-sm text-muted-foreground">No hay publicaciones</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const isExpanded = expanded === item.id;
            const colorClass = categoryColors[item.category] ?? "text-muted-foreground bg-secondary border-border";
            return (
              <div key={item.id} data-testid={`content-card-${item.id}`} className="card-hover rounded-xl border border-border bg-card overflow-hidden group">
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border flex-shrink-0 ${colorClass}`}>
                      {item.category}
                    </span>
                    <span className="text-[11px] text-muted-foreground flex-shrink-0">{formatDate(item.date)}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground leading-snug mb-2">{item.title}</h3>
                  <p className={`text-xs text-muted-foreground leading-relaxed transition-all ${isExpanded ? "" : "line-clamp-3"}`}>
                    {item.content}
                  </p>
                  <button
                    onClick={() => setExpanded(isExpanded ? null : item.id)}
                    data-testid={`button-expand-${item.id}`}
                    className="text-[11px] text-primary hover:underline mt-1.5 block"
                  >
                    {isExpanded ? "Ver menos" : "Ver más"}
                  </button>
                </div>
                <div className="flex items-center justify-between px-5 py-3 border-t border-border bg-black/10">
                  <span className="text-[10px] text-muted-foreground">Publicado {new Date(item.createdAt).toLocaleDateString("es-UY")}</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setEditItem(item)} data-testid={`button-edit-content-${item.id}`} className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button onClick={() => setDeleteConfirm(item.id)} data-testid={`button-delete-content-${item.id}`} className="p-1.5 rounded hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
