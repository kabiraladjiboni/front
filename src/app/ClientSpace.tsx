import { useState, useRef, useContext, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { motion } from "motion/react";
import {
  Star, Clock, ChevronRight, ChevronLeft,
  Menu, X, Wrench, BadgeCheck, MessageSquare, Heart,
  CheckCircle,
  Loader2, Camera,
  LayoutDashboard, User, LifeBuoy, LogOut, Bell, Send, Paperclip,
  RefreshCw, Plus, Eye, ChevronUp, Package,
  Wallet, Tag,
  Receipt,
  MapPin, Calendar, Search, Phone, FileText,
  XCircle, Clock3,
  ArrowUpRight,
} from "lucide-react";

import {
  Page, ClientPage, OpenModal,
  inputNormal, FormInput, Toggle, SimpleModal,
} from "./shared";
import { AppContext } from "./useAppStore";
import {
  dashboardApi, demandesApi, conversationsApi, usersApi, favorisApi, contactApi, abonnementsApi, paiementsApi,
  Demande, DevisItem, Proposition, ConversationSummary, ConversationMessage, ApiError, PublicArtisan, SupportTicket, Paiement,
} from "./api";
import { LoadingState, EmptyState, ErrorState, ApiWarning, StatusBadge, relativeTime, useFetch } from "./ui-components";


function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} style={{ width: size, height: size }} className={s <= Math.round(rating) ? "fill-[#e2e221] text-[#e2e221]" : "fill-[#242421]/10 text-[#242421]/10"} />
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// DASHBOARD LAYOUT
// ═══════════════════════════════════════════════════════════════════════════════

const SIDEBAR_ITEMS: { id: ClientPage | "logout"; label: string; Icon: React.ElementType; badge?: string }[] = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "requests", label: "Mes demandes", Icon: Package, badge: "3" },
  { id: "quotes", label: "Devis", Icon: Receipt },
  { id: "messages", label: "Messages", Icon: MessageSquare, badge: "2" },
  { id: "payments", label: "Paiements", Icon: Wallet },
  { id: "favorites", label: "Favoris", Icon: Heart },
  { id: "subscription", label: "Abonnement", Icon: Star },
  { id: "client-profile", label: "Profil", Icon: User },
  { id: "logout", label: "Support", Icon: LifeBuoy },
];

function DashboardLayout({
  clientPage, setClientPage, setPage, openModal, children,
}: {
  clientPage: ClientPage; setClientPage: (p: ClientPage) => void;
  setPage: (p: Page) => void; openModal: OpenModal; children: React.ReactNode;
}) {
  const store = useContext(AppContext);
  const user = store?.currentUser;
  const notifCount = store?.notificationsUnreadCount ?? 0;
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleNav = (id: ClientPage | "logout") => {
    if (id === "logout") {
      store?.logout();
      setPage("home");
      toast.success("Déconnexion réussie");
      return;
    }
    setClientPage(id as ClientPage);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#e9eae5] flex">
      {/* ── Sidebar desktop ── */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-60 bg-[#242421] z-40">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/8">
          <button onClick={() => setPage("home")} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-[#b6f022] rounded-lg flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4 text-[#242421]" />
            </div>
            <span className="font-display font-black text-base text-white">Benin<span className="text-[#b6f022]">Artisan</span></span>
          </button>
        </div>

        {/* User */}
        <div className="px-4 py-4 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl overflow-hidden bg-[#e9eae5] shrink-0 flex items-center justify-center">
              {user?.photo
                ? <img src={user.photo} alt={user.prenom} className="w-full h-full object-cover" />
                : <User className="w-4 h-4 text-[#5a5a57]" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm truncate">{user ? `${user.prenom} ${user.nom}` : "—"}</p>
              <p className="text-white/40 text-xs truncate">{user?.email || ""}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {SIDEBAR_ITEMS.map(({ id, label, Icon }) => {
            const isActive = clientPage === id;
            const isLogout = id === "logout";
            if (isLogout) return (
              <div key={id} className="pt-3 mt-3 border-t border-white/8 space-y-0.5">
                <button onClick={() => handleNav("support")} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${clientPage === "support" ? "bg-[#b6f022] text-[#242421]" : "text-white/50 hover:text-white hover:bg-white/6"}`}>
                  <LifeBuoy className="w-4 h-4 shrink-0" />
                  <span>Support</span>
                </button>
                <button onClick={() => handleNav("logout")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-400 hover:bg-red-400/8 transition-all text-sm font-medium">
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Déconnexion</span>
                </button>
              </div>
            );
            return (
              <button key={id} onClick={() => handleNav(id as ClientPage)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${isActive ? "bg-[#b6f022] text-[#242421]" : "text-white/55 hover:text-white hover:bg-white/6"}`}>
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
                {SIDEBAR_ITEMS.find((i) => i.id === id)?.badge && <span className="ml-auto w-5 h-5 bg-[#b6f022] text-[#242421] text-xs font-black rounded-full flex items-center justify-center"
                  style={isActive ? { backgroundColor: "#242421", color: "#b6f022" } : {}}>{SIDEBAR_ITEMS.find((i) => i.id === id)?.badge}</span>}
              </button>
            );
          })}
        </nav>

        {/* CTA */}
        <div className="px-4 pb-5">
          <button onClick={() => openModal("post-request")} className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" /> Nouvelle demande
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col lg:ml-60">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#242421]/8 shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-6 h-14">
            {/* Mobile: hamburger + logo */}
            <button onClick={() => setMobileNavOpen(!mobileNavOpen)} className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-[#e9eae5] text-[#242421] transition-colors">
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-7 h-7 bg-[#b6f022] rounded-lg flex items-center justify-center">
                <Wrench className="w-3.5 h-3.5 text-[#242421]" />
              </div>
              <span className="font-display font-black text-sm text-[#242421]">Benin<span className="text-[#386f21]">Artisan</span></span>
            </div>

            {/* Desktop: page title */}
            <div className="hidden lg:flex items-center gap-2">
              <span className="text-[#5a5a57] text-sm">Espace client</span>
              <ChevronRight className="w-4 h-4 text-[#242421]/25" />
              <span className="text-[#242421] font-semibold text-sm">
                {SIDEBAR_ITEMS.find((i) => i.id === clientPage)?.label || "Dashboard"}
              </span>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <button className="relative p-2 rounded-xl hover:bg-[#e9eae5] transition-colors">
                <Bell className="w-5 h-5 text-[#5a5a57]" />
                {notifCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-black rounded-full border border-white flex items-center justify-center px-0.5">
                    {notifCount > 99 ? "99+" : notifCount}
                  </span>
                )}
              </button>
              <button onClick={() => openModal("post-request")} className="hidden sm:flex items-center gap-1.5 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-4 py-2 rounded-xl text-xs transition-all">
                <Plus className="w-3.5 h-3.5" /> Demande
              </button>
              <div className="w-8 h-8 rounded-xl overflow-hidden bg-[#e9eae5] cursor-pointer flex items-center justify-center">
                {user?.photo
                  ? <img src={user.photo} alt="" className="w-full h-full object-cover" />
                  : <User className="w-4 h-4 text-[#5a5a57]" />}
              </div>
            </div>
          </div>
        </header>

        {/* Mobile nav overlay */}
        {mobileNavOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-[#242421]/60" onClick={() => setMobileNavOpen(false)} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} className="absolute left-0 top-0 bottom-0 w-64 bg-[#242421] shadow-2xl flex flex-col">
              <div className="px-5 py-5 border-b border-white/8 flex items-center justify-between">
                <span className="font-display font-black text-white">Menu</span>
                <button onClick={() => setMobileNavOpen(false)} className="text-white/60"><X className="w-5 h-5" /></button>
              </div>
              <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {SIDEBAR_ITEMS.map(({ id, label, Icon }) => {
                  const isLogout = id === "logout";
                  const isActive = clientPage === id;
                  if (isLogout) return (
                    <div key={id} className="pt-3 mt-3 border-t border-white/8 space-y-0.5">
                      <button onClick={() => { handleNav("support"); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/50 hover:text-white hover:bg-white/6 transition-all text-sm font-medium">
                        <LifeBuoy className="w-4 h-4" /><span>Support</span>
                      </button>
                      <button onClick={() => { handleNav("logout"); setMobileNavOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-400 hover:bg-red-400/8 transition-all text-sm font-medium">
                        <LogOut className="w-4 h-4" /><span>Déconnexion</span>
                      </button>
                    </div>
                  );
                  return (
                    <button key={id} onClick={() => handleNav(id as ClientPage)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${isActive ? "bg-[#b6f022] text-[#242421]" : "text-white/55 hover:text-white hover:bg-white/6"}`}>
                      <Icon className="w-4 h-4" /><span>{label}</span>
                    </button>
                  );
                })}
              </nav>
            </motion.div>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-6">{children}</main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#242421]/10 z-30">
          <div className="flex">
            {[
              { id: "dashboard" as ClientPage, Icon: LayoutDashboard, label: "Home" },
              { id: "requests" as ClientPage, Icon: Package, label: "Demandes" },
              { id: "messages" as ClientPage, Icon: MessageSquare, label: "Messages" },
              { id: "payments" as ClientPage, Icon: Wallet, label: "Paiements" },
              { id: "client-profile" as ClientPage, Icon: User, label: "Profil" },
            ].map(({ id, Icon, label }) => (
              <button key={id} onClick={() => setClientPage(id)}
                className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors ${clientPage === id ? "text-[#386f21]" : "text-[#5a5a57]"}`}>
                <Icon className={`w-5 h-5 ${clientPage === id ? "text-[#386f21]" : "text-[#5a5a57]/60"}`} />
                {label}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, Icon, accent = false }: { label: string; value: string | number; sub: string; Icon: React.ElementType; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 flex flex-col gap-3 ${accent ? "bg-[#242421]" : "bg-white"} border border-[#242421]/5 shadow-sm`}>
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accent ? "bg-[#b6f022]" : "bg-[#e9eae5]"}`}>
          <Icon className={`w-5 h-5 ${accent ? "text-[#242421]" : "text-[#386f21]"}`} />
        </div>
        <ChevronUp className={`w-4 h-4 ${accent ? "text-[#b6f022]/50" : "text-[#b6f022]"}`} />
      </div>
      <div>
        <p className={`font-display font-black text-2xl ${accent ? "text-white" : "text-[#242421]"}`}>{value}</p>
        <p className={`text-xs font-semibold mt-0.5 ${accent ? "text-white/60" : "text-[#5a5a57]"}`}>{label}</p>
        <p className={`text-xs mt-1 ${accent ? "text-[#b6f022]/60" : "text-[#242421]/30"}`}>{sub}</p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CLIENT PAGES
// ═══════════════════════════════════════════════════════════════════════════════

// 1. DASHBOARD CLIENT
function ClientDashboardPage({ setClientPage, openModal }: { setClientPage: (p: ClientPage) => void; openModal: OpenModal }) {
  const store = useContext(AppContext);
  const user = store?.currentUser;
  const { data: dashData, loading: dashLoading } = useFetch(() => dashboardApi.client().then((r) => r.data), []);
  // demandesApi.list() ne supporte pas de filtre côté backend — on filtre côté client
  const { data: reqRes2, loading: reqLoading } = useFetch(() => demandesApi.list(), []);
  const activeRequest: Demande | null = (reqRes2?.data ?? []).find((d) => ["validee", "liste_proposee", "artisan_selectionne", "en_cours"].includes(d.statut)) ?? null;

  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[#5a5a57] text-sm capitalize">{today}</p>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#242421] mt-0.5">
              Bonjour {user?.prenom ?? "—"}, <span className="text-[#386f21]">que souhaitez-vous faire aujourd{"'"}hui ?</span>
            </h1>
          </div>
          <div className="flex gap-2 shrink-0">
            <button onClick={() => setClientPage("requests")} className="border border-[#242421]/15 hover:border-[#b6f022] text-[#242421] text-sm font-medium px-4 py-2.5 rounded-xl transition-all">
              Mes demandes
            </button>
            <button onClick={() => openModal("post-request")} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Nouvelle demande
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {dashLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5 animate-pulse">
              <div className="h-3 w-20 bg-[#242421]/8 rounded mb-3" />
              <div className="h-7 w-12 bg-[#242421]/8 rounded" />
            </div>
          ))
        ) : (
          <>
            <StatCard label="Demandes actives" value={dashData?.demandes_en_cours ?? 0} sub="En cours" Icon={Package} accent />
            <StatCard label="Total demandes" value={dashData?.total_demandes ?? 0} sub="Depuis l'inscription" Icon={FileText} />
            <StatCard label="Dépenses totales" value={dashData?.total_depenses ? `${Math.round(dashData.total_depenses / 1000)}K` : "0"} sub="FCFA" Icon={Wallet} />
            <StatCard label="Missions terminées" value={dashData?.demandes_terminees ?? 0} sub="Complétées" Icon={CheckCircle} />
          </>
        )}
      </motion.div>

      {/* Active request */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-base text-[#242421]">Demande en cours</h2>
            <button onClick={() => setClientPage("requests")} className="text-xs text-[#386f21] font-semibold hover:text-[#6db916] transition-colors">Voir toutes →</button>
          </div>
          {reqLoading ? (
            <div className="bg-[#e9eae5] rounded-xl p-4 animate-pulse h-16" />
          ) : activeRequest ? (
            <div className="bg-[#e9eae5] rounded-xl p-4 flex flex-col sm:flex-row gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-11 h-11 bg-[#b6f022] rounded-xl flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-[#242421]" />
                </div>
                <div>
                  <p className="font-bold text-[#242421] text-sm">{activeRequest.categorie?.nom ?? "Demande"}</p>
                  <p className="text-[#5a5a57] text-xs mt-0.5">{activeRequest.localisation ?? "–"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <StatusBadge status={activeRequest.statut} />
              </div>
            </div>
          ) : (
            <EmptyState icon={Package} title="Aucune demande en cours" description="Créez votre première demande pour trouver un artisan."
              action={{ label: "Créer une demande", onClick: () => openModal("post-request") }} />
          )}
        </div>
      </motion.div>
    </div>
  );
}

// 2. MES DEMANDES
function ClientRequestsPage({ setClientPage, openModal, setSelectedRequestId }: { setClientPage: (p: ClientPage) => void; openModal: OpenModal; setSelectedRequestId: (id: string) => void }) {
  const [filterStatus, setFilterStatus] = useState("all");
  const { data: reqRes, loading, error, refetch } = useFetch(() => demandesApi.list(), []);
  const allRequests: Demande[] = reqRes?.data ?? [];

  const statuses = [
    { id: "all", label: "Toutes" },
    { id: "en_attente_validation", label: "En attente" },
    { id: "validee", label: "Validée" },
    { id: "liste_proposee", label: "Artisans proposés" },
    { id: "artisan_selectionne", label: "Artisan sélectionné" },
    { id: "en_cours", label: "En cours" },
    { id: "terminee", label: "Terminée" },
    { id: "annulee", label: "Annulée" },
  ];

  const filtered = allRequests.filter((r) => filterStatus === "all" || r.statut === filterStatus);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black text-2xl text-[#242421]">Mes demandes</h1>
          <p className="text-[#5a5a57] text-sm mt-0.5">{allRequests.length} demandes au total</p>
        </div>
        <button onClick={() => openModal("post-request")} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-1.5 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Nouvelle demande
        </button>
      </motion.div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#242421]/5">
        <div className="flex flex-wrap gap-2">
          {statuses.map((s) => (
            <button key={s.id} onClick={() => setFilterStatus(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filterStatus === s.id ? "bg-[#242421] text-[#b6f022]" : "bg-[#e9eae5] text-[#5a5a57] hover:bg-[#242421]/10"}`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <LoadingState label="Chargement des demandes..." />}
      {error && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger vos demandes" />}

      {!loading && (
        <>
        {/* Table desktop */}
        <div className="hidden sm:block bg-white rounded-2xl shadow-sm border border-[#242421]/5 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#e9eae5]">
              {["Service", "Référence", "Date", "Ville", "Statut", "Devis", "Action"].map((h) => (
                <th key={h} className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-[#5a5a57]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9eae5]/60">
            {filtered.map((req) => (
              <tr key={req.id_demande} className="hover:bg-[#f8f9f4] transition-colors">
                <td className="px-5 py-4 font-semibold text-[#242421] text-sm">{req.categorie?.nom ?? "–"}</td>
                <td className="px-5 py-4 font-mono text-xs text-[#5a5a57]">{req.id_demande.slice(0, 8)}</td>
                <td className="px-5 py-4 text-xs text-[#5a5a57]">{relativeTime(req.created_at)}</td>
                <td className="px-5 py-4 text-xs text-[#5a5a57] max-w-[120px] truncate">{req.localisation ?? "–"}</td>
                <td className="px-5 py-4"><StatusBadge status={req.statut} /></td>
                <td className="px-5 py-4 text-sm font-bold text-[#242421]">
                  <span className="text-[#5a5a57]">–</span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => { setSelectedRequestId(req.id_demande); setClientPage("request-detail"); }} className="text-xs bg-[#e9eae5] hover:bg-[#b6f022]/20 text-[#242421] font-semibold px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                      <Eye className="w-3 h-3" /> Voir
                    </button>
                    {req.statut === "annulee" && (
                      <button onClick={() => openModal("post-request")} className="text-xs bg-[#b6f022]/20 hover:bg-[#b6f022]/40 text-[#386f21] font-semibold px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                        <RefreshCw className="w-3 h-3" /> Relancer
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && (
          <EmptyState icon={Package} title="Aucune demande" description="Aucune demande ne correspond à vos filtres."
            action={{ label: "Créer une demande", onClick: () => openModal("post-request") }} />
        )}
      </div>

      {/* Cards mobile */}
      <div className="sm:hidden space-y-3">
        {filtered.map((req) => (
          <div key={req.id_demande} className="bg-white rounded-2xl p-4 shadow-sm border border-[#242421]/5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#242421] text-sm">{req.categorie?.nom ?? "–"}</span>
                <StatusBadge status={req.statut} />
              </div>
              <span className="font-mono text-xs text-[#5a5a57]">{req.id_demande.slice(0, 8)}</span>
            </div>
            <div className="text-xs text-[#5a5a57] space-y-1 mb-3">
              <p className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {relativeTime(req.created_at)}</p>
              <p className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /> {req.localisation ?? "–"}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setSelectedRequestId(req.id_demande); setClientPage("request-detail"); }} className="flex-1 bg-[#242421] text-white font-semibold text-xs py-2.5 rounded-xl transition-colors">Voir détail</button>
            </div>
          </div>
        ))}
        {!filtered.length && <EmptyState icon={Package} title="Aucune demande" description="Créez votre première demande."
          action={{ label: "Créer une demande", onClick: () => openModal("post-request") }} />}
        </div>
        </>
      )}
    </div>
  );
}

// 3. DÉTAIL DEMANDE
function ClientRequestDetailPage({ setClientPage, openModal, selectedRequestId }: { setClientPage: (p: ClientPage) => void; openModal: OpenModal; selectedRequestId: string | null }) {
  const reqId = selectedRequestId ?? "";
  const { data: reqRes, loading: reqLoading, error: reqError, refetch: reqRefetch } = useFetch(() => demandesApi.getOne(reqId), [reqId]);
  const { data: devisRes, loading: devisLoading, setData: setDevisData } = useFetch(() => demandesApi.getDevis(reqId), [reqId]);
  const { data: propRes, loading: propLoading, refetch: propRefetch } = useFetch(() => demandesApi.getPropositions(reqId), [reqId]);

  const req: Demande | null = reqRes?.data ?? null;
  const quotes: DevisItem[] = devisRes?.data ?? [];
  const propositions: Proposition[] = propRes?.data ?? [];

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [annulerLoading, setAnnulerLoading] = useState(false);

  const handleAccepterDevis = async (q: DevisItem) => {
    setActionLoading(q.id_devis);
    try {
      const res = await demandesApi.repondreDevis(reqId, q.id_devis, "accepter");
      setDevisData((prev: unknown) => {
        if (!prev) return prev;
        const p = prev as { data: DevisItem[] };
        return { ...p, data: p.data.map((d) => d.id_devis === q.id_devis ? res.data : d) };
      });
      toast.success("Devis accepté !");
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        Object.values(err.fieldErrors).flat().forEach((msg) => toast.error(msg));
      } else {
        toast.error("Impossible d'accepter le devis.");
      }
    }
    finally { setActionLoading(null); }
  };

  const handleRefuserDevis = async (q: DevisItem) => {
    setActionLoading(q.id_devis + "-refus");
    try {
      const res = await demandesApi.repondreDevis(reqId, q.id_devis, "refuser");
      setDevisData((prev: unknown) => {
        if (!prev) return prev;
        const p = prev as { data: DevisItem[] };
        return { ...p, data: p.data.map((d) => d.id_devis === q.id_devis ? res.data : d) };
      });
      toast.success("Devis refusé.");
    } catch { toast.error("Impossible de refuser le devis."); }
    finally { setActionLoading(null); }
  };

  const handleAnnuler = async () => {
    setAnnulerLoading(true);
    try {
      await demandesApi.annuler(reqId);
      toast.success("Demande annulée.");
      setClientPage("requests");
    } catch { toast.error("Impossible d'annuler la demande."); }
    finally { setAnnulerLoading(false); }
  };

  // PUT /demandes/{id}/propositions/{propositionId}/selectionner — le client
  // choisit l'un des artisans qui ont été proposés pour sa demande.
  const selectProposition = async (propositionId: string) => {
    setActionLoading(`select-${propositionId}`);
    try {
      await demandesApi.selectionnerProposition(reqId, propositionId);
      toast.success("Artisan sélectionné !");
      reqRefetch();
      propRefetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de sélectionner cet artisan");
    } finally { setActionLoading(null); }
  };

  if (!reqId) return null;

  if (reqLoading) return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => setClientPage("requests")} className="p-2 rounded-xl hover:bg-white border border-[#242421]/10 transition-colors">
          <ChevronLeft className="w-5 h-5 text-[#5a5a57]" />
        </button>
        <div className="h-6 w-48 bg-[#e9eae5] rounded-lg animate-pulse" />
      </div>
      <LoadingState label="Chargement de la demande..." />
    </div>
  );

  if (reqError || !req) return (
    <div className="max-w-4xl mx-auto space-y-5">
      <button onClick={() => setClientPage("requests")} className="flex items-center gap-2 text-sm text-[#5a5a57] hover:text-[#242421] transition-colors">
        <ChevronLeft className="w-4 h-4" /> Retour
      </button>
      <ErrorState error={reqError ?? new Error("Demande introuvable")} onRetry={reqRefetch} label="Impossible de charger la demande" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <button onClick={() => setClientPage("requests")} className="p-2 rounded-xl hover:bg-white border border-[#242421]/10 transition-colors">
          <ChevronLeft className="w-5 h-5 text-[#5a5a57]" />
        </button>
        <div>
          <h1 className="font-display font-black text-xl text-[#242421]">{req.categorie?.nom ?? "Demande"}</h1>
          <p className="text-[#5a5a57] text-sm">{relativeTime(req.created_at)}</p>
        </div>
        <StatusBadge status={req.statut} />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Summary */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
            <h2 className="font-bold text-[#242421] mb-4 text-sm">Résumé</h2>
            <div className="space-y-2.5 text-sm">
              {[
                { label: "Service", val: req.categorie?.nom ?? "–" },
                { label: "Localisation", val: req.localisation ?? "–" },
                { label: "Parcours", val: req.parcours === "A_standard" ? "Prestation standardisée" : "Grands travaux (devis)" },
                ...(req.date_souhaitee ? [{ label: "Date souhaitée", val: relativeTime(req.date_souhaitee) }] : []),
                ...(req.budget_estimatif ? [{ label: "Budget estimatif", val: `${req.budget_estimatif.toLocaleString()} FCFA` }] : []),
                ...(req.description ? [{ label: "Description", val: req.description }] : []),
              ].map(({ label, val }) => (
                <div key={label} className="flex items-start gap-3">
                  <span className="text-[#5a5a57] w-32 shrink-0">{label}</span>
                  <span className="font-semibold text-[#242421]">{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Propositions */}
          {propositions.length > 0 && (
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
              <h2 className="font-bold text-[#242421] mb-4 text-sm">Artisans intéressés ({propositions.length})</h2>
              {propLoading ? (
                <div className="space-y-2">{[1,2].map((i) => <div key={i} className="h-12 bg-[#e9eae5] rounded-xl animate-pulse" />)}</div>
              ) : (
                <div className="space-y-2">
                  {propositions.map((p) => (
                    <div key={p.id_proposition} className="flex items-center gap-3 p-3 rounded-xl bg-[#f8f9f4]">
                      <div className="w-8 h-8 rounded-lg bg-[#e9eae5] flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-[#5a5a57]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[#242421] text-xs">{p.artisan?.prenom} {p.artisan?.nom}</p>
                        <p className="text-[#5a5a57] text-xs">{relativeTime(p.created_at)}</p>
                      </div>
                      {p.statut === "proposee" ? (
                        <button
                          onClick={() => selectProposition(p.id_proposition)}
                          disabled={actionLoading !== null}
                          className="text-xs font-bold bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] px-3 py-1.5 rounded-lg disabled:opacity-50 flex items-center gap-1 shrink-0">
                          {actionLoading === `select-${p.id_proposition}` ? <Loader2 className="w-3 h-3 animate-spin" /> : null} Sélectionner
                        </button>
                      ) : (
                        <StatusBadge status={p.statut} />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Devis */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
            <h2 className="font-bold text-[#242421] mb-4 text-sm">Devis reçus</h2>
            {devisLoading ? (
              <div className="space-y-3">{[1,2].map((i) => <div key={i} className="h-20 bg-[#e9eae5] rounded-xl animate-pulse" />)}</div>
            ) : quotes.length === 0 ? (
              <EmptyState icon={FileText} title="Aucun devis" description="Aucun artisan n'a encore soumis de devis pour cette demande." />
            ) : (
              <div className="space-y-3">
                {quotes.map((q) => {
                  const isAccepte = q.statut === "accepte";
                  const isRefuse = q.statut === "refuse";
                  const artisanName = q.artisan ? `${q.artisan.prenom} ${q.artisan.nom}` : "Artisan";
                  const rating = q.artisan?.note_moyenne != null ? parseFloat(String(q.artisan.note_moyenne)) : 0;
                  return (
                    <div key={q.id_devis} className={`rounded-xl p-4 border-2 transition-all ${isAccepte ? "border-[#b6f022] bg-[#b6f022]/5" : isRefuse ? "border-red-200 bg-red-50/30 opacity-60" : "border-[#242421]/8"}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 rounded-xl bg-[#e9eae5] flex items-center justify-center shrink-0">
                            <User className="w-5 h-5 text-[#5a5a57]" />
                          </div>
                          <div>
                            <p className="font-bold text-[#242421] text-sm">{artisanName}</p>
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 fill-[#e2e221] text-[#e2e221]" />
                              <span className="text-xs text-[#5a5a57]">{rating > 0 ? rating.toFixed(1) : "N/A"}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="text-center">
                            <p className="font-black text-[#242421]">{q.montant_total.toLocaleString()} F</p>
                            <p className="text-xs text-[#5a5a57]">Total</p>
                          </div>
                          <div className="text-center">
                            <p className="font-semibold text-[#242421]">{q.montant_main_oeuvre.toLocaleString()} F</p>
                            <p className="text-xs text-[#5a5a57]">Main d{"'"}œuvre</p>
                          </div>
                        </div>
                      </div>
                      {q.delai_propose && <p className="text-xs text-[#5a5a57] mt-2">Délai : {q.delai_propose}</p>}
                      {q.description && <p className="text-xs text-[#5a5a57] mt-1 italic">{q.description}</p>}
                      <div className="flex gap-2 mt-3 flex-wrap">
                        {isAccepte && <span className="text-xs bg-[#b6f022] text-[#242421] font-bold px-2.5 py-1 rounded-full">Devis accepté</span>}
                        {isRefuse && <span className="text-xs bg-red-100 text-red-600 font-bold px-2.5 py-1 rounded-full">Refusé</span>}
                        {!isAccepte && !isRefuse && (
                          <>
                            <button
                              onClick={() => handleAccepterDevis(q)}
                              disabled={actionLoading === q.id_devis}
                              className="text-xs bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1">
                              {actionLoading === q.id_devis ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />} Accepter
                            </button>
                            <button
                              onClick={() => handleRefuserDevis(q)}
                              disabled={actionLoading === q.id_devis + "-refus"}
                              className="text-xs bg-[#e9eae5] hover:bg-red-100 text-[#242421] hover:text-red-600 font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1">
                              {actionLoading === q.id_devis + "-refus" ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />} Refuser
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar actions */}
        <div className="space-y-4">
          <div className="bg-[#242421] rounded-2xl p-5 text-white">
            <h2 className="font-bold mb-4 text-sm">Actions</h2>
            <div className="space-y-2.5">
              <button onClick={() => setClientPage("messages")} className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2">
                <MessageSquare className="w-4 h-4" /> Messagerie
              </button>
              {["brouillon", "en_attente_validation", "validee", "liste_proposee"].includes(req.statut) && (
                <button
                  onClick={handleAnnuler}
                  disabled={annulerLoading}
                  className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-300 font-medium py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                  {annulerLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />} Annuler la demande
                </button>
              )}
            </div>
          </div>

          {/* Request info card */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
            <h2 className="font-bold text-[#242421] mb-4 text-sm">Informations</h2>
            <div className="space-y-2 text-xs text-[#5a5a57]">
              <p>ID: <span className="font-mono text-[#242421]">{req.id_demande.slice(0, 8)}</span></p>
              <p>Créée: {relativeTime(req.created_at)}</p>
              {req.localisation && <p>Localisation: {req.localisation}</p>}
              {req.prix_final != null && <p>Prix final: <span className="font-bold text-[#242421]">{req.prix_final.toLocaleString()} FCFA</span></p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. MESSAGES
function ClientMessagesPage({ openModal }: { openModal: OpenModal }) {
  const store = useContext(AppContext);
  const currentUserId = store?.currentUser?.id_utilisateur;

  const [activeConv, setActiveConv] = useState<ConversationSummary | null>(null);
  const [localMessages, setLocalMessages] = useState<Record<string, ConversationMessage[]>>({});
  const [message, setMessage] = useState("");
  const [showAttach, setShowAttach] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  const { data: convRes, loading: convsLoading } = useFetch(() => conversationsApi.list().then((r) => r.data), []);
  const conversations: ConversationSummary[] = convRes ?? [];

  const loadMessages = useCallback(async (convId: string) => {
    setLoadingMsgs(true);
    try {
      const res = await conversationsApi.getOne(convId);
      setLocalMessages((p) => ({ ...p, [convId]: res.data.messages ?? [] }));
    } catch {
      toast.error("Impossible de charger les messages");
    } finally {
      setLoadingMsgs(false);
    }
  }, []);

  useEffect(() => {
    if (activeConv) loadMessages(activeConv.id_conversation);
  }, [activeConv, loadMessages]);

  const msgs = activeConv ? (localMessages[activeConv.id_conversation] || []) : [];
  const otherParty = (conv: ConversationSummary) => conv.client?.id === currentUserId ? conv.artisan : conv.client;

  const sendMsg = async () => {
    if (!message.trim() || !activeConv || sending) return;
    setSending(true);
    try {
      const res = await conversationsApi.sendMessage(activeConv.id_conversation, message);
      const cid = activeConv.id_conversation;
      setLocalMessages((p) => ({ ...p, [cid]: [...(p[cid] || []), res.data] }));
      setMessage("");
      setTimeout(() => chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" }), 50);
    } catch { toast.error("Impossible d'envoyer le message"); }
    finally { setSending(false); }
  };

  const ChatPanel = () => {
    const other = otherParty(activeConv!);
    return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#e9eae5] flex items-center gap-3 bg-white shrink-0">
        <button onClick={() => setActiveConv(null)} className="md:hidden p-1.5 rounded-xl hover:bg-[#e9eae5] transition-colors shrink-0">
          <ChevronLeft className="w-5 h-5 text-[#242421]" />
        </button>
        <div className="relative w-9 h-9 rounded-xl overflow-hidden bg-[#e9eae5] shrink-0 flex items-center justify-center">
          <User className="w-4 h-4 text-[#5a5a57]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-[#242421] text-sm truncate">
            {other?.prenom ?? ""} {other?.nom ?? "Conversation"}
          </p>
          <p className="text-xs text-[#5a5a57]">Répond sous 1h</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button className="p-2 rounded-xl hover:bg-[#e9eae5] transition-colors text-[#5a5a57]">
            <Phone className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f8f9f4]">
        {loadingMsgs && msgs.length === 0 ? (
          <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-[#386f21]" /></div>
        ) : msgs.length === 0 ? (
          <p className="text-center text-xs text-[#5a5a57] py-10">Aucun message. Démarrez la conversation !</p>
        ) : null}
        {msgs.map((msg) => {
          const isMine = msg.id_expediteur === currentUserId;
          return (
            <div key={msg.id_message} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
              {!isMine && (
                <div className="w-7 h-7 rounded-full bg-[#e9eae5] overflow-hidden mr-2 self-end shrink-0 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-[#5a5a57]" />
                </div>
              )}
              <div className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 ${isMine ? "bg-[#b6f022] text-[#242421] rounded-br-sm" : "bg-white text-[#242421] rounded-bl-sm shadow-sm"}`}>
                <p className="text-sm leading-relaxed">{msg.contenu}</p>
                <p className={`text-[10px] mt-1 ${isMine ? "text-[#242421]/45 text-right" : "text-[#5a5a57]"}`}>{relativeTime(msg.created_at)}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Attachments strip */}
      {showAttach && (
        <div className="px-3 py-2 flex gap-2 border-t border-[#e9eae5] bg-white shrink-0">
          {["Photo", "Document"].map((t) => (
            <button key={t} onClick={() => setShowAttach(false)}
              className="text-xs bg-[#e9eae5] hover:bg-[#b6f022]/20 text-[#5a5a57] hover:text-[#386f21] font-semibold px-3 py-1.5 rounded-lg transition-colors">
              {t}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t border-[#e9eae5] bg-white flex items-end gap-2 shrink-0">
        <button onClick={() => setShowAttach(!showAttach)}
          className={`p-2.5 rounded-xl transition-colors shrink-0 ${showAttach ? "bg-[#b6f022]/20 text-[#386f21]" : "hover:bg-[#e9eae5] text-[#5a5a57]"}`}>
          <Paperclip className="w-4 h-4" />
        </button>
        <div className="flex-1 bg-[#e9eae5] rounded-xl px-3.5 py-2.5">
          <input value={message} onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMsg()}
            placeholder="Écrire un message..."
            className="w-full bg-transparent text-sm text-[#242421] outline-none placeholder:text-[#242421]/30" />
        </div>
        <button onClick={sendMsg} disabled={!message.trim() || sending}
          className="w-9 h-9 bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] rounded-xl transition-all shrink-0 flex items-center justify-center disabled:opacity-40">
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
  };

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
        {!activeConv && <h1 className="font-display font-black text-2xl text-[#242421]">Messages</h1>}
      </motion.div>

      {/* Mobile: full-screen overlay */}
      {activeConv && (
        <div className="md:hidden fixed inset-0 z-50 bg-white flex flex-col" style={{ top: 0 }}>
          <ChatPanel />
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-[#242421]/5 overflow-hidden"
        style={{ height: "calc(100vh - 200px)", minHeight: 500 }}>
        <div className="flex h-full">

          {/* Conversation list */}
          <div className={`flex flex-col border-r border-[#e9eae5] ${activeConv ? "hidden md:flex md:w-72 shrink-0" : "w-full md:w-72 md:shrink-0"}`}>
            <div className="p-3 border-b border-[#e9eae5] shrink-0">
              <div className="flex items-center gap-2 bg-[#e9eae5] rounded-xl px-3 py-2">
                <Search className="w-4 h-4 text-[#5a5a57] shrink-0" />
                <input placeholder="Rechercher..." className="flex-1 bg-transparent text-xs text-[#242421] outline-none placeholder:text-[#242421]/30" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#e9eae5]/50">
              {convsLoading && <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-[#386f21]" /></div>}
              {!convsLoading && conversations.length === 0 && (
                <EmptyState icon={MessageSquare} title="Aucune conversation" description="Une conversation s'ouvre automatiquement dès qu'un artisan accepte l'une de vos demandes." />
              )}
              {conversations.map((conv) => {
                const other = otherParty(conv);
                const unread = !!conv.dernier_message && !conv.dernier_message.lu;
                return (
                <button key={conv.id_conversation} onClick={() => setActiveConv(conv)}
                  className={`w-full flex items-start gap-3 p-3.5 text-left hover:bg-[#f8f9f4] transition-colors ${activeConv?.id_conversation === conv.id_conversation ? "bg-[#f8f9f4] border-l-2 border-[#b6f022]" : ""}`}>
                  <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#e9eae5] shrink-0 flex items-center justify-center">
                    <User className="w-5 h-5 text-[#5a5a57]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-semibold text-[#242421] text-sm truncate">{other?.prenom ?? ""} {other?.nom ?? "Conversation"}</p>
                      {conv.dernier_message && <span className="text-[10px] text-[#5a5a57] shrink-0">{relativeTime(conv.dernier_message.created_at)}</span>}
                    </div>
                    <p className="text-[#5a5a57] text-xs truncate mt-0.5">{conv.dernier_message?.contenu || "Démarrer la conversation"}</p>
                    {unread && (
                      <span className="inline-flex mt-1 w-2.5 h-2.5 bg-[#b6f022] rounded-full" />
                    )}
                  </div>
                </button>
                );
              })}
            </div>
          </div>

          {/* Chat panel desktop */}
          <div className={`flex-1 min-w-0 ${activeConv ? "hidden md:flex md:flex-col" : "hidden md:flex md:flex-col"}`}>
            {activeConv ? <ChatPanel /> : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 bg-[#e9eae5] rounded-2xl flex items-center justify-center mb-4">
                  <MessageSquare className="w-8 h-8 text-[#5a5a57]" />
                </div>
                <p className="font-bold text-[#242421] text-base">Sélectionnez une conversation</p>
                <p className="text-[#5a5a57] text-sm mt-1">Choisissez un contact dans la liste pour voir vos échanges.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. PAIEMENTS
// 15. PAIEMENTS — pas de route de liste (GET /paiements) côté client : on
// consulte un paiement par ID (reçu par notification après une demande de
// paiement) ou on en initie un nouveau pour une mission.
function ClientPaymentsPage({ openModal }: { openModal: OpenModal }) {
  const [lookupId, setLookupId] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [payment, setPayment] = useState<Paiement | null>(null);

  const [missionId, setMissionId] = useState("");
  const [methode, setMethode] = useState<"mtn" | "moov" | "carte">("mtn");
  const [paying, setPaying] = useState(false);
  const [refunding, setRefunding] = useState(false);

  const lookup = async () => {
    if (!lookupId.trim()) return;
    setLookupLoading(true);
    try {
      const res = await paiementsApi.getOne(lookupId.trim());
      setPayment(res.data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Paiement introuvable");
      setPayment(null);
    } finally { setLookupLoading(false); }
  };

  const initiate = async () => {
    if (!missionId.trim()) return;
    setPaying(true);
    try {
      const res = await paiementsApi.create({ type: "mission", methode, id_mission: missionId.trim() });
      setPayment(res.data);
      if (res.checkout_url) { toast.success("Redirection vers le paiement..."); window.open(res.checkout_url, "_blank"); }
      else toast.success("Paiement initié");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible d'initier le paiement");
    } finally { setPaying(false); }
  };

  // Un client peut demander un remboursement pour une mission en litige.
  const refund = async () => {
    if (!payment) return;
    setRefunding(true);
    try {
      const res = await paiementsApi.rembourser(payment.id_paiement);
      setPayment(res.data);
      toast.success("Demande de remboursement envoyée");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de demander le remboursement");
    } finally { setRefunding(false); }
  };

  const statutBadge: Record<string, [string, string]> = {
    en_attente: ["En attente", "bg-yellow-100 text-yellow-800"],
    reussi: ["Réussi", "bg-[#b6f022]/20 text-[#386f21]"],
    echoue: ["Échoué", "bg-red-50 text-red-600"],
    rembourse: ["Remboursé", "bg-[#386e69]/12 text-[#386e69]"],
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-black text-2xl text-[#242421]">Paiements</h1>
        <p className="text-[#5a5a57] text-sm mt-0.5">Réglez une mission ou suivez un paiement via MTN, Moov ou carte</p>
      </motion.div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5 space-y-4">
        <h2 className="font-bold text-[#242421] text-sm">Payer une mission</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <FormInput label="ID de la mission" value={missionId} onChange={(e) => setMissionId(e.target.value)} placeholder="ex : 3f9a2e1c-..." />
          <div>
            <label className="text-xs font-semibold text-[#242421] mb-1.5 block">Moyen de paiement</label>
            <div className="flex gap-2">
              {([["mtn", "MTN"], ["moov", "Moov"], ["carte", "Carte"]] as const).map(([val, label]) => (
                <button key={val} onClick={() => setMethode(val)} className={`flex-1 text-xs font-semibold py-2 rounded-lg border transition-all ${methode === val ? "bg-[#242421] text-[#b6f022] border-[#242421]" : "border-[#242421]/15 text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button onClick={initiate} disabled={!missionId.trim() || paying}
          className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-5 py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 flex items-center gap-2">
          {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />} Payer maintenant
        </button>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5 space-y-3">
        <h2 className="font-bold text-[#242421] text-sm">Suivre un paiement</h2>
        <div className="flex gap-2">
          <input value={lookupId} onChange={(e) => setLookupId(e.target.value)} placeholder="ID du paiement..." className={inputNormal + " flex-1"} />
          <button onClick={lookup} disabled={!lookupId.trim() || lookupLoading} className="bg-[#242421] hover:bg-[#242421]/90 text-white font-semibold px-4 py-2.5 rounded-xl text-sm disabled:opacity-50 flex items-center gap-1.5 shrink-0">
            {lookupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Consulter"}
          </button>
        </div>

        {payment && (
          <div className="bg-[#f8f9f4] rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#242421] text-lg">{payment.montant.toLocaleString("fr-FR")} FCFA</span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statutBadge[payment.statut]?.[1] ?? "bg-gray-100 text-gray-600"}`}>{statutBadge[payment.statut]?.[0] ?? payment.statut}</span>
            </div>
            <p className="text-xs text-[#5a5a57]">Type : {payment.type} · Méthode : {payment.methode}</p>
            <p className="text-xs text-[#5a5a57]">Créé le {new Date(payment.created_at).toLocaleDateString("fr-FR")}</p>
            {payment.statut === "reussi" && (
              <button onClick={refund} disabled={refunding} className="mt-2 text-xs font-semibold text-red-600 hover:underline disabled:opacity-50 flex items-center gap-1">
                {refunding && <Loader2 className="w-3 h-3 animate-spin" />} Demander un remboursement (mission en litige)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// 8. SUPPORT — GET /contact/me : suivi des demandes envoyées via le formulaire de contact
function ClientSupportPage({ openModal }: { openModal: OpenModal }) {
  const { data: ticketsRes, loading, error, refetch } = useFetch(() => contactApi.mine(), []);
  const tickets: SupportTicket[] = ticketsRes?.data ?? [];

  const statutBadge: Record<SupportTicket["statut"], [string, string]> = {
    non_lu: ["Envoyé", "bg-[#e9eae5] text-[#5a5a57]"],
    lu: ["En cours de traitement", "bg-yellow-100 text-yellow-800"],
    traite: ["Traité", "bg-[#b6f022]/20 text-[#386f21]"],
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-black text-2xl text-[#242421]">Support</h1>
          <p className="text-[#5a5a57] text-sm mt-0.5">Suivez vos demandes envoyées à notre équipe</p>
        </div>
        <button onClick={() => openModal("support")} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Nouvelle demande
        </button>
      </motion.div>

      {loading && <LoadingState label="Chargement de vos demandes..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger vos demandes" />}

      {!loading && !error && tickets.length === 0 && (
        <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-[#242421]/5">
          <LifeBuoy className="w-12 h-12 text-[#242421]/15 mx-auto mb-4" />
          <p className="text-[#5a5a57] text-lg font-semibold mb-2">Aucune demande envoyée</p>
          <p className="text-[#5a5a57] text-sm max-w-md mx-auto mb-4">Une question, un problème ? Contactez notre équipe, basée à Cotonou.</p>
          <button onClick={() => openModal("support")} className="text-sm font-semibold text-[#386e69] hover:underline">Envoyer une demande →</button>
        </div>
      )}

      {!loading && !error && tickets.length > 0 && (
        <div className="space-y-3">
          {tickets.map((t) => {
            const [label, cls] = statutBadge[t.statut];
            return (
              <div key={t.id_message} className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <p className="font-bold text-[#242421] text-sm">{t.sujet}</p>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${cls}`}>{label}</span>
                </div>
                <p className="text-xs text-[#5a5a57] mb-2">{new Date(t.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
                <p className="text-sm text-[#5a5a57] leading-relaxed">{t.message}</p>
                {t.reponse && (
                  <div className="mt-3 ml-4 pl-4 border-l-2 border-[#b6f022] bg-[#f8f9f4] rounded-r-xl p-3">
                    <p className="text-xs font-bold text-[#242421] mb-1">Réponse de l{"'"}équipe</p>
                    <p className="text-sm text-[#5a5a57]">{t.reponse}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
function ClientFavoritesPage({ openModal }: { openModal: OpenModal }) {
  const { data: favRes, loading, error, refetch } = useFetch(() => favorisApi.list(), []);
  const favoris: PublicArtisan[] = favRes?.data ?? [];
  const [removingId, setRemovingId] = useState<string | null>(null);

  const remove = async (artisanId: string) => {
    setRemovingId(artisanId);
    try {
      await favorisApi.remove(artisanId);
      toast.success("Retiré des favoris");
      refetch();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Erreur lors de la suppression";
      toast.error(msg);
    } finally { setRemovingId(null); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-black text-2xl text-[#242421]">Favoris</h1>
        <p className="text-[#5a5a57] text-sm mt-0.5">Retrouvez facilement vos artisans préférés</p>
      </motion.div>

      {loading && <LoadingState label="Chargement des favoris..." />}
      {error && !loading && <ErrorState message={error.message} onRetry={refetch} />}

      {!loading && !error && favoris.length === 0 && (
        <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-[#242421]/5">
          <Heart className="w-12 h-12 text-[#242421]/15 mx-auto mb-4" />
          <p className="text-[#5a5a57] text-lg font-semibold mb-2">Aucun favori pour le moment</p>
          <p className="text-[#5a5a57] text-sm max-w-md mx-auto">Ajoutez des artisans en favoris depuis leur profil pour les retrouver ici.</p>
        </div>
      )}

      {!loading && !error && favoris.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {favoris.map((a) => {
            const rating = a.note_moyenne != null ? parseFloat(String(a.note_moyenne)) : 0;
            return (
              <div key={a.id} className="bg-white rounded-2xl p-4 shadow-sm border border-[#242421]/5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#e9eae5] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-[#5a5a57]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#242421] text-sm truncate">{a.prenom} {a.nom}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <StarRating rating={rating} size={12} />
                    <span className="text-xs text-[#5a5a57]">{a.ville || "Ville non renseignée"}</span>
                  </div>
                </div>
                <button
                  onClick={() => remove(a.id)}
                  disabled={removingId === a.id}
                  className="w-8 h-8 rounded-full bg-[#e9eae5] hover:bg-red-100 flex items-center justify-center shrink-0 disabled:opacity-50"
                  title="Retirer des favoris">
                  {removingId === a.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" />}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 7. PROFIL CLIENT
function ClientProfilePage({ openModal }: { openModal: OpenModal }) {
  const store = useContext(AppContext);
  const { data: meRes, loading: meLoading, refetch: refetchMe } = useFetch(() => usersApi.me(), []);
  const me = meRes?.data ?? store?.currentUser ?? null;

  const [f, setF] = useState({ nom: "", prenom: "", ville: "" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Password change state
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ password: "", password_confirmation: "" });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (me) {
      setF({ nom: me.nom, prenom: me.prenom, ville: (me as Record<string, unknown>).ville as string ?? "" });
    }
  }, [me?.id_utilisateur]);

  const dirty = !!me && (f.nom !== me.nom || f.prenom !== me.prenom || f.ville !== ((me as Record<string, unknown>).ville as string ?? ""));

  const saveProfile = async () => {
    setProfileSaving(true);
    try {
      await usersApi.updateMe(f);
      toast.success("Profil mis à jour !");
      await refetchMe();
      await store?.refreshUser?.();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Erreur lors de la sauvegarde";
      toast.error(msg);
    } finally { setProfileSaving(false); }
  };

  const onAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      await usersApi.uploadAvatar(file);
      toast.success("Photo de profil mise à jour !");
      await refetchMe();
      await store?.refreshUser?.();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Erreur lors de l'envoi de la photo";
      toast.error(msg);
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const savePassword = async () => {
    if (!pw.password || !pw.password_confirmation) return;
    if (pw.password !== pw.password_confirmation) { toast.error("Les mots de passe ne correspondent pas"); return; }
    setPwSaving(true);
    try {
      await usersApi.changePassword(pw);
      toast.success("Mot de passe modifié !");
      setPw({ password: "", password_confirmation: "" });
      setPwOpen(false);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Erreur lors du changement";
      toast.error(msg);
    } finally { setPwSaving(false); }
  };

  // PUT /users/me/email puis PUT /users/me/email/confirmer — changement
  // d'email en 2 étapes (code à 6 chiffres envoyé à la nouvelle adresse).
  const [editOpen, setEditOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailStep, setEmailStep] = useState<"ask" | "confirm">("ask");
  const [emailCode, setEmailCode] = useState("");
  const [emailSaving, setEmailSaving] = useState(false);

  const requestEmail = async () => {
    if (!newEmail.trim()) return;
    setEmailSaving(true);
    try {
      await usersApi.requestEmailChange(newEmail.trim());
      toast.success("Code envoyé à la nouvelle adresse !");
      setEmailStep("confirm");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de la demande");
    } finally { setEmailSaving(false); }
  };

  const confirmEmail = async () => {
    if (!emailCode.trim()) return;
    setEmailSaving(true);
    try {
      await usersApi.confirmEmailChange(newEmail.trim(), emailCode.trim());
      toast.success("Adresse email mise à jour !");
      setEmailOpen(false); setEmailStep("ask"); setNewEmail(""); setEmailCode("");
      await store?.refreshUser?.();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Code invalide ou expiré");
    } finally { setEmailSaving(false); }
  };

  if (meLoading && !me) return <LoadingState label="Chargement du profil..." />;

  const joinedYear = me ? new Date(me.date_creation).getFullYear() : "—";

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-black text-2xl text-[#242421]">Mon profil</h1>
        <p className="text-[#5a5a57] text-sm mt-0.5">Gérez vos informations personnelles et préférences</p>
      </motion.div>

      {/* Avatar + résumé — lecture seule, édition via la modale ci-dessous */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#e9eae5] flex items-center justify-center shrink-0">
              {me?.photo
                ? <img src={me.photo} alt="" className="w-full h-full object-cover" />
                : <User className="w-8 h-8 text-[#5a5a57]" />}
            </div>
            <div>
              <p className="font-display font-bold text-xl text-[#242421]">
                {me ? `${me.prenom} ${me.nom}` : "—"}
              </p>
              <p className="text-[#5a5a57] text-sm">Client · Membre depuis {joinedYear}</p>
              {(me as Record<string, unknown>)?.ville ? (
                <p className="text-[#5a5a57] text-xs mt-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{(me as Record<string, unknown>).ville as string}</p>
              ) : null}
              {me?.email_verified_at && (
                <span className="inline-flex items-center gap-1 mt-1.5 text-xs bg-[#b6f022]/20 text-[#386f21] font-semibold px-2.5 py-1 rounded-full">
                  <BadgeCheck className="w-3 h-3" /> Vérifié
                </span>
              )}
            </div>
          </div>
          <button onClick={() => setEditOpen(true)}
            className="bg-[#242421] hover:bg-[#242421]/90 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 shrink-0">
            <Camera className="w-4 h-4" /> Modifier le profil
          </button>
        </div>
      </div>

      {editOpen && (
        <SimpleModal title="Modifier le profil" onClose={() => setEditOpen(false)}>
          <div className="px-6 pb-6 pt-4 space-y-5">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#e9eae5] flex items-center justify-center">
                  {me?.photo
                    ? <img src={me.photo} alt="" className="w-full h-full object-cover" />
                    : <User className="w-7 h-7 text-[#5a5a57]" />}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarUploading}
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#242421] text-white flex items-center justify-center shadow-sm disabled:opacity-50">
                  {avatarUploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onAvatarSelected} />
              </div>
              <button onClick={() => fileInputRef.current?.click()} disabled={avatarUploading} className="text-xs font-semibold text-[#386e69] hover:underline disabled:opacity-50">
                {avatarUploading ? "Envoi en cours..." : "Changer la photo"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput label="Prénom" value={f.prenom} onChange={(e) => setF({ ...f, prenom: e.target.value })} />
              <FormInput label="Nom" value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} />
              <FormInput label="Ville" value={f.ville} onChange={(e) => setF({ ...f, ville: e.target.value })} placeholder="Non renseignée" />
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={() => setEditOpen(false)} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm">Annuler</button>
              <button
                onClick={async () => { await saveProfile(); setEditOpen(false); }}
                disabled={profileSaving || !dirty}
                className="flex-1 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-40 flex items-center justify-center gap-2">
                {profileSaving && <Loader2 className="w-4 h-4 animate-spin" />} Enregistrer
              </button>
            </div>
          </div>
        </SimpleModal>
      )}

      {/* Email change — PUT /users/me/email puis /users/me/email/confirmer */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
        <button
          onClick={() => setEmailOpen(!emailOpen)}
          className="w-full flex items-center justify-between">
          <div className="text-left">
            <h2 className="font-bold text-[#242421] text-sm">Adresse email</h2>
            <p className="text-xs text-[#5a5a57] mt-0.5">{me?.email}</p>
          </div>
          <ChevronRight className={`w-4 h-4 text-[#5a5a57] transition-transform ${emailOpen ? "rotate-90" : ""}`} />
        </button>
        {emailOpen && (
          <div className="mt-4 pt-4 border-t border-[#e9eae5] space-y-3">
            {emailStep === "ask" ? (
              <>
                <FormInput label="Nouvelle adresse email" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="nouvelle@adresse.com" />
                <button onClick={requestEmail} disabled={!newEmail.trim() || emailSaving}
                  className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-4 py-2.5 rounded-xl text-sm disabled:opacity-50 flex items-center gap-2">
                  {emailSaving && <Loader2 className="w-4 h-4 animate-spin" />} Envoyer le code de confirmation
                </button>
              </>
            ) : (
              <>
                <p className="text-xs text-[#5a5a57]">Code à 6 chiffres envoyé à <span className="font-semibold">{newEmail}</span></p>
                <FormInput label="Code de confirmation" value={emailCode} onChange={(e) => setEmailCode(e.target.value)} placeholder="123456" />
                <div className="flex gap-2">
                  <button onClick={confirmEmail} disabled={!emailCode.trim() || emailSaving}
                    className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-4 py-2.5 rounded-xl text-sm disabled:opacity-50 flex items-center gap-2">
                    {emailSaving && <Loader2 className="w-4 h-4 animate-spin" />} Confirmer
                  </button>
                  <button onClick={() => setEmailStep("ask")} className="text-xs font-semibold text-[#5a5a57] px-3">Changer d{"'"}adresse</button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Password change */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
        <h2 className="font-bold text-[#242421] mb-4 text-sm">Sécurité du compte</h2>
        <div className="space-y-3">
          <button
            onClick={() => setPwOpen(!pwOpen)}
            className="w-full flex items-center justify-between p-3.5 bg-[#e9eae5] rounded-xl hover:bg-[#e9eae5]/70 transition-colors">
            <span className="font-semibold text-[#242421] text-sm">Modifier le mot de passe</span>
            <ChevronRight className={`w-4 h-4 text-[#5a5a57] transition-transform ${pwOpen ? "rotate-90" : ""}`} />
          </button>
          {pwOpen && (
            <div className="space-y-3 p-4 bg-[#f8f9f4] rounded-xl border border-[#242421]/5">
              <FormInput label="Nouveau mot de passe" type="password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} placeholder="••••••••" />
              <FormInput label="Confirmer le mot de passe" type="password" value={pw.password_confirmation} onChange={(e) => setPw({ ...pw, password_confirmation: e.target.value })} placeholder="••••••••" />
              <div className="flex gap-3 pt-1">
                <button onClick={() => setPwOpen(false)} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm">Annuler</button>
                <button
                  onClick={savePassword}
                  disabled={pwSaving || !pw.password || !pw.password_confirmation}
                  className="flex-1 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  {pwSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Modifier
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Account info read-only */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
        <h2 className="font-bold text-[#242421] mb-4 text-sm">Informations de compte</h2>
        <div className="space-y-2.5 text-sm">
          {[
            { label: "Identifiant", val: me?.id_utilisateur?.slice(0, 8) ?? "—" },
            { label: "Statut", val: me?.statut ?? "—" },
            { label: "Membre depuis", val: joinedYear.toString() },
          ].map(({ label, val }) => (
            <div key={label} className="flex items-center gap-3">
              <span className="text-[#5a5a57] w-28 shrink-0">{label}</span>
              <span className="font-semibold text-[#242421] font-mono text-xs">{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── CLIENT QUOTES PAGE ──────────────────────────────────────────────────────
// Il n'existe pas d'endpoint backend listant tous les devis du client en une
// seule fois : les devis sont exposés par demande (`GET /demandes/{id}/devis`).
// On agrège donc côté client à partir de la vraie liste de demandes, et on
// réutilise les vraies actions (`demandesApi.repondreDevis`) — pas de données
// ni d'actions simulées.
type QuoteWithContext = DevisItem & { demande: Demande };

function ClientQuotesPage({ openModal, setClientPage, setSelectedRequestId }: { openModal: OpenModal; setClientPage: (p: ClientPage) => void; setSelectedRequestId: (id: string) => void }) {
  const [filter, setFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { data: reqRes, loading: reqLoading } = useFetch(() => demandesApi.list(), []);
  const demandes: Demande[] = reqRes?.data ?? [];

  const [quotes, setQuotes] = useState<QuoteWithContext[] | null>(null);
  const [loadingQuotes, setLoadingQuotes] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (reqLoading) return;
    (async () => {
      setLoadingQuotes(true);
      try {
        const results = await Promise.all(
          demandes.filter((d) => d.parcours === "B_grands_travaux").map(async (d) => {
            try {
              const res = await demandesApi.getDevis(d.id_demande);
              return res.data.map((q) => ({ ...q, demande: d }));
            } catch { return []; }
          })
        );
        if (!cancelled) setQuotes(results.flat());
      } finally {
        if (!cancelled) setLoadingQuotes(false);
      }
    })();
    return () => { cancelled = true; };
  }, [reqLoading, demandes.length]);

  const STATUSES = [
    { id: "all", label: "Tous" },
    { id: "en_attente", label: "En attente" },
    { id: "accepte", label: "Acceptés" },
    { id: "refuse", label: "Refusés" },
  ];

  const statusCfg: Record<string, { label: string; cls: string; Icon: React.ElementType }> = {
    en_attente: { label: "En attente", cls: "bg-yellow-100 text-yellow-800", Icon: Clock3 },
    accepte: { label: "Accepté", cls: "bg-[#b6f022]/20 text-[#386f21]", Icon: CheckCircle },
    refuse: { label: "Refusé", cls: "bg-red-50 text-red-600", Icon: XCircle },
  };

  const all = quotes ?? [];
  const filtered = all.filter((q) => filter === "all" || q.statut === filter);

  const respond = async (q: QuoteWithContext, action: "accepter" | "refuser") => {
    setActionLoading(q.id_devis + action);
    try {
      const res = await demandesApi.repondreDevis(q.id_demande, q.id_devis, action);
      setQuotes((prev) => prev ? prev.map((x) => x.id_devis === q.id_devis ? { ...x, ...res.data } : x) : prev);
      toast.success(action === "accepter" ? "Devis accepté !" : "Devis refusé.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Action impossible");
    } finally {
      setActionLoading(null);
    }
  };

  if (reqLoading || loadingQuotes) return <LoadingState label="Chargement des devis..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-black text-2xl text-[#242421]">Devis reçus</h1>
          <p className="text-sm text-[#5a5a57] mt-0.5">{all.filter((q) => q.statut === "en_attente").length} devis en attente de réponse</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUSES.map((s) => (
          <button key={s.id} onClick={() => setFilter(s.id)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filter === s.id ? "bg-[#242421] text-white" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((q) => {
          const sc = statusCfg[q.statut];
          const artisanName = q.artisan ? `${q.artisan.prenom ?? ""} ${q.artisan.nom ?? ""}`.trim() : "Artisan";
          const rating = q.artisan?.note_moyenne != null ? parseFloat(String(q.artisan.note_moyenne)) : 0;
          return (
            <div key={q.id_devis} className="bg-white rounded-2xl border-2 border-transparent shadow-sm hover:shadow-md transition-all p-5">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#e9eae5] flex items-center justify-center shrink-0">
                  <Wrench className="w-5 h-5 text-[#5a5a57]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="font-bold text-[#242421] text-sm">{artisanName || "Artisan"}</p>
                      <p className="text-xs text-[#5a5a57] mt-0.5">{q.demande.categorie?.nom ?? "Demande"} · {q.demande.description?.slice(0, 60) ?? ""}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {sc && (
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${sc.cls}`}>
                          <sc.Icon className="w-3 h-3" />{sc.label}
                        </span>
                      )}
                      <span className="font-display font-black text-[#242421] text-lg">{q.montant_total.toLocaleString()} F</span>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { Icon: Star, label: "Note", val: rating > 0 ? `${rating.toFixed(1)}/5` : "N/A" },
                      { Icon: Clock, label: "Délai", val: q.delai_propose || "—" },
                      { Icon: Wrench, label: "Main d'œuvre", val: `${q.montant_main_oeuvre.toLocaleString()} F` },
                    ].map(({ Icon, label, val }) => (
                      <div key={label} className="bg-[#f8f9f4] rounded-xl p-2 text-center">
                        <Icon className="w-3.5 h-3.5 text-[#386f21] mx-auto mb-1" />
                        <p className="text-[10px] text-[#5a5a57]">{label}</p>
                        <p className="font-bold text-[#242421] text-xs">{val}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-[#5a5a57]">Reçu {relativeTime(q.created_at)}</span>
                    <button onClick={() => { setSelectedRequestId(q.id_demande); setClientPage("request-detail"); }}
                      className="text-xs text-[#386f21] font-semibold hover:underline">Voir la demande →</button>
                  </div>
                </div>
              </div>
              {q.statut === "en_attente" && (
                <div className="mt-4 flex items-center gap-2 flex-wrap border-t border-[#e9eae5] pt-3">
                  <button onClick={() => respond(q, "accepter")} disabled={actionLoading === q.id_devis + "accepter"}
                    className="flex-1 min-w-[120px] bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm transition-all flex items-center justify-center gap-1.5 disabled:opacity-50">
                    {actionLoading === q.id_devis + "accepter" ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />} Accepter
                  </button>
                  <button onClick={() => respond(q, "refuser")} disabled={actionLoading === q.id_devis + "refuser"}
                    className="px-4 py-2.5 rounded-xl border border-red-200 text-red-500 text-sm font-semibold hover:bg-red-50 transition-all disabled:opacity-50">
                    {actionLoading === q.id_devis + "refuser" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refuser"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl">
            <Receipt className="w-10 h-10 text-[#242421]/20 mx-auto mb-3" />
            <p className="text-[#5a5a57] font-medium">Aucun devis dans cette catégorie</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── CLIENT SUBSCRIPTION PAGE ────────────────────────────────────────────────

function ClientSubscriptionPage({ openModal }: { openModal: OpenModal }) {
  const { data: aboRes, loading, error, refetch } = useFetch(() => abonnementsApi.me(), []);
  const current = aboRes?.data ?? null;
  const historique = aboRes?.historique ?? [];
  const isPremium = current?.statut === "actif";
  const [changing, setChanging] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const FREE_FEATURES = [
    { Icon: CheckCircle, text: "Jusqu'à 3 demandes actives", ok: true },
    { Icon: CheckCircle, text: "Accès au catalogue artisans", ok: true },
    { Icon: CheckCircle, text: "Messagerie après engagement", ok: true },
    { Icon: XCircle, text: "Comparaison de devis", ok: false },
    { Icon: XCircle, text: "Appel vidéo avec l'artisan (5 min)", ok: false },
    { Icon: XCircle, text: "Suivi temps réel des missions", ok: false },
    { Icon: XCircle, text: "Demandes illimitées", ok: false },
    { Icon: XCircle, text: "Support prioritaire 7j/7", ok: false },
  ];

  const PREMIUM_FEATURES = [
    { Icon: CheckCircle, text: "Demandes illimitées", ok: true },
    { Icon: CheckCircle, text: "Comparaison avancée de devis", ok: true },
    { Icon: CheckCircle, text: "Appel vidéo avec l'artisan (5 min)", ok: true },
    { Icon: CheckCircle, text: "Suivi temps réel des missions", ok: true },
    { Icon: CheckCircle, text: "Support prioritaire 7j/7", ok: true },
    { Icon: CheckCircle, text: "Historique complet de vos missions", ok: true },
    { Icon: CheckCircle, text: "Badge client Premium", ok: true },
    { Icon: CheckCircle, text: "Accès aux artisans Premium en priorité", ok: true },
  ];

  // PUT /abonnements/{id} — change d'offre (déclenche un nouveau paiement, sans proratisation)
  const changeOffre = async () => {
    if (!current) return;
    setChanging(true);
    try {
      const nouvelleOffre = current.offre === "mensuel" ? "annuel" : "mensuel";
      const res = await abonnementsApi.changerOffre(current.id_abonnement, nouvelleOffre);
      if (res.checkout_url) window.open(res.checkout_url, "_blank");
      toast.success("Changement d'offre initié");
      refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de changer d'offre");
    } finally { setChanging(false); }
  };

  // DELETE /abonnements/{id} — résilie, repasse immédiatement sur l'offre gratuite
  const cancel = async () => {
    if (!current) return;
    setCancelling(true);
    try {
      await abonnementsApi.resilier(current.id_abonnement);
      toast.success("Abonnement résilié");
      refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de résilier");
    } finally { setCancelling(false); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Mon abonnement</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">Gérez votre offre et découvrez les avantages Premium</p>
      </div>

      {loading && <LoadingState label="Chargement de votre abonnement..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger votre abonnement" />}

      {!loading && !error && (
        <>
          {/* Current plan */}
          <div className={`rounded-2xl p-6 border-2 ${isPremium ? "bg-[#386f21] border-[#b6f022]" : "bg-white border-[#242421]/8"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black mb-3 ${isPremium ? "bg-[#b6f022] text-[#242421]" : "bg-[#e9eae5] text-[#5a5a57]"}`}>
                  {isPremium ? <Star className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                  {isPremium ? `Premium · ${current?.offre === "annuel" ? "Annuel" : "Mensuel"}` : "Free"}
                </span>
                <p className={`font-display font-black text-2xl ${isPremium ? "text-white" : "text-[#242421]"}`}>
                  {isPremium ? (current?.offre === "annuel" ? "44 900 FCFA/an" : "4 990 FCFA/mois") : "Gratuit"}
                </p>
                <p className={`text-sm mt-1 ${isPremium ? "text-white/70" : "text-[#5a5a57]"}`}>
                  {isPremium && current?.date_fin ? `Renouvellement le ${new Date(current.date_fin).toLocaleDateString("fr-FR")}` : !isPremium ? "Plan actuel · Passez à Premium pour plus de fonctionnalités" : ""}
                </p>
              </div>
              {isPremium && <BadgeCheck className="w-12 h-12 text-[#b6f022] shrink-0" />}
            </div>
            {isPremium && (
              <div className="flex gap-2 mt-4">
                <button onClick={changeOffre} disabled={changing}
                  className="flex items-center gap-1.5 bg-white/10 hover:bg-white/18 text-white font-semibold px-3.5 py-2 rounded-xl text-xs transition-all disabled:opacity-50">
                  {changing && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Passer en {current?.offre === "annuel" ? "mensuel" : "annuel"}
                </button>
                <button onClick={cancel} disabled={cancelling}
                  className="flex items-center gap-1.5 border border-white/25 hover:bg-white/10 text-white/80 font-semibold px-3.5 py-2 rounded-xl text-xs transition-all disabled:opacity-50">
                  {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Résilier
                </button>
              </div>
            )}
          </div>

          {/* Features comparison */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-[#242421]/8">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-black bg-[#e9eae5] text-[#5a5a57] px-3 py-1.5 rounded-full">Free</span>
                <span className="text-2xl font-display font-black text-[#242421]">Gratuit</span>
              </div>
              <div className="space-y-2.5">
                {FREE_FEATURES.map(({ Icon, text, ok }) => (
                  <div key={text} className="flex items-center gap-2.5 text-sm">
                    <Icon className={`w-4 h-4 shrink-0 ${ok ? "text-[#6db916]" : "text-[#242421]/20"}`} />
                    <span className={ok ? "text-[#242421]" : "text-[#242421]/35"}>{text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#242421] rounded-2xl p-5 border-2 border-[#b6f022]">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-black bg-[#b6f022] text-[#242421] px-3 py-1.5 rounded-full flex items-center gap-1"><Star className="w-3 h-3" /> Premium</span>
                <span className="text-2xl font-display font-black text-white">4 990 F<span className="text-sm font-medium text-white/50">/mois</span></span>
              </div>
              <div className="space-y-2.5">
                {PREMIUM_FEATURES.map(({ Icon, text }) => (
                  <div key={text} className="flex items-center gap-2.5 text-sm">
                    <Icon className="w-4 h-4 shrink-0 text-[#b6f022]" />
                    <span className="text-white">{text}</span>
                  </div>
                ))}
              </div>
              {!isPremium && (
                <button onClick={() => openModal("premium-payment")}
                  className="mt-5 w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-black py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2">
                  <ArrowUpRight className="w-4 h-4" /> Passer à Premium maintenant
                </button>
              )}
            </div>
          </div>

          {!isPremium && (
            <div className="bg-[#b6f022]/10 border border-[#b6f022]/30 rounded-2xl p-5">
              <p className="font-bold text-[#242421] text-sm mb-2">Offre annuelle — économisez 25%</p>
              <p className="text-sm text-[#5a5a57]">Passez à l{"'"}offre annuelle à <strong className="text-[#242421]">44 900 FCFA/an</strong> au lieu de 59 880 FCFA.</p>
              <button onClick={() => openModal("premium-payment")}
                className="mt-3 inline-flex items-center gap-2 bg-[#6db916] hover:bg-[#5da012] text-white font-bold px-4 py-2 rounded-xl text-sm transition-all">
                <Tag className="w-3.5 h-3.5" /> Voir l{"'"}offre annuelle
              </button>
            </div>
          )}

          {historique.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-[#242421]/5 overflow-hidden">
              <p className="px-5 py-3 border-b border-[#e9eae5] font-bold text-[#242421] text-sm">Historique</p>
              <div className="divide-y divide-[#e9eae5]">
                {historique.map((a) => (
                  <div key={a.id_abonnement} className="flex items-center justify-between px-5 py-3 text-sm">
                    <span className="text-[#242421] font-medium">{a.offre === "annuel" ? "Annuel" : "Mensuel"}</span>
                    <span className="text-xs text-[#5a5a57]">{a.date_debut ? new Date(a.date_debut).toLocaleDateString("fr-FR") : "—"} → {a.date_fin ? new Date(a.date_fin).toLocaleDateString("fr-FR") : "—"}</span>
                    <span className="text-xs font-semibold text-[#5a5a57]">{a.statut}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CLIENT SPACE ROUTER
// ═══════════════════════════════════════════════════════════════════════════════

export function ClientSpace({ setPage, openModal, initialClientPage }: { setPage: (p: Page) => void; openModal: OpenModal; initialClientPage?: ClientPage }) {
  const [clientPage, setClientPage] = useState<ClientPage>(initialClientPage ?? "dashboard");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  // Permet à d'autres pages (ex. profil artisan public → "Contacter") de
  // rediriger vers un onglet précis de l'espace client.
  useEffect(() => {
    if (initialClientPage) setClientPage(initialClientPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialClientPage]);

  return (
    <DashboardLayout clientPage={clientPage} setClientPage={setClientPage} setPage={setPage} openModal={openModal}>
      {clientPage === "dashboard" && <ClientDashboardPage setClientPage={setClientPage} openModal={openModal} />}
      {clientPage === "requests" && <ClientRequestsPage setClientPage={setClientPage} openModal={openModal} setSelectedRequestId={setSelectedRequestId} />}
      {clientPage === "request-detail" && <ClientRequestDetailPage setClientPage={setClientPage} openModal={openModal} selectedRequestId={selectedRequestId} />}
      {clientPage === "quotes" && <ClientQuotesPage openModal={openModal} setClientPage={setClientPage} setSelectedRequestId={setSelectedRequestId} />}
      {clientPage === "messages" && <ClientMessagesPage openModal={openModal} />}
      {clientPage === "payments" && <ClientPaymentsPage openModal={openModal} />}
      {clientPage === "favorites" && <ClientFavoritesPage openModal={openModal} />}
      {clientPage === "subscription" && <ClientSubscriptionPage openModal={openModal} />}
      {clientPage === "client-profile" && <ClientProfilePage openModal={openModal} />}
      {clientPage === "support" && <ClientSupportPage openModal={openModal} />}
    </DashboardLayout>
  );
}

export default ClientSpace;
