import { useState, useEffect } from "react";
import { store, type Document } from "@/lib/store";

const CATEGORIES = ["Informes", "Licitaciones", "Recursos Humanos", "Protocolos", "Mapas", "Actas", "Resoluciones", "Otro"];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-UY", { day: "2-digit", month: "short", year: "numeric" });
}

function fileIcon(type: string) {
  const t = type.toLowerCase();
  if (t === "pdf") return { d: "M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z", color: "text-red-400 bg-red-500/10 border-red-500/20" };
  if (t === "docx" || t === "doc") return { d: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" };
  if (t === "xlsx" || t === "xls") return { d: "M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
  if (t === "png" || t === "jpg" || t === "jpeg") return { d: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
  return { d: "M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z", color: "text-muted-foreground bg-secondary border-border" };
}

export default function Documents() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [filterCategory, setFilterCategory] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Upload form state
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [fileType, setFileType] = useState("pdf");
  const [uploadError, setUploadError] = useState("");

  function load() { setDocs(store.getDocuments()); }
  useEffect(() => { load(); }, []);

  const filtered = filterCategory ? docs.filter((d) => d.category === filterCategory) : docs;

  function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setUploadError("El nombre es obligatorio"); return; }
    const sizes = ["120 KB", "340 KB", "580 KB", "1.1 MB", "2.3 MB", "4.5 MB"];
    const size = sizes[Math.floor(Math.random() * sizes.length)];
    store.addDocument({ name: name.trim(), category, fileSize: size, fileType });
    load();
    setShowUpload(false);
    setName("");
    setUploadError("");
  }

  const inputClass = "w-full px-3 py-2 rounded-lg border border-input bg-secondary text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40";
  const labelClass = "block text-xs font-medium text-muted-foreground mb-1.5";

  return (
    <div className="p-6 space-y-5 fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestión de Documentos</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{filtered.length} documento{filtered.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          data-testid="button-upload-document"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          Subir documento
        </button>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilterCategory("")} data-testid="doc-filter-all" className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${!filterCategory ? "bg-primary/15 border-primary/30 text-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}>
          Todos
        </button>
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => setFilterCategory(filterCategory === c ? "" : c)} data-testid={`doc-filter-${c.toLowerCase()}`} className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${filterCategory === c ? "bg-primary/15 border-primary/30 text-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Upload modal */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl slide-in">
            <h2 className="text-base font-semibold text-foreground mb-5">Subir documento</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              {uploadError && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{uploadError}</p>}
              <div>
                <label className={labelClass}>Nombre del archivo *</label>
                <input data-testid="input-doc-name" className={inputClass} placeholder="nombre_del_archivo.pdf" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Tipo de archivo</label>
                  <select data-testid="select-doc-type" className={inputClass} value={fileType} onChange={(e) => setFileType(e.target.value)}>
                    {["pdf", "docx", "xlsx", "png", "jpg", "csv", "txt"].map((t) => <option key={t} value={t}>.{t.toUpperCase()}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Categoría</label>
                  <select data-testid="select-doc-category" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              {/* Simulated upload area */}
              <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
                <svg className="w-8 h-8 text-muted-foreground mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <p className="text-xs text-muted-foreground">Arrastra archivos aquí o haz clic para seleccionar</p>
                <p className="text-[10px] text-muted-foreground/60 mt-1">Simulado — el nombre de archivo se registra en el sistema</p>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" data-testid="button-confirm-upload" className="flex-1 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold transition-colors">Registrar documento</button>
                <button type="button" onClick={() => { setShowUpload(false); setUploadError(""); setName(""); }} data-testid="button-cancel-upload" className="px-4 py-2 rounded-lg bg-secondary border border-border text-sm font-medium transition-colors">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl slide-in">
            <h2 className="text-base font-semibold text-foreground mb-2">Eliminar documento</h2>
            <p className="text-sm text-muted-foreground mb-5">Esta acción no se puede deshacer.</p>
            <div className="flex gap-2">
              <button onClick={() => { store.deleteDocument(deleteConfirm); load(); setDeleteConfirm(null); }} data-testid="button-confirm-delete-doc" className="flex-1 px-4 py-2 rounded-lg bg-destructive hover:bg-destructive/90 text-destructive-foreground text-sm font-semibold transition-colors">Eliminar</button>
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2 rounded-lg bg-secondary border border-border text-sm font-medium transition-colors">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Documents table */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-border">
          <svg className="w-10 h-10 text-muted-foreground mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <p className="text-sm text-muted-foreground">No hay documentos</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-4 px-5 py-3 border-b border-border text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            <span>Tipo</span>
            <span>Nombre</span>
            <span className="hidden md:block">Categoría</span>
            <span className="hidden sm:block">Tamaño</span>
            <span>Acciones</span>
          </div>
          <div className="divide-y divide-border">
            {filtered.map((doc) => {
              const { d, color } = fileIcon(doc.fileType);
              return (
                <div key={doc.id} data-testid={`doc-row-${doc.id}`} className="grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-4 px-5 py-3.5 hover:bg-secondary/20 transition-colors group">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-lg border flex-shrink-0 ${color}`}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={d} />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                    <p className="text-[11px] text-muted-foreground">{formatDate(doc.uploadedAt)}</p>
                  </div>
                  <span className="hidden md:block text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded border border-border whitespace-nowrap">{doc.category}</span>
                  <span className="hidden sm:block text-xs text-muted-foreground whitespace-nowrap">{doc.fileSize}</span>
                  <button onClick={() => setDeleteConfirm(doc.id)} data-testid={`button-delete-doc-${doc.id}`} className="p-1.5 rounded hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
