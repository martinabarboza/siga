import { useState, useEffect } from "react";
import { store, type Notification } from "@/lib/store";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "ahora";
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h}h`;
  return `hace ${Math.floor(h / 24)}d`;
}

function notifIcon(type: Notification["type"]) {
  if (type === "task_due") return { d: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
  if (type === "task_created") return { d: "M12 4v16m8-8H4", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" };
  if (type === "task_completed") return { d: "M5 13l4 4L19 7", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
  if (type === "content_created") return { d: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" };
  return { d: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z", color: "text-slate-400 bg-slate-500/10 border-slate-500/20" };
}

function typeLabel(type: Notification["type"]) {
  if (type === "task_due") return "Vencimiento";
  if (type === "task_created") return "Nueva tarea";
  if (type === "task_completed") return "Completada";
  if (type === "content_created") return "Contenido";
  return "Sistema";
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  function load() { setNotifications(store.getNotifications()); }
  useEffect(() => { load(); }, []);

  const filtered = showUnreadOnly ? notifications.filter((n) => !n.isRead) : notifications;
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  function handleMarkRead(id: string) {
    store.markRead(id);
    load();
  }

  function handleMarkAllRead() {
    store.markAllRead();
    load();
  }

  return (
    <div className="p-6 space-y-5 fade-in max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-foreground">Notificaciones</h1>
            {unreadCount > 0 && (
              <span className="flex items-center justify-center min-w-[22px] h-[22px] px-1 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                {unreadCount}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{notifications.length} total · {unreadCount} sin leer</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowUnreadOnly(!showUnreadOnly)}
            data-testid="button-filter-unread"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
              showUnreadOnly ? "bg-primary/15 border-primary/30 text-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            Sin leer
          </button>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              data-testid="button-mark-all-read"
              className="px-3 py-1.5 rounded-lg text-sm font-medium border border-border bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              Marcar todas
            </button>
          )}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-border">
          <svg className="w-10 h-10 text-muted-foreground mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <p className="text-sm text-muted-foreground">
            {showUnreadOnly ? "No hay notificaciones sin leer" : "No hay notificaciones"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((notif) => {
            const { d, color } = notifIcon(notif.type);
            return (
              <div
                key={notif.id}
                data-testid={`notification-${notif.id}`}
                className={`flex items-start gap-4 px-5 py-4 rounded-xl border transition-all duration-150 ${
                  notif.isRead
                    ? "border-border bg-card opacity-60 hover:opacity-80"
                    : "border-border bg-card border-l-2 border-l-primary"
                }`}
              >
                <div className={`flex-shrink-0 w-9 h-9 rounded-full border flex items-center justify-center ${color}`}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${color}`}>{typeLabel(notif.type)}</span>
                        {!notif.isRead && (
                          <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-foreground">{notif.message}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{timeAgo(notif.createdAt)}</p>
                    </div>
                    {!notif.isRead && (
                      <button
                        onClick={() => handleMarkRead(notif.id)}
                        data-testid={`button-mark-read-${notif.id}`}
                        className="flex-shrink-0 text-xs text-primary hover:underline px-2 py-1 rounded hover:bg-primary/10 transition-colors"
                      >
                        Marcar como leída
                      </button>
                    )}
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
