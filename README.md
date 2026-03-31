# SIGA — Sistema Integral de Gestión Administrativa
### Intendencia Departamental de Salto · Uruguay

SIGA es una aplicación web de gestión administrativa construida con React y Vite.
Funciona completamente en el navegador usando `localStorage` como capa de persistencia
— sin base de datos ni backend requeridos.

---

## Requisitos previos

- **Node.js** 18 o superior → https://nodejs.org
- **npm** 9 o superior (incluido con Node.js)

---

## Instalación y ejecución local

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo
npm run dev
```

El servidor estará disponible en: **http://localhost:5173**

---

## Compilar para producción

```bash
npm run build
```

Los archivos compilados quedarán en la carpeta `dist/`.
Para previsualizar la compilación:

```bash
npm run preview
```

---

## Despliegue en Vercel

1. Instala el CLI de Vercel:
   ```bash
   npm install -g vercel
   ```

2. Ejecuta:
   ```bash
   vercel
   ```

3. Sigue las instrucciones del asistente. Vercel detectará automáticamente Vite.

**Alternativa (sin CLI):**
- Crea una cuenta en https://vercel.com
- Conecta tu repositorio Git (GitHub / GitLab)
- Vercel construirá y desplegará automáticamente

---

## Despliegue en Netlify

1. Instala el CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Construye y despliega:
   ```bash
   npm run build
   netlify deploy --prod --dir dist
   ```

---

## Estructura del proyecto

```
siga/
├── index.html               # Punto de entrada HTML
├── package.json             # Dependencias y scripts
├── vite.config.ts           # Configuración de Vite
├── tsconfig.json            # Configuración TypeScript
└── src/
    ├── main.tsx             # Punto de entrada React
    ├── App.tsx              # Enrutador principal
    ├── index.css            # Estilos globales y variables de tema
    ├── components/
    │   └── Layout.tsx       # Sidebar y estructura de navegación
    ├── lib/
    │   ├── store.ts         # Capa de datos con localStorage + seed data
    │   └── utils.ts         # Utilidades (cn, etc.)
    └── pages/
        ├── Dashboard.tsx    # Resumen ejecutivo y estadísticas
        ├── Tasks.tsx        # Gestión completa de tareas
        ├── TaskDetail.tsx   # Detalle de tarea con historial de cambios
        ├── Content.tsx      # Contenido institucional
        ├── Documents.tsx    # Gestión de documentos
        ├── AITools.tsx      # Asistente de escritura con IA
        └── Notifications.tsx # Centro de notificaciones
```

---

## Tecnologías utilizadas

| Tecnología | Versión | Uso |
|---|---|---|
| React | 19 | Interfaz de usuario |
| TypeScript | 5.7 | Tipado estático |
| Vite | 6 | Bundler y servidor de desarrollo |
| Tailwind CSS | 4 | Estilos |
| Wouter | 3 | Enrutamiento |
| localStorage | — | Persistencia de datos |

---

## Funcionalidades

- **Dashboard** — Estadísticas de tareas, progreso global, actividad reciente
- **Gestión de Tareas** — CRUD completo, filtros, prioridades, vencimientos
- **Detalle de Tarea** — Historial de cambios, transiciones de estado
- **Contenido Institucional** — Publicaciones con categorías
- **Gestión de Documentos** — Registro de archivos con tipos y categorías
- **Asistente de IA** — Generador, mejorador y resumidor de textos (simulado)
- **Notificaciones** — Avisos con estado leído/no leído

---

## Notas

- Al abrir la aplicación por primera vez se carga automáticamente **datos de ejemplo** (seed data)
- Todos los datos se almacenan en el `localStorage` del navegador
- Para limpiar todos los datos: abre DevTools → Application → Local Storage → Clear all

---

*Desarrollado para Intendencia Departamental de Salto · Uruguay*
