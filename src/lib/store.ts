export type TaskStatus = "pending" | "in_progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";
export type TaskCategory = "administrative" | "communication" | "digital_content" | "follow_up";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  createdAt: string;
  dueDate: string | null;
}

export interface TaskHistoryEntry {
  id: string;
  taskId: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface ContentItem {
  id: string;
  title: string;
  content: string;
  category: string;
  date: string;
  createdAt: string;
}

export interface Document {
  id: string;
  name: string;
  category: string;
  fileSize: string;
  fileType: string;
  uploadedAt: string;
}

export interface Notification {
  id: string;
  type: "task_due" | "task_created" | "task_completed" | "content_created" | "system";
  message: string;
  isRead: boolean;
  createdAt: string;
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function now(): string {
  return new Date().toISOString();
}

function get<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

function set<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function seed() {
  if (localStorage.getItem("siga_seeded")) return;

  const tasks: Task[] = [
    {
      id: uid(), title: "Informe mensual de gestión", description: "Elaborar el informe mensual de gestión administrativa para elevar a las autoridades departamentales.", status: "in_progress", priority: "high", category: "administrative", createdAt: new Date(Date.now() - 5 * 86400000).toISOString(), dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    },
    {
      id: uid(), title: "Campaña de salud preventiva", description: "Coordinar la campaña de vacunación y control sanitario en barrios periféricos del departamento.", status: "pending", priority: "high", category: "communication", createdAt: new Date(Date.now() - 3 * 86400000).toISOString(), dueDate: new Date(Date.now() + 86400000).toISOString(),
    },
    {
      id: uid(), title: "Actualización sitio web institucional", description: "Revisar y actualizar el contenido del sitio web oficial de la Intendencia de Salto.", status: "pending", priority: "medium", category: "digital_content", createdAt: new Date(Date.now() - 2 * 86400000).toISOString(), dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    },
    {
      id: uid(), title: "Seguimiento licitaciones viales", description: "Realizar seguimiento a las licitaciones de obras de pavimentación en el departamento.", status: "in_progress", priority: "medium", category: "follow_up", createdAt: new Date(Date.now() - 8 * 86400000).toISOString(), dueDate: new Date(Date.now() + 10 * 86400000).toISOString(),
    },
    {
      id: uid(), title: "Comunicado sobre cortes de agua", description: "Redactar y difundir comunicado oficial sobre el cronograma de cortes de agua planificados.", status: "completed", priority: "high", category: "communication", createdAt: new Date(Date.now() - 4 * 86400000).toISOString(), dueDate: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: uid(), title: "Auditoría interna de recursos humanos", description: "Realizar auditoría de los contratos y situaciones de funcionarios municipales.", status: "pending", priority: "low", category: "administrative", createdAt: new Date(Date.now() - 86400000).toISOString(), dueDate: new Date(Date.now() + 15 * 86400000).toISOString(),
    },
    {
      id: uid(), title: "Nota de prensa apertura parque", description: "Redactar nota de prensa para la inauguración del parque recreativo en el barrio Norte.", status: "completed", priority: "medium", category: "digital_content", createdAt: new Date(Date.now() - 6 * 86400000).toISOString(), dueDate: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: uid(), title: "Protocolo de atención ciudadana", description: "Actualizar el protocolo de atención al ciudadano en las oficinas municipales.", status: "pending", priority: "medium", category: "administrative", createdAt: now(), dueDate: new Date(Date.now() + 5 * 86400000).toISOString(),
    },
  ];

  const taskHistory: TaskHistoryEntry[] = tasks.flatMap((t) => {
    const entries: TaskHistoryEntry[] = [
      { id: uid(), taskId: t.id, action: "created", details: `Tarea "${t.title}" creada`, timestamp: t.createdAt },
    ];
    if (t.status === "in_progress") {
      entries.push({ id: uid(), taskId: t.id, action: "edited", details: `Estado cambiado a "En progreso"`, timestamp: new Date(new Date(t.createdAt).getTime() + 3600000).toISOString() });
    }
    if (t.status === "completed") {
      entries.push({ id: uid(), taskId: t.id, action: "edited", details: `Estado cambiado a "En progreso"`, timestamp: new Date(new Date(t.createdAt).getTime() + 3600000).toISOString() });
      entries.push({ id: uid(), taskId: t.id, action: "completed", details: `Tarea marcada como completada`, timestamp: new Date(new Date(t.createdAt).getTime() + 7200000).toISOString() });
    }
    return entries;
  });

  const content: ContentItem[] = [
    { id: uid(), title: "Programa de Obras de Pavimentación 2024", content: "La Intendencia de Salto informa que durante el presente ejercicio presupuestal se ejecutarán obras de pavimentación en 15 arterias del departamento. Las intervenciones incluyen bacheo profundo, repavimentación y mejoras en el sistema de drenaje pluvial. Se priorizarán las zonas con mayor deterioro y densidad poblacional.", category: "Infraestructura", date: new Date(Date.now() - 3 * 86400000).toISOString(), createdAt: new Date(Date.now() - 3 * 86400000).toISOString() },
    { id: uid(), title: "Convocatoria: Presupuesto Participativo 2024", content: "Se convoca a todos los vecinos y vecinas del departamento a participar de las asambleas del Presupuesto Participativo 2024. Este mecanismo de democracia directa permite que la ciudadanía decida sobre la inversión de fondos municipales en proyectos para sus barrios.", category: "Participación Ciudadana", date: new Date(Date.now() - 5 * 86400000).toISOString(), createdAt: new Date(Date.now() - 5 * 86400000).toISOString() },
    { id: uid(), title: "Campaña Verano Saludable", content: "En el marco de la temporada estival, la Dirección de Salud Pública de la Intendencia lanza la campaña 'Verano Saludable' con el objetivo de promover hábitos de vida saludable, prevenir accidentes acuáticos y concientizar sobre el uso responsable de espacios públicos.", category: "Salud", date: new Date(Date.now() - 7 * 86400000).toISOString(), createdAt: new Date(Date.now() - 7 * 86400000).toISOString() },
    { id: uid(), title: "Apertura de nueva oficina de trámites municipales", content: "A partir del próximo lunes, estará operativa la nueva oficina de atención ciudadana ubicada en el barrio Jardines del Norte. El espacio contará con atención personalizada para todos los trámites municipales, ventanilla única digital y sala de espera accesible.", category: "Servicios", date: new Date(Date.now() - 2 * 86400000).toISOString(), createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
    { id: uid(), title: "Resultado: Licitación servicios de limpieza", content: "Se comunica el resultado del proceso licitatorio para la contratación de servicios de limpieza y mantenimiento de espacios públicos del departamento. La empresa adjudicataria es Servicios Ambientales del Norte S.A., quien iniciará sus tareas el próximo 1° de abril.", category: "Administración", date: new Date(Date.now() - 86400000).toISOString(), createdAt: new Date(Date.now() - 86400000).toISOString() },
  ];

  const documents: Document[] = [
    { id: uid(), name: "Informe Gestión Q1 2024.pdf", category: "Informes", fileSize: "2.4 MB", fileType: "pdf", uploadedAt: new Date(Date.now() - 4 * 86400000).toISOString() },
    { id: uid(), name: "Pliego licitación pavimentación.docx", category: "Licitaciones", fileSize: "1.1 MB", fileType: "docx", uploadedAt: new Date(Date.now() - 8 * 86400000).toISOString() },
    { id: uid(), name: "Planilla RRHH Marzo 2024.xlsx", category: "Recursos Humanos", fileSize: "840 KB", fileType: "xlsx", uploadedAt: new Date(Date.now() - 2 * 86400000).toISOString() },
    { id: uid(), name: "Protocolo atención ciudadana v3.pdf", category: "Protocolos", fileSize: "560 KB", fileType: "pdf", uploadedAt: new Date(Date.now() - 86400000).toISOString() },
    { id: uid(), name: "Mapa departamental obras.png", category: "Mapas", fileSize: "3.2 MB", fileType: "png", uploadedAt: new Date(Date.now() - 6 * 86400000).toISOString() },
    { id: uid(), name: "Acta sesión 12-03-2024.pdf", category: "Actas", fileSize: "420 KB", fileType: "pdf", uploadedAt: new Date(Date.now() - 10 * 86400000).toISOString() },
  ];

  const notifications: Notification[] = [
    { id: uid(), type: "task_due", message: "Tarea \"Campaña de salud preventiva\" vence mañana", isRead: false, createdAt: now() },
    { id: uid(), type: "task_created", message: "Nueva tarea creada: \"Protocolo de atención ciudadana\"", isRead: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: uid(), type: "task_completed", message: "Tarea completada: \"Comunicado sobre cortes de agua\"", isRead: false, createdAt: new Date(Date.now() - 2 * 3600000).toISOString() },
    { id: uid(), type: "content_created", message: "Nuevo contenido publicado: \"Resultado: Licitación servicios de limpieza\"", isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: uid(), type: "system", message: "Sistema SIGA actualizado a versión 2.1.0", isRead: true, createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  ];

  set("siga_tasks", tasks);
  set("siga_task_history", taskHistory);
  set("siga_content", content);
  set("siga_documents", documents);
  set("siga_notifications", notifications);
  localStorage.setItem("siga_seeded", "1");
}

seed();

export const store = {
  // Tasks
  getTasks(): Task[] { return get<Task>("siga_tasks"); },
  getTask(id: string): Task | undefined { return this.getTasks().find((t) => t.id === id); },
  createTask(input: Omit<Task, "id" | "createdAt">): Task {
    const task: Task = { ...input, id: uid(), createdAt: now() };
    const tasks = this.getTasks();
    set("siga_tasks", [task, ...tasks]);
    this.addHistory(task.id, "created", `Tarea "${task.title}" creada`);
    this.addNotification("task_created", `Nueva tarea creada: "${task.title}"`);
    return task;
  },
  updateTask(id: string, updates: Partial<Task>): Task | null {
    const tasks = this.getTasks();
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const old = tasks[idx];
    const updated = { ...old, ...updates };
    tasks[idx] = updated;
    set("siga_tasks", tasks);

    const changes: string[] = [];
    if (updates.status && updates.status !== old.status) changes.push(`Estado: "${old.status}" → "${updates.status}"`);
    if (updates.priority && updates.priority !== old.priority) changes.push(`Prioridad cambiada a "${updates.priority}"`);
    if (updates.title && updates.title !== old.title) changes.push("Título actualizado");
    if (updates.category && updates.category !== old.category) changes.push("Categoría actualizada");

    const action = updates.status === "completed" ? "completed" : "edited";
    this.addHistory(id, action, changes.length > 0 ? changes.join(", ") : "Detalles de tarea actualizados");

    if (updates.status === "completed") {
      this.addNotification("task_completed", `Tarea completada: "${updated.title}"`);
    }
    return updated;
  },
  deleteTask(id: string): void {
    set("siga_tasks", this.getTasks().filter((t) => t.id !== id));
    set("siga_task_history", this.getTaskHistory().filter((h) => h.taskId !== id));
  },

  // History
  getTaskHistory(taskId?: string): TaskHistoryEntry[] {
    const all = get<TaskHistoryEntry>("siga_task_history");
    if (taskId) return all.filter((h) => h.taskId === taskId).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    return all;
  },
  addHistory(taskId: string, action: string, details: string): void {
    const entry: TaskHistoryEntry = { id: uid(), taskId, action, details, timestamp: now() };
    const all = get<TaskHistoryEntry>("siga_task_history");
    set("siga_task_history", [entry, ...all]);
  },

  // Content
  getContent(): ContentItem[] { return get<ContentItem>("siga_content"); },
  createContent(input: Omit<ContentItem, "id" | "createdAt">): ContentItem {
    const item: ContentItem = { ...input, id: uid(), createdAt: now() };
    set("siga_content", [item, ...this.getContent()]);
    this.addNotification("content_created", `Nuevo contenido publicado: "${item.title}"`);
    return item;
  },
  updateContent(id: string, input: Partial<ContentItem>): ContentItem | null {
    const all = this.getContent();
    const idx = all.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...input };
    set("siga_content", all);
    return all[idx];
  },
  deleteContent(id: string): void {
    set("siga_content", this.getContent().filter((c) => c.id !== id));
  },

  // Documents
  getDocuments(): Document[] { return get<Document>("siga_documents"); },
  addDocument(input: Omit<Document, "id" | "uploadedAt">): Document {
    const doc: Document = { ...input, id: uid(), uploadedAt: now() };
    set("siga_documents", [doc, ...this.getDocuments()]);
    return doc;
  },
  deleteDocument(id: string): void {
    set("siga_documents", this.getDocuments().filter((d) => d.id !== id));
  },

  // Notifications
  getNotifications(): Notification[] { return get<Notification>("siga_notifications"); },
  addNotification(type: Notification["type"], message: string): void {
    const n: Notification = { id: uid(), type, message, isRead: false, createdAt: now() };
    set("siga_notifications", [n, ...this.getNotifications()]);
  },
  markRead(id: string): void {
    const all = this.getNotifications();
    const idx = all.findIndex((n) => n.id === id);
    if (idx !== -1) { all[idx].isRead = true; set("siga_notifications", all); }
  },
  markAllRead(): void {
    const all = this.getNotifications().map((n) => ({ ...n, isRead: true }));
    set("siga_notifications", all);
  },

  // Dashboard
  getSummary() {
    const tasks = this.getTasks();
    const pending = tasks.filter((t) => t.status === "pending").length;
    const inProgress = tasks.filter((t) => t.status === "in_progress").length;
    const completed = tasks.filter((t) => t.status === "completed").length;
    const urgent = tasks.filter((t) => t.priority === "high" && t.status !== "completed").length;
    const dueSoon = tasks.filter((t) => {
      if (!t.dueDate || t.status === "completed") return false;
      const diff = new Date(t.dueDate).getTime() - Date.now();
      return diff > 0 && diff < 3 * 86400000;
    }).length;
    return {
      total: tasks.length, pending, inProgress, completed, urgent, dueSoon,
      documents: this.getDocuments().length,
      content: this.getContent().length,
      unreadNotifications: this.getNotifications().filter((n) => !n.isRead).length,
    };
  },
};
