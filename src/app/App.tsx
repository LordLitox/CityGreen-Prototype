import { useState } from "react";
import {
  Bell, QrCode, Calendar, Home, Leaf, AlertTriangle,
  CheckCircle, XCircle, MapPin, Search, Plus, Edit,
  Camera, Send, Shield, Clock, Users, ChevronRight,
  X, Check, Droplets, ArrowLeft, Filter, BarChart2,
  Package, Globe, Zap, WifiOff, Sprout,
} from "lucide-react";

type Role = "volunteer" | "coordinator";
type Screen = "home" | "calendar" | "catalogue" | "reports";

// ─── DATA ────────────────────────────────────────────────────────────────────

const CALENDAR_DAYS: { d: number; status: string | null; label?: string }[] = [
  { d: 1, status: "done", label: "Riego" },
  { d: 2, status: null },
  { d: 3, status: "miss", label: "Limpieza" },
  { d: 4, status: null },
  { d: 5, status: "done", label: "Riego" },
  { d: 6, status: null },
  { d: 7, status: null },
  { d: 8, status: "done", label: "Siembra" },
  { d: 9, status: null },
  { d: 10, status: "done", label: "Riego" },
  { d: 11, status: null },
  { d: 12, status: "miss", label: "Poda" },
  { d: 13, status: null },
  { d: 14, status: null },
  { d: 15, status: "done", label: "Riego" },
  { d: 16, status: "done", label: "Limpieza" },
  { d: 17, status: null },
  { d: 18, status: "upcoming", label: "Riego de Hortalizas" },
  { d: 19, status: null },
  { d: 20, status: null },
  { d: 21, status: "open" },
  { d: 22, status: null },
  { d: 23, status: "open" },
  { d: 24, status: null },
  { d: 25, status: "open" },
  { d: 26, status: null },
  { d: 27, status: null },
  { d: 28, status: "open" },
  { d: 29, status: null },
  { d: 30, status: null },
];

const PLANTS = [
  {
    id: 1, name: "Tomate Cherry", scientific: "Solanum lycopersicum var. cerasiforme",
    soil: "Franco-arcilloso", water: "Alta", season: "Verano", emoji: "🍅",
    ph: "6.0–7.0", spacing: "40 cm", sun: "Pleno sol", days: 65, care: "Media",
    notes: "Requiere tutoraje. Riego constante para evitar pudrición apical del fruto.",
  },
  {
    id: 2, name: "Lechuga Hoja de Roble", scientific: "Lactuca sativa var. crispa",
    soil: "Franco", water: "Media", season: "Primavera", emoji: "🥬",
    ph: "6.0–7.0", spacing: "25 cm", sun: "Sol parcial", days: 45, care: "Baja",
    notes: "Ideal para macetas y contenedores. Evitar exposición directa al calor estival.",
  },
  {
    id: 3, name: "Albahaca Genovesa", scientific: "Ocimum basilicum",
    soil: "Arenoso", water: "Media", season: "Verano", emoji: "🌿",
    ph: "6.0–7.5", spacing: "20 cm", sun: "Pleno sol", days: 30, care: "Media",
    notes: "Pellizcar flores para prolongar la producción de hojas aromáticas.",
  },
  {
    id: 4, name: "Zanahoria Nantes", scientific: "Daucus carota subsp. sativus",
    soil: "Arenoso profundo", water: "Media", season: "Otoño", emoji: "🥕",
    ph: "6.0–7.0", spacing: "5 cm", sun: "Sol parcial", days: 75, care: "Baja",
    notes: "Suelo profundo sin piedras para obtener raíces rectas y uniformes.",
  },
  {
    id: 5, name: "Pimiento Dulce", scientific: "Capsicum annuum var. grossum",
    soil: "Franco", water: "Alta", season: "Verano", emoji: "🫑",
    ph: "6.0–6.8", spacing: "50 cm", sun: "Pleno sol", days: 80, care: "Alta",
    notes: "Proteger del viento. Fertilizar con potasio en la etapa de fructificación.",
  },
  {
    id: 6, name: "Menta Piperita", scientific: "Mentha × piperita",
    soil: "Franco húmedo", water: "Alta", season: "Primavera", emoji: "🌱",
    ph: "6.0–7.0", spacing: "30 cm", sun: "Sol parcial", days: 40, care: "Baja",
    notes: "Especie invasiva: mantener siempre en contenedor. Cosechar antes de la floración.",
  },
];

const GARDENS = [
  { id: 1, name: "Plaza Las Heras", zone: "Recoleta", volunteers: 24, plots: 12, status: "active", lat: "-34.5875", lng: "-58.3982" },
  { id: 2, name: "Parque Rivadavia", zone: "Caballito", volunteers: 18, plots: 8, status: "active", lat: "-34.6231", lng: "-58.4398" },
  { id: 3, name: "Jardín Palermo Norte", zone: "Palermo", volunteers: 31, plots: 16, status: "active", lat: "-34.5712", lng: "-58.4185" },
  { id: 4, name: "Huerta Boedo", zone: "Boedo", volunteers: 15, plots: 6, status: "maintenance", lat: "-34.6342", lng: "-58.4187" },
  { id: 5, name: "Verde Almagro", zone: "Almagro", volunteers: 22, plots: 10, status: "active", lat: "-34.6074", lng: "-58.4312" },
  { id: 6, name: "Eco Caballito Sur", zone: "Caballito", volunteers: 19, plots: 9, status: "active", lat: "-34.6198", lng: "-58.4543" },
];

const ANNOUNCEMENTS_HISTORY = [
  { id: 1, title: "Taller de Compostaje Avanzado", date: "14 Jun", priority: "info", reach: "129 voluntarios" },
  { id: 2, title: "Cierre temporal Huerta Boedo", date: "10 Jun", priority: "urgent", reach: "15 voluntarios" },
  { id: 3, title: "Nueva especie: Rúcula Silvestre disponible", date: "7 Jun", priority: "normal", reach: "Todo el sistema" },
];

// ─── UTILITY ─────────────────────────────────────────────────────────────────

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

// ─── LOGIN ───────────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: (r: Role) => void }) {
  const [selected, setSelected] = useState<Role>("volunteer");

  return (
    <div className="flex flex-col min-h-full bg-gradient-to-b from-[#E8F5E9] to-[#F7F5F0] px-6 pt-12 pb-8">
      <div className="flex flex-col items-center py-8">
        <div className="w-20 h-20 bg-[#4CAF50] rounded-3xl flex items-center justify-center shadow-lg mb-4">
          <Sprout size={40} color="white" strokeWidth={2} />
        </div>
        <h1 className="text-3xl font-bold text-[#1A1A1A]" style={{ fontFamily: "'Roboto Slab', serif" }}>
          CityGreen
        </h1>
        <p className="text-[#6D6D6D] text-base mt-1">Gestión de Huertos Urbanos — GCBA</p>
      </div>

      <p className="text-[#1A1A1A] font-semibold text-base mb-3">Seleccioná tu perfil:</p>

      <div className="flex flex-col gap-3">
        {([
          {
            role: "volunteer" as Role,
            label: "Vecino Voluntario",
            desc: "Gestión de turnos, herramientas y reportes de incidencias",
            icon: <Users size={22} />,
            activeColor: "#4CAF50",
          },
          {
            role: "coordinator" as Role,
            label: "Coordinador Municipal",
            desc: "Administración de jardines, avisos y catálogo botánico",
            icon: <BarChart2 size={22} />,
            activeColor: "#2E7D32",
          },
        ] as const).map((opt) => {
          const isActive = selected === opt.role;
          return (
            <button
              key={opt.role}
              onClick={() => setSelected(opt.role)}
              className={cn(
                "flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all",
                isActive
                  ? "border-[#4CAF50] bg-white shadow-sm"
                  : "border-[rgba(0,0,0,0.10)] bg-white/60"
              )}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: isActive ? opt.activeColor : "#EFEBE9", color: isActive ? "white" : "#795548" }}
              >
                {opt.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#1A1A1A] text-base">{opt.label}</p>
                <p className="text-[#6D6D6D] text-sm mt-0.5 leading-snug">{opt.desc}</p>
              </div>
              <div
                className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all",
                  isActive ? "bg-[#4CAF50] border-[#4CAF50]" : "border-[#BDBDBD]"
                )}
              >
                {isActive && <Check size={13} color="white" strokeWidth={3} />}
              </div>
            </button>
          );
        })}
      </div>

      <button
        onClick={() => onLogin(selected)}
        className="mt-6 w-full py-4 bg-[#4CAF50] text-white rounded-2xl font-bold text-lg shadow-md active:bg-[#388E3C] transition-colors"
      >
        Ingresar al Sistema
      </button>

      <div className="mt-auto pt-8 flex items-start justify-center gap-2 text-[#6D6D6D]">
        <Shield size={15} className="flex-shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-center">
          Datos cifrados en reposo mediante <strong>HTTPS y AES-256</strong>
          <br />
          Cumplimiento RNF02 — Seguridad de la Información
        </p>
      </div>
    </div>
  );
}

// ─── VOLUNTEER HOME ───────────────────────────────────────────────────────────

function VolunteerHome({
  onQR,
  onReport,
  onCalendar,
}: {
  onQR: () => void;
  onReport: () => void;
  onCalendar: () => void;
}) {
  const [showManual, setShowManual] = useState(false);
  const [toolId, setToolId] = useState("");

  const activity = [
    { icon: "✅", label: "Riego completado", time: "16 Jun · 09:00", detail: "Plaza Las Heras" },
    { icon: "🔧", label: "Herramienta prestada", time: "15 Jun · 14:30", detail: "Manguera extensible #003" },
    { icon: "⚠️", label: "Incidencia reportada", time: "12 Jun · 11:00", detail: "Plaga de pulgones – Parcela 4" },
  ];

  const weekSlice = CALENDAR_DAYS.slice(14, 21);

  return (
    <div className="flex-1 overflow-y-auto pb-4" style={{ scrollbarWidth: "none" }}>
      {/* Header */}
      <div className="bg-[#4CAF50] px-5 pt-10 pb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-white/25 flex items-center justify-center">
              <span className="text-white font-bold text-lg leading-none">M</span>
            </div>
            <div>
              <p className="text-white/75 text-sm">Hola,</p>
              <p className="text-white font-bold text-lg leading-tight">María García</p>
            </div>
          </div>
          <div className="relative">
            <Bell size={24} color="white" />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF8F00] rounded-full flex items-center justify-center">
              <span className="text-white text-[9px] font-bold">3</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white/20 rounded-xl px-3 py-2">
          <MapPin size={14} color="white" />
          <span className="text-white text-sm font-medium">Plaza Las Heras, Recoleta</span>
        </div>
      </div>

      {/* Stats card */}
      <div className="mx-5 -mt-4 bg-white rounded-2xl shadow-sm border border-[rgba(0,0,0,0.07)] p-4 flex gap-0">
        {[
          { label: "Turnos / Junio", value: "8", sub: "6 completados" },
          { label: "Herramientas", value: "1", sub: "en préstamo" },
          { label: "Puntos", value: "340", sub: "este mes" },
        ].map((s, i) => (
          <div
            key={i}
            className={cn("flex-1 text-center px-2", i < 2 && "border-r border-[rgba(0,0,0,0.08)]")}
          >
            <p className="text-2xl font-bold text-[#2E7D32]">{s.value}</p>
            <p className="text-[10px] text-[#6D6D6D] leading-tight mt-0.5">{s.label}</p>
            <p className="text-[10px] text-[#4CAF50] font-medium leading-tight">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* RF01 + RF06 — Shift Management & History */}
      <div className="px-5 mt-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[#1A1A1A] font-bold text-lg" style={{ fontFamily: "'Roboto Slab', serif" }}>
            Turnos — Junio 2026
          </h2>
          <button onClick={onCalendar} className="text-[#4CAF50] text-sm font-semibold">
            Ver todo
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[rgba(0,0,0,0.06)]">
            {["L", "M", "X", "J", "V", "S", "D"].map((d) => (
              <div key={d} className="py-2 text-center text-[11px] font-semibold text-[#6D6D6D]">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 p-2 gap-1">
            {weekSlice.map(({ d, status }) => (
              <button
                key={d}
                onClick={d === 21 || d === 23 ? onCalendar : undefined}
                className="flex flex-col items-center py-2 rounded-xl hover:bg-[#F3EFE8] transition-colors"
              >
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center",
                    d === 18 && "bg-[#4CAF50]"
                  )}
                >
                  <span
                    className={cn(
                      "text-sm font-medium",
                      d === 18 ? "text-white" : status === "miss" ? "text-red-500" : "text-[#1A1A1A]"
                    )}
                  >
                    {d}
                  </span>
                </div>
                <div className="h-3 flex items-center mt-0.5">
                  {status === "done" && <CheckCircle size={11} className="text-green-600" />}
                  {status === "miss" && <XCircle size={11} className="text-red-500" />}
                  {status === "upcoming" && <Clock size={11} className="text-amber-500" />}
                  {status === "open" && <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />}
                </div>
              </button>
            ))}
          </div>
          <div className="px-3 pb-3 flex flex-wrap gap-x-3 gap-y-1">
            {[
              { icon: <CheckCircle size={10} className="text-green-600" />, label: "Completado" },
              { icon: <XCircle size={10} className="text-red-500" />, label: "No asistió" },
              { icon: <Clock size={10} className="text-amber-500" />, label: "Próximo" },
              { icon: <div className="w-2 h-2 bg-green-400 rounded-full" />, label: "Disponible" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-1">
                {item.icon}
                <span className="text-[10px] text-[#6D6D6D]">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onCalendar}
          className="mt-3 w-full py-3.5 bg-[#4CAF50] text-white rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-sm active:bg-[#388E3C] transition-colors"
        >
          <Calendar size={20} />
          Reservar Nuevo Turno de Riego / Limpieza
        </button>
      </div>

      {/* RF02 — QR Tool Loan */}
      <div className="px-5 mt-5">
        <h2 className="text-[#1A1A1A] font-bold text-lg mb-3" style={{ fontFamily: "'Roboto Slab', serif" }}>
          Préstamo de Herramientas
        </h2>
        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] p-4">
          <button
            onClick={onQR}
            className="w-full py-4 bg-[#2E7D32] text-white rounded-xl font-bold text-lg flex items-center justify-center gap-3 shadow-md active:bg-[#1B5E20] transition-colors"
          >
            <QrCode size={28} />
            Escanear QR de Herramienta
          </button>

          {/* RNF03 — Offline fallback */}
          <div className="mt-3">
            <button
              onClick={() => setShowManual(!showManual)}
              className="flex items-center gap-2 text-[#4CAF50] text-sm font-semibold"
            >
              <span>{showManual ? "▾" : "▸"}</span>
              Ingresar ID de Herramienta manualmente
            </button>
            {showManual && (
              <>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={toolId}
                    onChange={(e) => setToolId(e.target.value)}
                    placeholder="Ej: HER-2024-003"
                    className="flex-1 border border-[rgba(0,0,0,0.15)] rounded-xl px-3 py-2.5 text-base bg-[#F7F5F0] focus:outline-none focus:border-[#4CAF50]"
                  />
                  <button className="px-4 bg-[#4CAF50] text-white rounded-xl font-semibold text-sm">
                    OK
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-[#6D6D6D] flex items-center gap-1">
                  <WifiOff size={11} />
                  Disponible sin conexión o con QR dañado (RNF03 Confiabilidad)
                </p>
              </>
            )}
          </div>

          {/* Current loan */}
          <div className="mt-3 bg-[#FFF8E1] rounded-xl p-3 flex items-center gap-3 border border-[rgba(255,143,0,0.2)]">
            <Package size={20} className="text-[#FF8F00] flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#1A1A1A]">Manguera extensible #003</p>
              <p className="text-xs text-[#6D6D6D]">En préstamo desde 15 Jun · Devolver antes del 22 Jun</p>
            </div>
          </div>
        </div>
      </div>

      {/* RF05 — Incidence Report */}
      <div className="px-5 mt-5">
        <button
          onClick={onReport}
          className="w-full py-3.5 border-2 border-[#FF8F00] text-[#E65100] bg-[#FFF8E1] rounded-xl font-bold text-base flex items-center justify-center gap-2 active:bg-[#FFE0B2] transition-colors"
        >
          <AlertTriangle size={22} />
          Reportar Daño o Plaga
        </button>
      </div>

      {/* Recent activity */}
      <div className="px-5 mt-5">
        <h2 className="text-[#1A1A1A] font-bold text-lg mb-3" style={{ fontFamily: "'Roboto Slab', serif" }}>
          Actividad Reciente
        </h2>
        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] divide-y divide-[rgba(0,0,0,0.06)]">
          {activity.map((a, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3.5">
              <span className="text-xl flex-shrink-0">{a.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1A1A1A] truncate">{a.label}</p>
                <p className="text-xs text-[#6D6D6D]">{a.detail} · {a.time}</p>
              </div>
              <ChevronRight size={16} className="text-[#BDBDBD] flex-shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── COORDINATOR HOME ─────────────────────────────────────────────────────────

function CoordinatorHome({ onCatalogue }: { onCatalogue: () => void }) {
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annPriority, setAnnPriority] = useState("normal");
  const [annSent, setAnnSent] = useState(false);

  const handleSend = () => {
    if (annTitle && annBody) {
      setAnnSent(true);
      setTimeout(() => {
        setAnnSent(false);
        setAnnTitle("");
        setAnnBody("");
      }, 3000);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto pb-4" style={{ scrollbarWidth: "none" }}>
      {/* Admin Header */}
      <div className="bg-[#1B5E20] px-5 pt-10 pb-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-white/70 text-sm">Panel de Administración</p>
            <h1 className="text-white font-bold text-xl" style={{ fontFamily: "'Roboto Slab', serif" }}>
              CityGreen Admin
            </h1>
          </div>
          <div className="flex items-center gap-2 bg-white/15 rounded-full px-3 py-1.5">
            <div className="w-2 h-2 bg-[#69F0AE] rounded-full animate-pulse" />
            <span className="text-white text-xs font-medium">En línea</span>
          </div>
        </div>

        {/* RNF-S02 Scalability */}
        <div className="bg-white/12 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Globe size={13} color="rgba(255,255,255,0.7)" />
            <span className="text-white/70 text-xs">Capacidad del sistema — RNF-S02 Escalabilidad</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-white text-4xl font-bold">50</span>
            <span className="text-white/50 text-2xl">/50</span>
            <span className="text-white/80 text-sm ml-1">Jardines Activos</span>
          </div>
          <div className="mt-2.5 bg-white/20 rounded-full h-2.5 overflow-hidden">
            <div className="bg-[#69F0AE] h-full rounded-full w-full" />
          </div>
          <p className="text-[#69F0AE] text-xs mt-1.5 font-semibold">
            Sistema al 100% — Umbral de escalado horizontal alcanzado
          </p>
        </div>
      </div>

      {/* System metrics */}
      <div className="px-5 -mt-3">
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Voluntarios", value: "129", sub: "activos", icon: Users, color: "#4CAF50" },
            { label: "Turnos hoy", value: "34", sub: "asignados", icon: Calendar, color: "#1565C0" },
            { label: "Incidencias", value: "2", sub: "pendientes", icon: AlertTriangle, color: "#E65100" },
          ].map((m, i) => (
            <div
              key={i}
              className="bg-white rounded-xl p-3 shadow-sm border border-[rgba(0,0,0,0.07)] text-center"
            >
              <m.icon size={18} style={{ color: m.color }} className="mx-auto mb-1.5" />
              <p className="text-xl font-bold text-[#1A1A1A]">{m.value}</p>
              <p className="text-[10px] text-[#6D6D6D] leading-tight">{m.label}</p>
              <p className="text-[10px] text-[#6D6D6D] leading-tight">{m.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RF10 — Garden Administration */}
      <div className="px-5 mt-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[#1A1A1A] font-bold text-lg" style={{ fontFamily: "'Roboto Slab', serif" }}>
            Gestión de Jardines
          </h2>
          <button className="flex items-center gap-1.5 bg-[#4CAF50] text-white rounded-xl px-3 py-2 text-sm font-bold shadow-sm">
            <Plus size={15} />
            Crear
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {GARDENS.map((g) => (
            <div
              key={g.id}
              className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold text-[#1A1A1A] text-base">{g.name}</h3>
                    <span
                      className={cn(
                        "text-xs font-semibold px-2 py-0.5 rounded-full",
                        g.status === "active"
                          ? "bg-[#E8F5E9] text-[#2E7D32]"
                          : "bg-[#FFF8E1] text-[#E65100]"
                      )}
                    >
                      {g.status === "active" ? "Activo" : "Mantenimiento"}
                    </span>
                  </div>
                  <p className="text-xs text-[#6D6D6D]">
                    {g.zone} · {g.plots} parcelas · {g.volunteers} voluntarios
                  </p>
                  <div className="flex items-center gap-1 mt-2 bg-[#F7F5F0] rounded-lg px-2 py-1 w-fit">
                    <MapPin size={10} className="text-[#795548]" />
                    <span className="text-[10px] text-[#795548] font-mono">
                      {g.lat}, {g.lng}
                    </span>
                  </div>
                </div>
                <button className="flex items-center gap-1.5 border border-[rgba(0,0,0,0.12)] rounded-xl px-3 py-2 text-sm text-[#1A1A1A] font-semibold flex-shrink-0 active:bg-[#F3EFE8] transition-colors">
                  <Edit size={14} />
                  Editar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RF08 — Board Announcements */}
      <div className="px-5 mt-5">
        <h2 className="text-[#1A1A1A] font-bold text-lg mb-3" style={{ fontFamily: "'Roboto Slab', serif" }}>
          Publicar Aviso Municipal
        </h2>
        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] p-4">
          {annSent ? (
            <div className="py-8 flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-[#E8F5E9] rounded-full flex items-center justify-center">
                <CheckCircle size={32} className="text-[#4CAF50]" />
              </div>
              <p className="text-[#1A1A1A] font-bold text-lg">Aviso publicado</p>
              <p className="text-[#6D6D6D] text-sm text-center">
                Enviado a 129 voluntarios vía notificación push
              </p>
            </div>
          ) : (
            <>
              <label className="text-sm font-semibold text-[#1A1A1A] block mb-2">
                Prioridad del aviso
              </label>
              <div className="flex gap-2 mb-3">
                {[
                  { v: "normal", label: "Normal", active: "bg-[#E8F5E9] border-[#4CAF50] text-[#2E7D32]" },
                  { v: "info", label: "Informativo", active: "bg-[#E3F2FD] border-[#1565C0] text-[#1565C0]" },
                  { v: "urgent", label: "Urgente", active: "bg-[#FFEBEE] border-[#C62828] text-[#C62828]" },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    onClick={() => setAnnPriority(opt.v)}
                    className={cn(
                      "flex-1 py-2 rounded-xl text-sm font-bold border-2 transition-colors",
                      annPriority === opt.v
                        ? opt.active
                        : "bg-[#F7F5F0] text-[#6D6D6D] border-transparent"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Título del aviso..."
                className="w-full border border-[rgba(0,0,0,0.12)] rounded-xl px-3 py-3 text-base bg-[#F7F5F0] focus:outline-none focus:border-[#4CAF50] mb-3"
              />
              <textarea
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Redactá el contenido del aviso para la comunidad de voluntarios..."
                rows={3}
                className="w-full border border-[rgba(0,0,0,0.12)] rounded-xl px-3 py-3 text-base bg-[#F7F5F0] focus:outline-none focus:border-[#4CAF50] resize-none"
              />
              <button
                onClick={handleSend}
                className="mt-3 w-full py-3.5 bg-[#4CAF50] text-white rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-sm active:bg-[#388E3C] transition-colors"
              >
                <Send size={20} />
                Publicar en Feed Comunitario
              </button>
            </>
          )}
        </div>

        {/* Recent announcements */}
        <div className="mt-3 bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[rgba(0,0,0,0.06)]">
            <p className="text-sm font-bold text-[#1A1A1A]">Avisos Recientes</p>
          </div>
          {ANNOUNCEMENTS_HISTORY.map((a) => (
            <div
              key={a.id}
              className="px-4 py-3 flex items-center gap-3 border-b border-[rgba(0,0,0,0.05)] last:border-0"
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                  a.priority === "urgent"
                    ? "bg-[#FFEBEE]"
                    : a.priority === "info"
                    ? "bg-[#E3F2FD]"
                    : "bg-[#E8F5E9]"
                )}
              >
                {a.priority === "urgent" ? (
                  <AlertTriangle size={14} className="text-[#C62828]" />
                ) : a.priority === "info" ? (
                  <Zap size={14} className="text-[#1565C0]" />
                ) : (
                  <Check size={14} className="text-[#2E7D32]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1A1A1A] truncate">{a.title}</p>
                <p className="text-xs text-[#6D6D6D]">
                  {a.date} · {a.reach}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RF09 + RF03 — Botanical search quick access */}
      <div className="px-5 mt-5">
        <h2 className="text-[#1A1A1A] font-bold text-lg mb-3" style={{ fontFamily: "'Roboto Slab', serif" }}>
          Búsqueda Botánica
        </h2>
        <button
          onClick={onCatalogue}
          className="w-full bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] px-4 py-4 flex items-center gap-3 text-left active:bg-[#F3EFE8] transition-colors"
        >
          <div className="w-11 h-11 bg-[#E8F5E9] rounded-xl flex items-center justify-center">
            <Search size={20} className="text-[#4CAF50]" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-[#1A1A1A] text-base">Catálogo de Especies</p>
            <p className="text-xs text-[#6D6D6D] mt-0.5">
              Filtrar por suelo · necesidad hídrica · estación
            </p>
          </div>
          <ChevronRight size={18} className="text-[#BDBDBD]" />
        </button>
      </div>
    </div>
  );
}

// ─── CALENDAR SCREEN ──────────────────────────────────────────────────────────

function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedShift, setSelectedShift] = useState("Riego de Hortalizas");
  const [bookedDates, setBookedDates] = useState<number[]>([]);
  const [showForm, setShowForm] = useState(false);

  const SHIFT_TYPES = [
    "Riego de Hortalizas",
    "Limpieza General",
    "Siembra de Semilleros",
    "Poda y Mantenimiento",
    "Abonado de Parcelas",
  ];

  const allDays = CALENDAR_DAYS.map((d) => ({
    ...d,
    status: bookedDates.includes(d.d) ? "booked" : d.status,
  }));

  const handleBook = () => {
    if (selectedDate) {
      setBookedDates((prev) => [...prev, selectedDate]);
      setShowForm(false);
      setSelectedDate(null);
    }
  };

  const historyDays = allDays.filter(
    (d) => d.status && d.status !== "open" && d.status !== null
  );

  return (
    <div className="flex-1 overflow-y-auto pb-4" style={{ scrollbarWidth: "none" }}>
      <div className="bg-[#4CAF50] px-5 pt-10 pb-5">
        <h1 className="text-white font-bold text-2xl" style={{ fontFamily: "'Roboto Slab', serif" }}>
          Mis Turnos
        </h1>
        <p className="text-white/75 text-sm mt-0.5">Junio 2026 · Plaza Las Heras</p>
      </div>

      {/* Full Calendar — RF01 + RF06 */}
      <div className="mx-5 mt-4 bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-[rgba(0,0,0,0.06)] flex flex-wrap gap-x-3 gap-y-1">
          {[
            { icon: <CheckCircle size={11} className="text-green-600" />, label: "Completado" },
            { icon: <XCircle size={11} className="text-red-500" />, label: "No asistió" },
            { icon: <Clock size={11} className="text-amber-500" />, label: "Próximo" },
            { icon: <div className="w-2 h-2 bg-green-400 rounded-full" />, label: "Disponible" },
            { icon: <div className="w-2 h-2 bg-blue-400 rounded-full" />, label: "Reservado" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-1">
              {item.icon}
              <span className="text-[10px] text-[#6D6D6D]">{item.label}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 border-b border-[rgba(0,0,0,0.06)]">
          {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => (
            <div key={d} className="py-2 text-center text-[10px] font-bold text-[#6D6D6D]">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-px bg-[rgba(0,0,0,0.04)]">
          {allDays.map(({ d, status }) => {
            const isSelected = selectedDate === d;
            const isToday = d === 18;
            const isClickable = status === "open";

            return (
              <button
                key={d}
                onClick={() => {
                  if (isClickable) {
                    if (isSelected) {
                      setSelectedDate(null);
                      setShowForm(false);
                    } else {
                      setSelectedDate(d);
                      setShowForm(true);
                    }
                  }
                }}
                disabled={!isClickable}
                className={cn(
                  "flex flex-col items-center justify-start py-2 min-h-[52px] transition-colors",
                  isSelected ? "bg-[#E8F5E9]" : "bg-white",
                  isClickable && !isSelected && "hover:bg-[#F7F5F0] cursor-pointer",
                  status === "booked" && "bg-[#E3F2FD]",
                  !status && "opacity-40 cursor-default"
                )}
              >
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center",
                    isToday && !isSelected && "bg-[#4CAF50]",
                    isSelected && "bg-[#2E7D32]"
                  )}
                >
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      isToday || isSelected ? "text-white" : "text-[#1A1A1A]",
                      status === "miss" && !isToday ? "text-red-500" : "",
                      !status ? "text-[#BDBDBD]" : ""
                    )}
                  >
                    {d}
                  </span>
                </div>
                <div className="h-3 flex items-center mt-0.5">
                  {status === "done" && <CheckCircle size={10} className="text-green-600" />}
                  {status === "miss" && <XCircle size={10} className="text-red-500" />}
                  {status === "upcoming" && <Clock size={10} className="text-amber-500" />}
                  {status === "open" && <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />}
                  {status === "booked" && <Check size={10} className="text-blue-500" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Booking form */}
      {showForm && selectedDate && (
        <div className="mx-5 mt-4 bg-white rounded-2xl border-2 border-[#4CAF50] p-4 shadow-sm">
          <h3 className="font-bold text-[#1A1A1A] text-base mb-3">
            Reservar turno — {selectedDate} de Junio 2026
          </h3>
          <label className="text-sm font-semibold text-[#1A1A1A] block mb-2">
            Tipo de tarea:
          </label>
          <div className="flex flex-col gap-2 mb-4">
            {SHIFT_TYPES.map((s) => (
              <button
                key={s}
                onClick={() => setSelectedShift(s)}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-colors",
                  selectedShift === s
                    ? "border-[#4CAF50] bg-[#E8F5E9]"
                    : "border-[rgba(0,0,0,0.10)] bg-[#F7F5F0]"
                )}
              >
                <div
                  className={cn(
                    "w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center",
                    selectedShift === s ? "border-[#4CAF50] bg-[#4CAF50]" : "border-[#BDBDBD]"
                  )}
                >
                  {selectedShift === s && (
                    <div className="w-1.5 h-1.5 bg-white rounded-full" />
                  )}
                </div>
                <span className="text-sm text-[#1A1A1A] font-medium">{s}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowForm(false);
                setSelectedDate(null);
              }}
              className="flex-1 py-3 border border-[rgba(0,0,0,0.15)] rounded-xl text-[#6D6D6D] font-semibold text-base"
            >
              Cancelar
            </button>
            <button
              onClick={handleBook}
              className="flex-1 py-3 bg-[#4CAF50] text-white rounded-xl font-bold text-base shadow-sm"
            >
              Confirmar
            </button>
          </div>
        </div>
      )}

      {/* RF06 — Shift history list */}
      <div className="px-5 mt-5">
        <h2 className="text-[#1A1A1A] font-bold text-lg mb-3" style={{ fontFamily: "'Roboto Slab', serif" }}>
          Historial de Turnos
        </h2>
        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] divide-y divide-[rgba(0,0,0,0.06)]">
          {historyDays.map(({ d, status, label }) => (
            <div key={d} className="flex items-center gap-3 px-4 py-3.5">
              <div className="flex-shrink-0">
                {status === "done" && <CheckCircle size={18} className="text-green-600" />}
                {status === "miss" && <XCircle size={18} className="text-red-500" />}
                {status === "upcoming" && <Clock size={18} className="text-amber-500" />}
                {status === "booked" && <Calendar size={18} className="text-blue-500" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1A1A1A] truncate">
                  {label || "Turno Reservado"}
                </p>
                <p className="text-xs text-[#6D6D6D]">
                  {d} de Junio, 2026 · 08:00–10:00 hs
                </p>
              </div>
              <span
                className={cn(
                  "text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0",
                  status === "done"
                    ? "bg-[#E8F5E9] text-[#2E7D32]"
                    : status === "miss"
                    ? "bg-[#FFEBEE] text-[#C62828]"
                    : status === "booked"
                    ? "bg-[#E3F2FD] text-[#1565C0]"
                    : "bg-[#FFF8E1] text-[#E65100]"
                )}
              >
                {status === "done"
                  ? "Completado"
                  : status === "miss"
                  ? "No asistió"
                  : status === "booked"
                  ? "Reservado"
                  : "Próximo"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── CATALOGUE SCREEN ─────────────────────────────────────────────────────────

function CatalogueScreen() {
  const [search, setSearch] = useState("");
  const [soil, setSoil] = useState("Todos");
  const [water, setWater] = useState("Todos");
  const [season, setSeason] = useState("Todos");
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  const filtered = PLANTS.filter((p) => {
    const q = search.toLowerCase();
    return (
      (p.name.toLowerCase().includes(q) || p.scientific.toLowerCase().includes(q)) &&
      (soil === "Todos" || p.soil.includes(soil.replace("Todos", ""))) &&
      (water === "Todos" || p.water === water) &&
      (season === "Todos" || p.season === season)
    );
  });

  const plant = PLANTS.find((p) => p.id === selected);

  if (plant) {
    return (
      <div className="flex-1 overflow-y-auto pb-4" style={{ scrollbarWidth: "none" }}>
        <div className="bg-[#388E3C] px-5 pt-10 pb-5">
          <button
            onClick={() => setSelected(null)}
            className="flex items-center gap-2 text-white/80 mb-4 text-base font-medium"
          >
            <ArrowLeft size={20} />
            Catálogo Botánico
          </button>
          <div className="text-5xl mb-2">{plant.emoji}</div>
          <h1 className="text-white font-bold text-2xl leading-tight" style={{ fontFamily: "'Roboto Slab', serif" }}>
            {plant.name}
          </h1>
          <p className="text-white/65 text-sm italic mt-1">{plant.scientific}</p>
        </div>

        <div className="px-5 mt-4 flex flex-col gap-4">
          <div className="flex gap-2 flex-wrap">
            <span className="bg-[#E8F5E9] text-[#2E7D32] text-sm font-bold px-3 py-1 rounded-full">
              {plant.season}
            </span>
            <span className="bg-[#E3F2FD] text-[#1565C0] text-sm font-bold px-3 py-1 rounded-full">
              Cuidado: {plant.care}
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] overflow-hidden">
            <div className="bg-[#F7F5F0] px-4 py-3 border-b border-[rgba(0,0,0,0.06)]">
              <p className="text-sm font-bold text-[#1A1A1A]">📋 Ficha Técnica</p>
            </div>
            {[
              { label: "Tipo de suelo", value: plant.soil },
              { label: "Necesidad hídrica", value: plant.water },
              { label: "pH óptimo", value: plant.ph },
              { label: "Espaciado entre plantas", value: plant.spacing },
              { label: "Exposición solar", value: plant.sun },
              { label: "Días a cosecha", value: `${plant.days} días` },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex items-center justify-between px-4 py-3 border-b border-[rgba(0,0,0,0.05)] last:border-0"
              >
                <span className="text-sm text-[#6D6D6D]">{label}</span>
                <span className="text-sm font-bold text-[#1A1A1A]">{value}</span>
              </div>
            ))}
          </div>

          <div className="bg-[#FFF8E1] rounded-2xl border border-[rgba(255,143,0,0.2)] p-4">
            <p className="text-sm font-bold text-[#E65100] mb-1.5">💡 Notas de cultivo</p>
            <p className="text-sm text-[#1A1A1A] leading-relaxed">{plant.notes}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pb-4" style={{ scrollbarWidth: "none" }}>
      <div className="bg-[#388E3C] px-5 pt-10 pb-5">
        <h1 className="text-white font-bold text-2xl mb-3" style={{ fontFamily: "'Roboto Slab', serif" }}>
          Catálogo Botánico
        </h1>

        {/* RF09 — Search bar with filters */}
        <div className="flex gap-2">
          <div className="flex-1 bg-white rounded-xl flex items-center gap-2 px-3 py-2.5">
            <Search size={17} className="text-[#6D6D6D] flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar especie o nombre científico..."
              className="flex-1 text-base bg-transparent focus:outline-none text-[#1A1A1A] placeholder:text-[#BDBDBD]"
            />
            {search && (
              <button onClick={() => setSearch("")}>
                <X size={15} className="text-[#BDBDBD]" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors",
              showFilters ? "bg-[#1B5E20]" : "bg-white/20"
            )}
          >
            <Filter size={18} color="white" />
          </button>
        </div>

        {/* Dropdown filters */}
        {showFilters && (
          <div className="mt-3 flex flex-col gap-2">
            {[
              {
                label: "Tipo de suelo",
                value: soil,
                setValue: setSoil,
                opts: ["Todos", "Franco", "Arenoso", "Arcilloso"],
              },
              {
                label: "Necesidad hídrica",
                value: water,
                setValue: setWater,
                opts: ["Todos", "Alta", "Media", "Baja"],
              },
              {
                label: "Estación",
                value: season,
                setValue: setSeason,
                opts: ["Todos", "Primavera", "Verano", "Otoño", "Invierno"],
              },
            ].map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-2 bg-white/12 rounded-xl px-3 py-2"
              >
                <span className="text-white/80 text-sm flex-1">{f.label}</span>
                <select
                  value={f.value}
                  onChange={(e) => f.setValue(e.target.value)}
                  className="bg-white/20 text-white text-sm rounded-lg px-2 py-1 border-none focus:outline-none appearance-none"
                >
                  {f.opts.map((o) => (
                    <option key={o} value={o} className="text-[#1A1A1A] bg-white">
                      {o}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RF03 — Plant species cards */}
      <div className="px-5 mt-4">
        <p className="text-sm text-[#6D6D6D] mb-3">
          {filtered.length} especie{filtered.length !== 1 ? "s" : ""} encontrada
          {filtered.length !== 1 ? "s" : ""}
        </p>
        <div className="flex flex-col gap-3">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] py-10 flex flex-col items-center gap-3">
              <span className="text-5xl">🔍</span>
              <p className="text-[#6D6D6D] text-base font-medium">Sin resultados</p>
              <p className="text-[#6D6D6D] text-sm">Probá ajustando los filtros</p>
            </div>
          ) : (
            filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] p-4 text-left flex items-center gap-4 active:bg-[#F3EFE8] transition-colors"
              >
                <span className="text-4xl flex-shrink-0">{p.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#1A1A1A] text-base">{p.name}</p>
                  <p className="text-xs text-[#6D6D6D] italic mb-2">{p.scientific}</p>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[11px] bg-[#E8F5E9] text-[#2E7D32] px-2 py-0.5 rounded-full font-semibold">
                      {p.season}
                    </span>
                    <span className="text-[11px] bg-[#E3F2FD] text-[#1565C0] px-2 py-0.5 rounded-full font-semibold flex items-center gap-0.5">
                      <Droplets size={9} />
                      {p.water}
                    </span>
                    <span className="text-[11px] bg-[#F3EFE8] text-[#795548] px-2 py-0.5 rounded-full font-semibold">
                      {p.soil.split(" ")[0]}
                    </span>
                  </div>
                </div>
                <ChevronRight size={18} className="text-[#BDBDBD] flex-shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ─── REPORTS SCREEN ───────────────────────────────────────────────────────────

function ReportsScreen({ role }: { role: Role }) {
  const [category, setCategory] = useState<string | null>(null);
  const [severity, setSeverity] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Coordinator: announcement form
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annPriority, setAnnPriority] = useState("normal");
  const [annRecipient, setAnnRecipient] = useState("Todo el sistema");
  const [annSent, setAnnSent] = useState(false);

  if (role === "coordinator") {
    const handleSend = () => {
      if (annTitle && annBody) {
        setAnnSent(true);
        setTimeout(() => {
          setAnnSent(false);
          setAnnTitle("");
          setAnnBody("");
        }, 3500);
      }
    };

    return (
      <div className="flex-1 overflow-y-auto pb-4" style={{ scrollbarWidth: "none" }}>
        <div className="bg-[#1B5E20] px-5 pt-10 pb-5">
          <h1 className="text-white font-bold text-2xl" style={{ fontFamily: "'Roboto Slab', serif" }}>
            Avisos y Comunicados
          </h1>
          <p className="text-white/70 text-sm mt-0.5">RF08 — Comunicación Oficial Municipal</p>
        </div>

        <div className="px-5 mt-5 flex flex-col gap-4">
          {annSent ? (
            <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] py-12 flex flex-col items-center gap-3">
              <div className="w-18 h-18 w-16 h-16 bg-[#E8F5E9] rounded-full flex items-center justify-center">
                <CheckCircle size={36} className="text-[#4CAF50]" />
              </div>
              <p className="text-[#1A1A1A] font-bold text-xl">¡Comunicado publicado!</p>
              <p className="text-[#6D6D6D] text-sm text-center max-w-xs leading-relaxed">
                Aviso enviado a <strong>{annRecipient}</strong> vía notificación push
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] p-4">
              <label className="text-sm font-bold text-[#1A1A1A] block mb-2">
                Tipo de comunicado
              </label>
              <div className="flex gap-2 mb-4">
                {[
                  {
                    v: "normal",
                    label: "Normal",
                    active: "bg-[#E8F5E9] border-[#4CAF50] text-[#2E7D32]",
                  },
                  {
                    v: "info",
                    label: "Informativo",
                    active: "bg-[#E3F2FD] border-[#1565C0] text-[#1565C0]",
                  },
                  {
                    v: "urgent",
                    label: "Urgente",
                    active: "bg-[#FFEBEE] border-[#C62828] text-[#C62828]",
                  },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    onClick={() => setAnnPriority(opt.v)}
                    className={cn(
                      "flex-1 py-2.5 rounded-xl text-sm font-bold border-2 transition-colors",
                      annPriority === opt.v
                        ? opt.active
                        : "bg-[#F7F5F0] text-[#6D6D6D] border-transparent"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Título del comunicado..."
                className="w-full border border-[rgba(0,0,0,0.12)] rounded-xl px-4 py-3 text-base bg-[#F7F5F0] focus:outline-none focus:border-[#4CAF50] mb-3"
              />
              <textarea
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Redactá el contenido del comunicado para la comunidad de voluntarios..."
                rows={5}
                className="w-full border border-[rgba(0,0,0,0.12)] rounded-xl px-4 py-3 text-base bg-[#F7F5F0] focus:outline-none focus:border-[#4CAF50] resize-none mb-3"
              />

              <label className="text-sm font-bold text-[#1A1A1A] block mb-2">
                Destinatarios
              </label>
              <div className="flex flex-wrap gap-2 mb-4">
                {["Todo el sistema", "Plaza Las Heras", "Jardín Palermo Norte"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setAnnRecipient(r)}
                    className={cn(
                      "text-sm font-semibold px-3 py-2 rounded-xl border-2 transition-colors",
                      annRecipient === r
                        ? "border-[#4CAF50] bg-[#E8F5E9] text-[#2E7D32]"
                        : "border-[rgba(0,0,0,0.10)] bg-[#F7F5F0] text-[#6D6D6D]"
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <button
                onClick={handleSend}
                className="w-full py-4 bg-[#4CAF50] text-white rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-sm active:bg-[#388E3C] transition-colors"
              >
                <Send size={20} />
                Publicar Comunicado Oficial
              </button>
            </div>
          )}

          {/* Announcements history */}
          <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.08)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[rgba(0,0,0,0.06)]">
              <p className="text-sm font-bold text-[#1A1A1A]">Comunicados Recientes</p>
            </div>
            {ANNOUNCEMENTS_HISTORY.map((a) => (
              <div
                key={a.id}
                className="px-4 py-3.5 flex items-center gap-3 border-b border-[rgba(0,0,0,0.05)] last:border-0"
              >
                <div
                  className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                    a.priority === "urgent"
                      ? "bg-[#FFEBEE]"
                      : a.priority === "info"
                      ? "bg-[#E3F2FD]"
                      : "bg-[#E8F5E9]"
                  )}
                >
                  {a.priority === "urgent" ? (
                    <AlertTriangle size={16} className="text-[#C62828]" />
                  ) : a.priority === "info" ? (
                    <Zap size={16} className="text-[#1565C0]" />
                  ) : (
                    <Check size={16} className="text-[#2E7D32]" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#1A1A1A] truncate">{a.title}</p>
                  <p className="text-xs text-[#6D6D6D]">
                    {a.date} · {a.reach}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // RF05 — Volunteer incident report
  const CATEGORIES = [
    { id: "infra", label: "Infraestructura", icon: "🏗️", active: "border-[#1565C0] bg-[#E3F2FD] text-[#1565C0]" },
    { id: "pest", label: "Plagas", icon: "🦟", active: "border-[#E65100] bg-[#FFF3E0] text-[#E65100]" },
    { id: "tools", label: "Herramientas", icon: "🔧", active: "border-[#795548] bg-[#EFEBE9] text-[#795548]" },
  ];

  const handleSubmit = () => {
    if (category && description) setSubmitted(true);
  };

  return (
    <div className="flex-1 overflow-y-auto pb-4" style={{ scrollbarWidth: "none" }}>
      <div className="bg-[#E65100] px-5 pt-10 pb-5">
        <h1 className="text-white font-bold text-2xl" style={{ fontFamily: "'Roboto Slab', serif" }}>
          Reportar Incidencia
        </h1>
        <p className="text-white/75 text-sm mt-0.5">RF05 · Plaza Las Heras</p>
      </div>

      {submitted ? (
        <div className="px-5 mt-8 flex flex-col items-center gap-4">
          <div className="w-20 h-20 bg-[#E8F5E9] rounded-full flex items-center justify-center">
            <CheckCircle size={40} className="text-[#4CAF50]" />
          </div>
          <h2
            className="text-xl font-bold text-[#1A1A1A] text-center"
            style={{ fontFamily: "'Roboto Slab', serif" }}
          >
            Incidencia Registrada
          </h2>
          <p className="text-[#6D6D6D] text-base text-center leading-relaxed max-w-xs">
            Tu reporte fue enviado al coordinador municipal. Recibirás una notificación cuando sea gestionado.
          </p>
          <div className="bg-[#F7F5F0] rounded-xl px-4 py-2.5 flex items-center gap-2">
            <Shield size={14} className="text-[#6D6D6D]" />
            <p className="text-xs text-[#6D6D6D] font-mono">ID: INC-2026-0087</p>
          </div>
          <button
            onClick={() => {
              setSubmitted(false);
              setCategory(null);
              setSeverity(null);
              setDescription("");
            }}
            className="mt-2 px-8 py-3.5 bg-[#4CAF50] text-white rounded-xl font-bold text-base shadow-sm"
          >
            Reportar otra incidencia
          </button>
        </div>
      ) : (
        <div className="px-5 mt-5 flex flex-col gap-4">
          {/* Category */}
          <div>
            <label className="text-base font-bold text-[#1A1A1A] block mb-2">
              Categoría del problema
            </label>
            <div className="flex gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={cn(
                    "flex-1 flex flex-col items-center gap-2 py-4 rounded-2xl border-2 transition-all",
                    category === cat.id ? cat.active : "bg-white border-[rgba(0,0,0,0.10)] text-[#6D6D6D]"
                  )}
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="text-xs font-bold">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Severity */}
          <div>
            <label className="text-base font-bold text-[#1A1A1A] block mb-2">Severidad</label>
            <div className="flex gap-2">
              {[
                { v: "leve", label: "Leve", color: "border-[#4CAF50] bg-[#E8F5E9] text-[#2E7D32]" },
                { v: "moderado", label: "Moderado", color: "border-[#FF8F00] bg-[#FFF8E1] text-[#E65100]" },
                { v: "urgente", label: "Urgente", color: "border-[#C62828] bg-[#FFEBEE] text-[#C62828]" },
              ].map((s) => (
                <button
                  key={s.v}
                  onClick={() => setSeverity(s.v)}
                  className={cn(
                    "flex-1 py-2.5 rounded-xl text-sm font-bold border-2 transition-colors",
                    severity === s.v ? s.color : "border-[rgba(0,0,0,0.10)] bg-white text-[#6D6D6D]"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-base font-bold text-[#1A1A1A] block mb-2">
              Descripción del problema
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describí el problema con detalle: ubicación dentro del jardín, plantas afectadas, desde cuándo ocurre..."
              rows={4}
              className="w-full border border-[rgba(0,0,0,0.12)] rounded-xl px-4 py-3 text-base bg-white focus:outline-none focus:border-[#E65100] resize-none"
            />
          </div>

          {/* Image attachment */}
          <div>
            <label className="text-base font-bold text-[#1A1A1A] block mb-2">
              Adjuntar foto (opcional)
            </label>
            <button className="w-full border-2 border-dashed border-[rgba(0,0,0,0.15)] rounded-xl py-6 flex flex-col items-center gap-2 bg-[#F7F5F0] active:bg-[#EFEBE9] transition-colors">
              <Camera size={28} className="text-[#BDBDBD]" />
              <p className="text-sm text-[#6D6D6D] font-semibold">Tomar foto o subir imagen</p>
              <p className="text-xs text-[#BDBDBD]">Máx. 10 MB · JPG, PNG</p>
            </button>
          </div>

          {/* Auto location */}
          <div className="flex items-center gap-2 bg-[#E8F5E9] rounded-xl p-3">
            <MapPin size={16} className="text-[#4CAF50] flex-shrink-0" />
            <p className="text-sm text-[#1A1A1A]">
              Ubicación detectada: <strong>Parcela 4, Plaza Las Heras</strong>
            </p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!category || !description}
            className={cn(
              "w-full py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-colors",
              category && description
                ? "bg-[#E65100] text-white active:bg-[#BF360C]"
                : "bg-[#F7F5F0] text-[#BDBDBD] cursor-not-allowed"
            )}
          >
            <Send size={20} />
            Enviar Reporte de Incidencia
          </button>
        </div>
      )}
    </div>
  );
}

// ─── QR MODAL ─────────────────────────────────────────────────────────────────

function QRModal({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<"scan" | "manual">("scan");
  const [toolId, setToolId] = useState("");
  const [scanned, setScanned] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex flex-col justify-end">
      <div className="bg-white rounded-t-3xl px-5 pt-5 pb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-[#1A1A1A]" style={{ fontFamily: "'Roboto Slab', serif" }}>
            Préstamo de Herramienta
          </h2>
          <button
            onClick={onClose}
            className="w-9 h-9 bg-[#F3EFE8] rounded-full flex items-center justify-center"
          >
            <X size={18} className="text-[#6D6D6D]" />
          </button>
        </div>

        <div className="flex gap-2 mb-5">
          {[
            { m: "scan" as const, label: "Escanear QR" },
            { m: "manual" as const, label: "ID Manual (RNF03)" },
          ].map((opt) => (
            <button
              key={opt.m}
              onClick={() => setMode(opt.m)}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-bold transition-colors",
                mode === opt.m ? "bg-[#4CAF50] text-white" : "bg-[#F3EFE8] text-[#6D6D6D]"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {mode === "scan" ? (
          scanned ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-16 h-16 bg-[#E8F5E9] rounded-full flex items-center justify-center">
                <CheckCircle size={32} className="text-[#4CAF50]" />
              </div>
              <p className="font-bold text-[#1A1A1A] text-lg">Herramienta registrada</p>
              <div className="bg-[#F7F5F0] rounded-xl p-3 w-full">
                <p className="text-sm font-bold text-[#1A1A1A]">🔧 Azada de labranza #007</p>
                <p className="text-xs text-[#6D6D6D]">
                  Préstamo activo · Devolver antes del 25 Jun 2026
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-full py-3.5 bg-[#4CAF50] text-white rounded-xl font-bold text-base mt-1"
              >
                Listo
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="w-full bg-[#1A1A1A] rounded-2xl aspect-square max-h-56 flex flex-col items-center justify-center relative overflow-hidden">
                {/* Corner markers */}
                {[
                  "top-5 left-5",
                  "top-5 right-5",
                  "bottom-5 left-5",
                  "bottom-5 right-5",
                ].map((pos, i) => (
                  <div
                    key={i}
                    className={cn(
                      "absolute w-8 h-8 border-white",
                      "border-t-[3px] border-l-[3px]",
                      pos,
                      i === 1 && "border-l-0 border-r-[3px]",
                      i === 2 && "border-t-0 border-b-[3px]",
                      i === 3 && "border-t-0 border-l-0 border-r-[3px] border-b-[3px]"
                    )}
                  />
                ))}
                <div className="w-14 h-14 bg-[#4CAF50]/30 rounded-full flex items-center justify-center">
                  <QrCode size={32} color="white" />
                </div>
                <p className="text-white/60 text-sm mt-3">Apuntá la cámara al QR</p>
              </div>
              <button
                onClick={() => setScanned(true)}
                className="w-full py-3.5 bg-[#4CAF50] text-white rounded-xl font-bold text-base shadow-sm"
              >
                Simular Escaneo QR ✓
              </button>
            </div>
          )
        ) : (
          <div className="flex flex-col gap-3">
            <input
              type="text"
              value={toolId}
              onChange={(e) => setToolId(e.target.value)}
              placeholder="Ej: HER-2024-007"
              className="w-full border-2 border-[rgba(0,0,0,0.12)] rounded-xl px-4 py-3.5 text-base focus:outline-none focus:border-[#4CAF50]"
            />
            <p className="text-xs text-[#6D6D6D] flex items-center gap-1.5">
              <WifiOff size={12} />
              Modo alternativo disponible sin conexión o con QR dañado (RNF03 Confiabilidad)
            </p>
            <button
              disabled={!toolId}
              className={cn(
                "w-full py-3.5 rounded-xl font-bold text-base shadow-sm transition-colors",
                toolId
                  ? "bg-[#4CAF50] text-white active:bg-[#388E3C]"
                  : "bg-[#F7F5F0] text-[#BDBDBD] cursor-not-allowed"
              )}
            >
              Registrar Préstamo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── BOTTOM NAV ───────────────────────────────────────────────────────────────

function BottomNav({
  screen,
  setScreen,
  role,
}: {
  screen: Screen;
  setScreen: (s: Screen) => void;
  role: Role;
}) {
  const tabs: { s: Screen; label: string; icon: React.ReactNode }[] = [
    { s: "home", label: "Inicio", icon: <Home size={22} /> },
    { s: "calendar", label: "Calendario", icon: <Calendar size={22} /> },
    { s: "catalogue", label: "Catálogo 🌱", icon: <Leaf size={22} /> },
    {
      s: "reports",
      label: role === "coordinator" ? "Avisos ⚠️" : "Reportes ⚠️",
      icon: <AlertTriangle size={22} />,
    },
  ];

  return (
    <div className="flex-shrink-0 bg-white border-t border-[rgba(0,0,0,0.08)] flex safe-area-inset-bottom shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
      {tabs.map((tab) => {
        const isActive = screen === tab.s;
        return (
          <button
            key={tab.s}
            onClick={() => setScreen(tab.s)}
            className={cn(
              "flex-1 flex flex-col items-center py-3 gap-1 transition-colors",
              isActive ? "text-[#4CAF50]" : "text-[#BDBDBD]"
            )}
          >
            {tab.icon}
            <span className="text-[9px] font-bold leading-none">{tab.label.split(" ")[0]}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [role, setRole] = useState<Role>("volunteer");
  const [screen, setScreen] = useState<Screen>("home");
  const [showQR, setShowQR] = useState(false);
  const [showNotification, setShowNotification] = useState(true);

  const fontStyle = { fontFamily: "'Roboto', sans-serif" };

  if (!loggedIn) {
    return (
      <div className="h-screen bg-[#E8F5E9] flex items-center justify-center" style={fontStyle}>
        <div className="w-full max-w-[430px] h-full overflow-hidden">
          <LoginScreen
            onLogin={(r) => {
              setRole(r);
              setLoggedIn(true);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#F7F5F0] flex items-center justify-center" style={fontStyle}>
      <div className="w-full max-w-[430px] h-full flex flex-col overflow-hidden bg-[#F7F5F0] relative">

        {/* RF04 + RNF01 — Firebase notification banner (Volunteer only) */}
        {showNotification && role === "volunteer" && (
          <div className="flex-shrink-0 bg-[#FF8F00] px-4 py-3 flex items-start gap-3 shadow-lg z-30">
            <Bell size={17} color="white" className="flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-sm leading-snug">
                Turno en 1 hora: Riego de Hortalizas
              </p>
              <p className="text-white/80 text-xs mt-0.5">
                Plaza Las Heras, Parcela 4 · Hoy 09:00 hs
              </p>
              <p className="text-white/60 text-[10px] mt-0.5 flex items-center gap-1">
                <Zap size={9} />
                Entregado vía Firebase en &lt;30s — RNF01 Rendimiento
              </p>
            </div>
            <button onClick={() => setShowNotification(false)} className="flex-shrink-0 mt-0.5">
              <X size={16} color="white" />
            </button>
          </div>
        )}

        {/* Screen content */}
        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          {screen === "home" && role === "volunteer" && (
            <VolunteerHome
              onQR={() => setShowQR(true)}
              onReport={() => setScreen("reports")}
              onCalendar={() => setScreen("calendar")}
            />
          )}
          {screen === "home" && role === "coordinator" && (
            <CoordinatorHome onCatalogue={() => setScreen("catalogue")} />
          )}
          {screen === "calendar" && <CalendarScreen />}
          {screen === "catalogue" && <CatalogueScreen />}
          {screen === "reports" && <ReportsScreen role={role} />}
        </div>

        {/* Sticky bottom nav — RF navigation */}
        <BottomNav screen={screen} setScreen={setScreen} role={role} />

        {/* Modals */}
        {showQR && <QRModal onClose={() => setShowQR(false)} />}
      </div>
    </div>
  );
}
