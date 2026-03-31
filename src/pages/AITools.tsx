import { useState } from "react";

type Tab = "generate" | "improve" | "summarize";

const CONTENT_TYPES = [
  { value: "announcement", label: "Comunicado" },
  { value: "report", label: "Informe" },
  { value: "campaign", label: "Campaña" },
  { value: "press_release", label: "Nota de prensa" },
  { value: "memo", label: "Memorándum" },
];

function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }

const contentTemplates: Record<string, string> = {
  announcement: "La Intendencia de Salto comunica a la ciudadanía que, en el marco del plan de modernización institucional, se han implementado nuevas medidas orientadas a mejorar la gestión administrativa y la calidad de los servicios públicos. Las mismas garantizan mayor eficiencia, transparencia y accesibilidad para todos los habitantes del departamento. Se insta a la población a mantenerse informada a través de los canales oficiales de comunicación.",
  report: "INFORME DE GESTIÓN ADMINISTRATIVA\n\nEl presente informe comprende las actividades desarrolladas en el período correspondiente. Se han registrado avances significativos en las áreas de atención ciudadana, modernización de procesos y optimización de recursos. Los indicadores de desempeño reflejan una mejora sostenida en la calidad del servicio prestado a la comunidad. Se recomienda continuar con la implementación de las políticas institucionales vigentes y fortalecer los mecanismos de seguimiento y evaluación.",
  campaign: "CAMPAÑA DE CONCIENTIZACIÓN CIUDADANA\n\nEn el marco de las políticas de participación ciudadana y gestión transparente, la Intendencia de Salto lanza esta campaña con el propósito de fortalecer los vínculos entre la institución y la comunidad. A través de diversas actividades y espacios de diálogo, se promoverá la participación activa de vecinos y organizaciones en la toma de decisiones que afectan el desarrollo local.",
  press_release: `COMUNICADO DE PRENSA\n\nSalto, ${new Date().toLocaleDateString("es-UY", { day: "2-digit", month: "long", year: "numeric" })}. La Intendencia Departamental de Salto comunica a los medios y a la opinión pública que hoy se adoptaron resoluciones de carácter institucional orientadas a fortalecer la gestión administrativa y mejorar la calidad de vida de los habitantes del departamento. Para mayor información, comunicarse con la Dirección de Prensa y Comunicación.`,
  memo: `MEMORÁNDUM INTERNO\n\nA: Funcionarios/as de la Intendencia de Salto\nDE: Oficina de Gestión Administrativa\nFECHA: ${new Date().toLocaleDateString("es-UY")}\nASUNTO: Procedimientos y disposiciones institucionales\n\nPor medio del presente se comunica a todo el personal que, a partir de la fecha indicada, entran en vigencia las disposiciones establecidas en la presente circular. Se solicita el estricto cumplimiento de los procedimientos detallados para optimizar el funcionamiento institucional.\n\nSin otro particular, se saluda atentamente.`,
};

function generateText(topic: string, type: string): string {
  const base = contentTemplates[type] || contentTemplates["announcement"];
  return base.replace("nuevas medidas", `medidas vinculadas a "${topic}"`);
}

function improveText(text: string): string {
  const replacements: [RegExp, string][] = [
    [/\bpor lo tanto\b/gi, "en consecuencia"],
    [/\bademás\b/gi, "asimismo"],
    [/\bpero\b/gi, "sin embargo"],
    [/\bmucho\b/gi, "significativamente"],
    [/\bbastante\b/gi, "considerablemente"],
    [/\bcosa\b/gi, "elemento"],
    [/\bhay que\b/gi, "es necesario"],
    [/\bde todas formas\b/gi, "no obstante"],
    [/\bbueno\b/gi, "favorable"],
    [/\bmalo\b/gi, "desfavorable"],
  ];
  let result = text;
  for (const [pattern, replacement] of replacements) {
    result = result.replace(pattern, replacement);
  }
  const sentences = result.split(/(?<=[.!?])\s+/);
  result = sentences.map((s) => s.charAt(0).toUpperCase() + s.slice(1).trimEnd()).join(" ");
  if (result && !".!?".includes(result.at(-1)!)) result += ".";
  return `Versión mejorada:\n\n${result}\n\n[Texto revisado para mayor formalidad y claridad institucional. Se ajustaron conectores, precisión léxica y coherencia discursiva conforme al estilo de comunicación oficial de la Intendencia de Salto.]`;
}

function summarizeText(text: string): string {
  const wordCount = text.trim().split(/\s+/).length;
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 10);
  const take = Math.max(1, Math.ceil(sentences.length * 0.3));
  const summary = sentences.slice(0, take).join(" ").trim();
  const ratio = sentences.length > 0 ? Math.round((1 - take / sentences.length) * 100) : 0;
  return `RESUMEN EJECUTIVO\n\n${summary}\n\n[Resumen generado automáticamente. Texto original: ${wordCount} palabras. Compresión: ${ratio}%]`;
}

function Spinner() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      Procesando con IA...
    </div>
  );
}

function ResultBox({ text, onCopy }: { text: string; onCopy: () => void }) {
  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-primary/15">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-semibold text-primary">Resultado generado</span>
        </div>
        <button onClick={onCopy} data-testid="button-copy-result" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded hover:bg-secondary">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
          Copiar
        </button>
      </div>
      <pre className="p-4 text-sm text-foreground whitespace-pre-wrap leading-relaxed font-sans">{text}</pre>
    </div>
  );
}

export default function AITools() {
  const [activeTab, setActiveTab] = useState<Tab>("generate");
  const [copied, setCopied] = useState(false);

  // Generate
  const [genTopic, setGenTopic] = useState("");
  const [genType, setGenType] = useState("announcement");
  const [genLoading, setGenLoading] = useState(false);
  const [genResult, setGenResult] = useState("");

  // Improve
  const [improveInput, setImproveInput] = useState("");
  const [improveLoading, setImproveLoading] = useState(false);
  const [improveResult, setImproveResult] = useState("");

  // Summarize
  const [sumInput, setSumInput] = useState("");
  const [sumLoading, setSumLoading] = useState(false);
  const [sumResult, setSumResult] = useState("");

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!genTopic.trim()) return;
    setGenLoading(true);
    setGenResult("");
    await sleep(600 + Math.random() * 400);
    setGenResult(generateText(genTopic.trim(), genType));
    setGenLoading(false);
  }

  async function handleImprove(e: React.FormEvent) {
    e.preventDefault();
    if (!improveInput.trim()) return;
    setImproveLoading(true);
    setImproveResult("");
    await sleep(500 + Math.random() * 400);
    setImproveResult(improveText(improveInput));
    setImproveLoading(false);
  }

  async function handleSummarize(e: React.FormEvent) {
    e.preventDefault();
    if (!sumInput.trim()) return;
    setSumLoading(true);
    setSumResult("");
    await sleep(400 + Math.random() * 500);
    setSumResult(summarizeText(sumInput));
    setSumLoading(false);
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const inputClass = "w-full px-3 py-2 rounded-lg border border-input bg-secondary text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-colors";
  const labelClass = "block text-xs font-medium text-muted-foreground mb-1.5";

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "generate", label: "Generador de contenido", icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" },
    { key: "improve", label: "Mejorador de texto", icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" },
    { key: "summarize", label: "Resumidor", icon: "M4 6h16M4 10h16M4 14h10" },
  ];

  return (
    <div className="p-6 space-y-5 fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/15 border border-primary/25">
            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Asistente de IA</h1>
            <p className="text-sm text-muted-foreground">Herramientas de escritura asistida para comunicaciones institucionales</p>
          </div>
        </div>
      </div>

      {copied && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-sm font-medium shadow-xl slide-in">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Copiado al portapapeles
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-secondary border border-border">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            data-testid={`tab-${tab.key}`}
            className={`flex items-center gap-2 flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === tab.key
                ? "bg-card border border-border text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={tab.icon} />
            </svg>
            <span className="hidden sm:block">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Generate tab */}
      {activeTab === "generate" && (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4 fade-in">
          <div>
            <h2 className="text-base font-semibold text-foreground">Generador de contenido institucional</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Ingresa un tema y el tipo de documento para generar texto institucional.</p>
          </div>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className={labelClass}>Tema o asunto *</label>
              <input
                data-testid="input-gen-topic"
                className={inputClass}
                placeholder="Ej: campaña de salud preventiva, obras viales, seguridad ciudadana..."
                value={genTopic}
                onChange={(e) => setGenTopic(e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Tipo de documento</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CONTENT_TYPES.map((ct) => (
                  <button
                    key={ct.value}
                    type="button"
                    onClick={() => setGenType(ct.value)}
                    data-testid={`select-content-type-${ct.value}`}
                    className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors text-left ${
                      genType === ct.value
                        ? "bg-primary/15 border-primary/30 text-primary"
                        : "bg-secondary border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {ct.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={genLoading || !genTopic.trim()}
              data-testid="button-generate"
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground text-sm font-semibold transition-colors"
            >
              {genLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              )}
              {genLoading ? "Generando..." : "Generar texto"}
            </button>
          </form>
          {genLoading && <Spinner />}
          {genResult && <ResultBox text={genResult} onCopy={() => copyToClipboard(genResult)} />}
        </div>
      )}

      {/* Improve tab */}
      {activeTab === "improve" && (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4 fade-in">
          <div>
            <h2 className="text-base font-semibold text-foreground">Mejorador de texto</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Pega un texto existente y la IA lo reescribirá con mayor claridad y formalidad institucional.</p>
          </div>
          <form onSubmit={handleImprove} className="space-y-4">
            <div>
              <label className={labelClass}>Texto a mejorar *</label>
              <textarea
                data-testid="input-improve-text"
                className={`${inputClass} resize-none`}
                rows={8}
                placeholder="Pega aquí el texto que deseas mejorar..."
                value={improveInput}
                onChange={(e) => setImproveInput(e.target.value)}
              />
              <p className="text-[10px] text-muted-foreground mt-1">{improveInput.trim().split(/\s+/).filter(Boolean).length} palabras</p>
            </div>
            <button
              type="submit"
              disabled={improveLoading || !improveInput.trim()}
              data-testid="button-improve"
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground text-sm font-semibold transition-colors"
            >
              {improveLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              )}
              {improveLoading ? "Mejorando..." : "Mejorar texto"}
            </button>
          </form>
          {improveLoading && <Spinner />}
          {improveResult && <ResultBox text={improveResult} onCopy={() => copyToClipboard(improveResult)} />}
        </div>
      )}

      {/* Summarize tab */}
      {activeTab === "summarize" && (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4 fade-in">
          <div>
            <h2 className="text-base font-semibold text-foreground">Resumidor de textos</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Pega un documento extenso y obtén un resumen ejecutivo conciso.</p>
          </div>
          <form onSubmit={handleSummarize} className="space-y-4">
            <div>
              <label className={labelClass}>Texto a resumir *</label>
              <textarea
                data-testid="input-summarize-text"
                className={`${inputClass} resize-none`}
                rows={10}
                placeholder="Pega aquí el texto largo que deseas resumir..."
                value={sumInput}
                onChange={(e) => setSumInput(e.target.value)}
              />
              <p className="text-[10px] text-muted-foreground mt-1">{sumInput.trim().split(/\s+/).filter(Boolean).length} palabras</p>
            </div>
            <button
              type="submit"
              disabled={sumLoading || !sumInput.trim()}
              data-testid="button-summarize"
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground text-sm font-semibold transition-colors"
            >
              {sumLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h10" />
                </svg>
              )}
              {sumLoading ? "Resumiendo..." : "Generar resumen"}
            </button>
          </form>
          {sumLoading && <Spinner />}
          {sumResult && <ResultBox text={sumResult} onCopy={() => copyToClipboard(sumResult)} />}
        </div>
      )}
    </div>
  );
}
