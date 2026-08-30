import React, { useState, useEffect, useRef, useContext } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  AlertCircle, BadgeCheck, Bell, Calendar, Camera, Check, CheckCircle,
  ChevronDown, ChevronRight, ChevronUp, Clock, Loader2,
  FileCheck, LayoutDashboard, LifeBuoy, LogOut,
  Menu, MessageSquare, Package, Plus, Receipt,
  Search, Send, Star, Trash2, Upload, User, Wallet,
  Wrench, X,
} from "lucide-react";
import { Page, OpenModal, inputBase, inputNormal, inputError, FieldError, FormInput, FormTextarea, PrimaryBtn, SimpleModal } from "./shared";
import { missionsApi, demandesApi, artisansApi, dashboardApi, conversationsApi, avisApi, usersApi, Mission, Proposition, DevisItem, PublicArtisanProfil, PublicReview, CatalogueItem, Certification, DashboardArtisan, ConversationSummary, ConversationMessage, ApiError } from "./api";
import { LoadingState, EmptyState, ErrorState, ApiWarning, StatusBadge, relativeTime, useFetch } from "./ui-components";
import { AppContext } from "./useAppStore";

// ═══════════════════════════════════════════════════════════════════════════════
// ARTISAN SPACE — DATA
// ═══════════════════════════════════════════════════════════════════════════════

type ArtisanPage = "dashboard" | "requests" | "quotes" | "planning" | "services" | "artisan-messages" | "reviews" | "artisan-profile" | "revenues" | "documents";

const ARTISAN_USER = { name: "Artisan" };

// ═══════════════════════════════════════════════════════════════════════════════
// ARTISAN LAYOUT
// ═══════════════════════════════════════════════════════════════════════════════

const ARTISAN_NAV: { id: ArtisanPage | "_support" | "_logout"; label: string; Icon: React.ElementType; badge?: number }[] = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "requests", label: "Demandes reçues", Icon: Package },
  { id: "quotes", label: "Devis", Icon: Receipt },
  { id: "planning", label: "Planning", Icon: Calendar },
  { id: "services", label: "Services & tarifs", Icon: Wrench },
  { id: "artisan-messages", label: "Messages", Icon: MessageSquare },
  { id: "reviews", label: "Avis", Icon: Star },
  { id: "revenues", label: "Revenus", Icon: Wallet },
  { id: "documents", label: "Documents", Icon: FileCheck },
  { id: "artisan-profile", label: "Profil pro", Icon: User },
];

function ArtisanLayout({ artisanPage, setArtisanPage, setPage, openModal, children }: {
  artisanPage: ArtisanPage; setArtisanPage: (p: ArtisanPage) => void;
  setPage: (p: Page) => void; openModal: OpenModal; children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const store = useContext(AppContext);
  const notifCount = store?.notificationsUnreadCount ?? 0;
  const currentUser = store?.currentUser;

  const handleNav = (id: string) => {
    if (id === "_logout") { store?.logout(); setPage("home"); toast.info("Déconnexion réussie"); return; }
    if (id === "_support") { openModal("support"); setMobileOpen(false); return; }
    setArtisanPage(id as ArtisanPage);
    setMobileOpen(false);
    setProfileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#e9eae5] flex">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-60 bg-[#386e69] z-40">
        <div className="px-5 py-5 border-b border-white/10">
          <button onClick={() => setPage("home")} className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#b6f022] rounded-lg flex items-center justify-center shrink-0"><Wrench className="w-4 h-4 text-[#242421]" /></div>
            <span className="font-display font-black text-base text-white">Benin<span className="text-[#b6f022]">Artisan</span></span>
          </button>
        </div>
        {/* Artisan info */}
        <div className="px-4 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white/20 shrink-0 flex items-center justify-center">
              {currentUser?.photo
                ? <img src={currentUser.photo} alt="" className="w-full h-full object-cover object-top" />
                : <User className="w-5 h-5 text-white/60" />}
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#b6f022] rounded-full border-2 border-[#386e69]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-sm truncate">
                {currentUser ? `${currentUser.prenom} ${currentUser.nom}` : ARTISAN_USER.name}
              </p>
              <p className="text-white/50 text-xs truncate">Artisan</p>
            </div>
          </div>
        </div>
        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {ARTISAN_NAV.map(({ id, label, Icon, badge }) => {
            const active = artisanPage === id;
            return (
              <button key={id} onClick={() => handleNav(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${active ? "bg-[#b6f022] text-[#242421]" : "text-white/60 hover:text-white hover:bg-white/10"}`}>
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1 text-left">{label}</span>
                {badge && !active && <span className="w-5 h-5 bg-[#b6f022] text-[#242421] text-[10px] font-black rounded-full flex items-center justify-center">{badge}</span>}
              </button>
            );
          })}
          <div className="pt-3 mt-3 border-t border-white/10 space-y-0.5">
            <button onClick={() => handleNav("_support")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-all text-sm font-medium"><LifeBuoy className="w-4 h-4" /><span>Support</span></button>
            <button onClick={() => handleNav("_logout")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-300/60 hover:text-red-300 hover:bg-red-400/10 transition-all text-sm font-medium"><LogOut className="w-4 h-4" /><span>Déconnexion</span></button>
          </div>
        </nav>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col lg:ml-60">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#242421]/8 shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-6 h-14">
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-[#e9eae5] text-[#242421]">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="hidden lg:flex items-center gap-2 text-sm">
              <span className="text-[#5a5a57]">Espace artisan</span>
              <ChevronRight className="w-4 h-4 text-[#242421]/25" />
              <span className="text-[#242421] font-semibold">{ARTISAN_NAV.find((n) => n.id === artisanPage)?.label || "Dashboard"}</span>
            </div>
            <div className="lg:hidden font-display font-black text-sm text-[#386e69]">Espace Artisan</div>
            {/* Right */}
            <div className="flex items-center gap-2">
              <button className="relative p-2 rounded-xl hover:bg-[#e9eae5] transition-colors">
                <Bell className="w-5 h-5 text-[#5a5a57]" />
                {notifCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-black rounded-full border border-white flex items-center justify-center px-0.5">
                    {notifCount > 99 ? "99+" : notifCount}
                  </span>
                )}
              </button>
              <div className="relative">
                <button onClick={() => setProfileMenuOpen(!profileMenuOpen)} className="flex items-center gap-1.5 hover:bg-[#e9eae5] px-2 py-1.5 rounded-xl transition-colors">
                  <div className="w-7 h-7 rounded-lg overflow-hidden bg-[#e9eae5] flex items-center justify-center">
                    {currentUser?.photo
                      ? <img src={currentUser.photo} alt="" className="w-full h-full object-cover object-top" />
                      : <User className="w-4 h-4 text-[#5a5a57]" />}
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-[#5a5a57] transition-transform ${profileMenuOpen ? "rotate-180" : ""}`} />
                </button>
                {profileMenuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-2xl shadow-xl border border-[#242421]/8 py-2 z-50">
                    <button onClick={() => handleNav("artisan-profile")} className="w-full text-left px-4 py-2.5 text-sm text-[#242421] hover:bg-[#e9eae5] font-medium">Mon profil</button>
                    <button onClick={() => handleNav("artisan-profile")} className="w-full text-left px-4 py-2.5 text-sm text-[#242421] hover:bg-[#e9eae5] font-medium">Paramètres</button>
                    <button onClick={() => { openModal("support"); setProfileMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-[#242421] hover:bg-[#e9eae5] font-medium">Aide</button>
                    <div className="border-t border-[#e9eae5] my-1" />
                    <button onClick={() => { store?.logout(); setPage("home"); setProfileMenuOpen(false); toast.success("Déconnexion réussie"); }} className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 font-medium flex items-center gap-2"><LogOut className="w-3.5 h-3.5" />Déconnexion</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Mobile overlay nav */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-[#242421]/60" onClick={() => setMobileOpen(false)} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} className="absolute left-0 top-0 bottom-0 w-64 bg-[#386e69] shadow-2xl flex flex-col">
              <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
                <span className="font-display font-black text-white text-sm">Espace Artisan</span>
                <button onClick={() => setMobileOpen(false)} className="text-white/60"><X className="w-5 h-5" /></button>
              </div>
              <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {ARTISAN_NAV.map(({ id, label, Icon, badge }) => (
                  <button key={id} onClick={() => handleNav(id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${artisanPage === id ? "bg-[#b6f022] text-[#242421]" : "text-white/60 hover:text-white hover:bg-white/10"}`}>
                    <Icon className="w-4 h-4" /><span className="flex-1 text-left">{label}</span>
                    {badge && artisanPage !== id && <span className="w-5 h-5 bg-[#b6f022] text-[#242421] text-[10px] font-black rounded-full flex items-center justify-center">{badge}</span>}
                  </button>
                ))}
                <div className="pt-3 mt-3 border-t border-white/10 space-y-0.5">
                  <button onClick={() => handleNav("_support")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/50 text-sm font-medium"><LifeBuoy className="w-4 h-4" /><span>Support</span></button>
                  <button onClick={() => handleNav("_logout")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-300/60 text-sm font-medium"><LogOut className="w-4 h-4" /><span>Déconnexion</span></button>
                </div>
              </nav>
            </motion.div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-6">{children}</main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#242421]/10 z-30">
          <div className="flex">
            {([
              { id: "dashboard", Icon: LayoutDashboard, label: "Home" },
              { id: "requests", Icon: Package, label: "Demandes" },
              { id: "planning", Icon: Calendar, label: "Planning" },
              { id: "artisan-messages", Icon: MessageSquare, label: "Messages" },
              { id: "revenues", Icon: Wallet, label: "Revenus" },
            ] as { id: ArtisanPage; Icon: React.ElementType; label: string }[]).map(({ id, Icon, label }) => (
              <button key={id} onClick={() => setArtisanPage(id)}
                className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${artisanPage === id ? "text-[#386e69]" : "text-[#5a5a57]"}`}>
                <Icon className={`w-5 h-5 ${artisanPage === id ? "text-[#386e69]" : "text-[#5a5a57]/60"}`} />
                {label}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ARTISAN PAGES
// ═══════════════════════════════════════════════════════════════════════════════

// 1. DASHBOARD ARTISAN
function ArtisanDashPage({ setArtisanPage }: { setArtisanPage: (p: ArtisanPage) => void }) {
  const store = useContext(AppContext);
  const currentUser = store?.currentUser;
  const { data: dashRes, loading, error, refetch } = useFetch(() => dashboardApi.artisan(), []);
  const dash: DashboardArtisan | null = dashRes?.data ?? null;

  const prenom = currentUser?.prenom ?? "Artisan";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[#5a5a57] text-sm">{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#242421] mt-0.5">
              Bonjour {prenom}, <span className="text-[#386e69]">voici votre activité.</span>
            </h1>
          </div>
          <div className="flex gap-2 shrink-0">
            <button onClick={() => setArtisanPage("planning")} className="border border-[#242421]/15 hover:border-[#386e69] text-[#242421] text-sm font-medium px-4 py-2.5 rounded-xl transition-all">
              Mes disponibilités
            </button>
            <button onClick={() => setArtisanPage("requests")} className="bg-[#386e69] hover:bg-[#2d5a56] text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-1.5">
              <Package className="w-4 h-4" /> Mes demandes
            </button>
          </div>
        </div>
      </motion.div>

      {error && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger le tableau de bord" />}

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading && !dash
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-2xl p-5 bg-white shadow-sm border border-[#242421]/5 animate-pulse">
                <div className="w-10 h-10 bg-[#e9eae5] rounded-xl mb-4" />
                <div className="h-6 bg-[#e9eae5] rounded w-2/3 mb-2" />
                <div className="h-3 bg-[#e9eae5] rounded w-1/2" />
              </div>
            ))
          : [
              { label: "Missions totales", value: dash?.total_missions ?? "—", sub: `${dash?.missions_en_cours ?? 0} en cours`, Icon: Package, accent: false },
              { label: "Revenus totaux", value: dash ? `${(dash.total_revenus / 1000).toFixed(0)}K F` : "—", sub: "FCFA cumulés", Icon: Wallet, accent: true },
              { label: "Note moyenne", value: dash?.note_moyenne != null ? dash.note_moyenne.toFixed(1) : "—", sub: `${dash?.total_avis ?? 0} avis`, Icon: Star, accent: false },
              { label: "Missions finies", value: dash?.missions_terminees ?? "—", sub: "Complétées", Icon: CheckCircle, accent: false },
            ].map(({ label, value, sub, Icon, accent }) => (
              <div key={label} className={`rounded-2xl p-5 flex flex-col gap-3 shadow-sm border border-[#242421]/5 ${accent ? "bg-[#386e69]" : "bg-white"}`}>
                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accent ? "bg-[#b6f022]" : "bg-[#e9eae5]"}`}>
                    <Icon className={`w-5 h-5 ${accent ? "text-[#242421]" : "text-[#386e69]"}`} />
                  </div>
                  <ChevronUp className={`w-4 h-4 ${accent ? "text-[#b6f022]/50" : "text-[#b6f022]"}`} />
                </div>
                <div>
                  <p className={`font-display font-black text-2xl ${accent ? "text-white" : "text-[#242421]"}`}>{value}</p>
                  <p className={`text-xs font-semibold mt-0.5 ${accent ? "text-white/60" : "text-[#5a5a57]"}`}>{label}</p>
                  <p className={`text-xs mt-1 ${accent ? "text-[#b6f022]/60" : "text-[#242421]/30"}`}>{sub}</p>
                </div>
              </div>
            ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Quick actions */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display font-bold text-base text-[#242421]">Actions rapides</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Voir mes demandes", icon: Package, action: () => setArtisanPage("requests") },
                { label: "Gérer le planning", icon: Calendar, action: () => setArtisanPage("planning") },
                { label: "Mes missions", icon: CheckCircle, action: () => setArtisanPage("requests") },
                { label: "Mes revenus", icon: Wallet, action: () => setArtisanPage("revenues") },
              ].map(({ label, icon: Icon, action }) => (
                <button key={label} onClick={action} className="flex items-center gap-3 p-4 bg-[#f8f9f4] hover:bg-[#e9eae5] border border-[#242421]/5 rounded-xl transition-colors text-left">
                  <Icon className="w-5 h-5 text-[#386e69] shrink-0" />
                  <span className="font-semibold text-sm text-[#242421]">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Status summary */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-base text-[#242421]">Statut missions</h2>
              </div>
              {loading && !dash ? (
                <div className="space-y-3">
                  {[1,2,3].map((i) => <div key={i} className="h-8 bg-[#e9eae5] rounded-xl animate-pulse" />)}
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    { label: "En cours", value: dash?.missions_en_cours ?? 0, color: "bg-[#386e69]" },
                    { label: "Terminées", value: dash?.missions_terminees ?? 0, color: "bg-[#b6f022]" },
                    { label: "Total", value: dash?.total_missions ?? 0, color: "bg-[#e9eae5]" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${color}`} />
                      <span className="text-sm text-[#5a5a57] flex-1">{label}</span>
                      <span className="font-black text-[#242421] text-sm">{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Note */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
              <h2 className="font-display font-bold text-base text-[#242421] mb-3">Ma note</h2>
              <div className="flex items-center gap-2 mb-1">
                <Star className="w-6 h-6 text-[#386e69] fill-[#386e69]" />
                <span className="font-display font-black text-3xl text-[#242421]">
                  {dash?.note_moyenne != null ? dash.note_moyenne.toFixed(1) : "—"}
                </span>
                <span className="text-[#5a5a57] text-sm">/5</span>
              </div>
              <p className="text-xs text-[#5a5a57]">{dash?.total_avis ?? 0} avis clients</p>
            </div>
          </motion.div>

          {/* Placeholder urgent requests */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
              <h2 className="font-display font-bold text-base text-[#242421] mb-4">Demandes</h2>
              <p className="text-sm text-[#5a5a57] text-center py-3">Consultez la section<br />«&nbsp;Mes demandes&nbsp;» pour voir<br />les nouvelles demandes.</p>
              <button onClick={() => setArtisanPage("requests")} className="mt-2 w-full bg-[#386e69] hover:bg-[#2d5a56] text-white text-xs font-bold py-2 rounded-lg transition-colors">Voir les demandes</button>
            </div>
          </motion.div>

          {/* Monthly goals */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
              <h2 className="font-display font-bold text-base text-[#242421] mb-4">Répartition missions</h2>
              {dash && dash.total_missions > 0 ? (
                [
                  { label: "En cours", value: dash.missions_en_cours, total: dash.total_missions },
                  { label: "Terminées", value: dash.missions_terminees, total: dash.total_missions },
                ].map(({ label, value, total }) => (
                  <div key={label} className="mb-3 last:mb-0">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-[#5a5a57] font-medium">{label}</span>
                      <span className="font-bold text-[#242421]">{value} / {total}</span>
                    </div>
                    <div className="h-2 bg-[#e9eae5] rounded-full overflow-hidden">
                      <div className="h-full bg-[#386e69] rounded-full transition-all" style={{ width: `${Math.min(100, (value / total) * 100)}%` }} />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#5a5a57] text-center py-2">Aucune donnée disponible.</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// 2. MES MISSIONS & PROPOSITIONS
// GET /artisans/me/missions et GET /artisans/me/propositions débloquent enfin
// le vrai tableau de bord artisan (avant : aucune route pour lister, on ne
// pouvait agir que par ID collé manuellement).
function ArtisanRequestsPage({ setArtisanPage }: { setArtisanPage: (p: ArtisanPage) => void }) {
  const [tab, setTab] = useState<"missions" | "propositions">("missions");
  const [statutFilter, setStatutFilter] = useState<string>("");

  const { data: missionsRes, loading: missionsLoading, error: missionsError, refetch: refetchMissions } = useFetch(
    () => artisansApi.mesMissions((statutFilter || undefined) as any), [statutFilter]
  );
  const missions: Mission[] = missionsRes?.data ?? [];

  const { data: propRes, loading: propLoading, error: propError, refetch: refetchProp } = useFetch(
    () => artisansApi.mesPropositions(), []
  );
  const propositions: Proposition[] = propRes?.data ?? [];

  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const doAction = async (missionId: string, action: "terminer" | "confirmer" | "contester") => {
    setActionLoading(`${missionId}:${action}`);
    try {
      await missionsApi[action](missionId);
      toast.success("Mission mise à jour !");
      refetchMissions();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Action impossible sur cette mission");
    } finally { setActionLoading(null); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-black text-2xl text-[#242421]">Mes missions</h1>
          <p className="text-[#5a5a57] text-sm mt-0.5">Missions confiées et demandes proposées</p>
        </div>
        <button onClick={() => setArtisanPage("quotes")} className="bg-[#386e69] hover:bg-[#2d5a56] text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Soumettre un devis
        </button>
      </motion.div>

      <div className="flex gap-2 bg-white rounded-xl border border-[#242421]/8 p-1.5 w-fit">
        {([["missions", "Missions"], ["propositions", "Propositions"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${tab === id ? "bg-[#242421] text-[#b6f022]" : "text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "missions" && (
        <>
          <div className="flex gap-2 flex-wrap">
            {([["", "Toutes"], ["en_cours", "En cours"], ["terminee", "Terminées"], ["litige", "Contestées"]] as const).map(([val, label]) => (
              <button key={val} onClick={() => setStatutFilter(val)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${statutFilter === val ? "bg-[#242421] text-[#b6f022]" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5] border border-[#242421]/8"}`}>
                {label}
              </button>
            ))}
          </div>

          {missionsLoading && <LoadingState label="Chargement des missions..." />}
          {missionsError && !missionsLoading && <ApiWarning error={missionsError} onRetry={refetchMissions} label="Impossible de charger vos missions" />}

          {!missionsLoading && !missionsError && missions.length === 0 && (
            <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-[#242421]/5">
              <Package className="w-12 h-12 text-[#242421]/15 mx-auto mb-4" />
              <p className="text-[#5a5a57] font-semibold mb-2">Aucune mission {statutFilter ? "dans ce statut" : "pour le moment"}</p>
              <p className="text-[#5a5a57] text-sm max-w-md mx-auto">Vous êtes notifié dès qu{"'"}une demande vous est confiée.</p>
            </div>
          )}

          <div className="space-y-3">
            {missions.map((m) => (
              <div key={m.id_mission} className="bg-white rounded-2xl p-4 shadow-sm border border-[#242421]/5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-[#242421] text-sm truncate">{m.demande?.description || `Mission ${m.id_mission.slice(0, 8)}`}</p>
                    <p className="text-xs text-[#5a5a57] mt-0.5">
                      {m.client ? `${m.client.prenom ?? ""} ${m.client.nom ?? ""}`.trim() : "Client"} · {m.montant_final != null ? `${m.montant_final.toLocaleString("fr-FR")} FCFA` : "Montant à définir"}
                    </p>
                  </div>
                  <StatusBadge status={m.statut} />
                </div>
                {m.statut === "en_cours" && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <button onClick={() => doAction(m.id_mission, "terminer")} disabled={actionLoading !== null}
                      className="flex items-center gap-1.5 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-3 py-1.5 rounded-lg text-xs disabled:opacity-50">
                      {actionLoading === `${m.id_mission}:terminer` ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} Marquer terminée
                    </button>
                    <button onClick={() => doAction(m.id_mission, "contester")} disabled={actionLoading !== null}
                      className="px-3 py-1.5 rounded-lg border border-red-200 text-red-500 text-xs font-semibold hover:bg-red-50 disabled:opacity-50">
                      Contester
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "propositions" && (
        <>
          {propLoading && <LoadingState label="Chargement des propositions..." />}
          {propError && !propLoading && <ApiWarning error={propError} onRetry={refetchProp} label="Impossible de charger vos propositions" />}

          {!propLoading && !propError && propositions.length === 0 && (
            <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-[#242421]/5">
              <Send className="w-12 h-12 text-[#242421]/15 mx-auto mb-4" />
              <p className="text-[#5a5a57] font-semibold mb-2">Aucune proposition reçue</p>
              <p className="text-[#5a5a57] text-sm max-w-md mx-auto">Les demandes proposées directement par un client (mise en relation directe) apparaîtront ici.</p>
            </div>
          )}

          <div className="space-y-3">
            {propositions.map((p) => (
              <div key={p.id_proposition} className="bg-white rounded-2xl p-4 shadow-sm border border-[#242421]/5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-[#242421] text-sm">Demande {p.id_demande.slice(0, 8)}</p>
                  <p className="text-xs text-[#5a5a57] mt-0.5">Proposée le {new Date(p.date_proposition).toLocaleDateString("fr-FR")}</p>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${p.statut === "selectionnee" ? "bg-[#b6f022]/20 text-[#386f21]" : p.statut === "non_retenue" ? "bg-red-50 text-red-600" : "bg-[#e9eae5] text-[#5a5a57]"}`}>
                  {p.statut === "selectionnee" ? "Sélectionnée" : p.statut === "non_retenue" ? "Non retenue" : "En attente"}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Mettre à jour une mission par son identifiant — utile si l'ID vient d'ailleurs (notification, conversation) */}
      <details className="bg-white rounded-2xl shadow-sm border border-[#242421]/5">
        <summary className="p-4 text-sm font-bold text-[#242421] cursor-pointer">Mettre à jour une mission par ID</summary>
        <ManualMissionActionPanel onDone={refetchMissions} />
      </details>
    </div>
  );
}

function ManualMissionActionPanel({ onDone }: { onDone: () => void }) {
  const [missionId, setMissionId] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<Mission | null>(null);

  const doAction = async (action: "terminer" | "confirmer" | "contester") => {
    const id = missionId.trim();
    if (!id) return;
    setActionLoading(action);
    try {
      const res = await missionsApi[action](id);
      setLastResult(res.data);
      toast.success("Mission mise à jour !");
      onDone();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Action impossible sur cette mission");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="px-4 pb-4 space-y-3">
      <input value={missionId} onChange={(e) => setMissionId(e.target.value)} placeholder="ID de la mission..." className={`${inputNormal} font-mono`} />
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => doAction("terminer")} disabled={!missionId.trim() || actionLoading !== null}
          className="flex-1 min-w-[120px] bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-1.5">
          {actionLoading === "terminer" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Terminer
        </button>
        <button onClick={() => doAction("confirmer")} disabled={!missionId.trim() || actionLoading !== null}
          className="flex-1 min-w-[120px] border border-[#242421]/15 hover:border-[#386e69] text-[#242421] font-semibold py-2.5 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-1.5">
          {actionLoading === "confirmer" ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Confirmer
        </button>
        <button onClick={() => doAction("contester")} disabled={!missionId.trim() || actionLoading !== null}
          className="px-4 py-2.5 rounded-xl border border-red-200 text-red-500 text-sm font-semibold hover:bg-red-50 transition-all disabled:opacity-50">
          {actionLoading === "contester" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Contester"}
        </button>
      </div>
      {lastResult && (
        <div className="flex items-center justify-between bg-[#f8f9f4] rounded-xl p-3 text-sm">
          <span className="text-[#5a5a57]">Mission {lastResult.id_mission.slice(0, 8)}</span>
          <StatusBadge status={lastResult.statut} />
        </div>
      )}
    </div>
  );
}

// 3. DEVIS
function ArtisanQuotesPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [qf, setQf] = useState({ demandeId: "", montant_main_oeuvre: "", delai_propose: "", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [sentDevis, setSentDevis] = useState<DevisItem[]>([]);

  const sendQuote = async () => {
    if (!qf.demandeId || !qf.montant_main_oeuvre) return;
    setSubmitting(true);
    setFieldErrors({});
    try {
      const result = await demandesApi.submitDevis(qf.demandeId.trim(), {
        montant_main_oeuvre: parseFloat(qf.montant_main_oeuvre),
        ...(qf.delai_propose ? { delai_propose: qf.delai_propose } : {}),
        ...(qf.description ? { description: qf.description } : {}),
      });
      setSentDevis((prev) => [result.data, ...prev]);
      setShowCreate(false);
      setQf({ demandeId: "", montant_main_oeuvre: "", delai_propose: "", description: "" });
      toast.success("Devis envoyé avec succès !");
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
        Object.values(err.fieldErrors).flat().forEach((msg) => toast.error(msg));
      } else {
        toast.error("Impossible d'envoyer le devis.");
      }
    }
    finally { setSubmitting(false); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-black text-2xl text-[#242421]">Soumettre un devis</h1>
          <p className="text-[#5a5a57] text-sm mt-0.5">{sentDevis.length} devis envoyé{sentDevis.length !== 1 ? "s" : ""} cette session</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="bg-[#386e69] hover:bg-[#2d5a56] text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Nouveau devis
        </button>
      </motion.div>

      {sentDevis.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 shadow-sm border border-[#242421]/5 text-center">
          <FileCheck className="w-10 h-10 text-[#e9eae5] mx-auto mb-3" />
          <p className="font-bold text-[#242421] text-sm">Aucun devis envoyé cette session</p>
          <p className="text-xs text-[#5a5a57] mt-1 mb-4">Soumettez un devis en réponse à une demande client.</p>
          <button onClick={() => setShowCreate(true)} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-4 py-2.5 rounded-xl text-sm">
            Créer un devis
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-[#242421]/5 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#e9eae5]">
                {["Demande ID", "Main d'œuvre", "Total", "Délai", "Statut"].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-[#5a5a57]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9eae5]/60">
              {sentDevis.map((q) => (
                <tr key={q.id_devis} className="hover:bg-[#f8f9f4] transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-[#5a5a57]">{q.id_demande.slice(0, 8)}</td>
                  <td className="px-5 py-4 text-sm text-[#242421]">{q.montant_main_oeuvre.toLocaleString()} F</td>
                  <td className="px-5 py-4 font-bold text-[#242421] text-sm">{q.montant_total.toLocaleString()} F</td>
                  <td className="px-5 py-4 text-xs text-[#5a5a57]">{q.delai_propose ?? "–"}</td>
                  <td className="px-5 py-4"><StatusBadge status={q.statut} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create quote modal */}
      {showCreate && (
        <SimpleModal title="Soumettre un devis" onClose={() => { setShowCreate(false); setFieldErrors({}); }} wide>
          <div className="px-6 pb-6 pt-4 space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">ID de la demande</label>
              <input
                className={`${fieldErrors.id_demande ? inputError : inputNormal} w-full`}
                placeholder="Collez l'identifiant UUID de la demande..."
                value={qf.demandeId}
                onChange={(e) => setQf({ ...qf, demandeId: e.target.value })}
              />
              <FieldError msg={fieldErrors.id_demande?.[0]} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Main d{"'"}œuvre (FCFA)</label>
                <input
                  type="number"
                  className={`${fieldErrors.montant_main_oeuvre ? inputError : inputNormal} w-full`}
                  placeholder="ex: 15000"
                  value={qf.montant_main_oeuvre}
                  onChange={(e) => setQf({ ...qf, montant_main_oeuvre: e.target.value })}
                />
                <FieldError msg={fieldErrors.montant_main_oeuvre?.[0]} />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Délai proposé (optionnel)</label>
                <input
                  className={`${inputNormal} w-full`}
                  placeholder="ex: 3 jours"
                  value={qf.delai_propose}
                  onChange={(e) => setQf({ ...qf, delai_propose: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Description (optionnel)</label>
              <textarea
                value={qf.description}
                onChange={(e) => setQf({ ...qf, description: e.target.value })}
                placeholder="Détaillez votre intervention, les conditions, garanties..."
                rows={3}
                className={`${inputNormal} resize-none w-full`}
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => { setShowCreate(false); setFieldErrors({}); }} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-3 rounded-xl text-sm">Annuler</button>
              <button
                onClick={sendQuote}
                disabled={!qf.demandeId || !qf.montant_main_oeuvre || submitting}
                className="flex-1 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-3 rounded-xl text-sm disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                {submitting ? <span className="w-4 h-4 border-2 border-[#242421] border-t-transparent rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
                Envoyer le devis
              </button>
            </div>
          </div>
        </SimpleModal>
      )}
    </div>
  );
}

// 4. PLANNING — pas d'endpoint backend pour la gestion des disponibilités :
// masqué proprement plutôt que de simuler un planning qui ne serait jamais
// sauvegardé (perdu au rafraîchissement de la page).
function ArtisanPlanningPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-black text-2xl text-[#242421]">Planning</h1>
        <p className="text-[#5a5a57] text-sm mt-0.5">Gérez vos disponibilités et vos interventions</p>
      </motion.div>
      <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-[#242421]/5">
        <Calendar className="w-12 h-12 text-[#242421]/15 mx-auto mb-4" />
        <p className="text-[#5a5a57] text-lg font-semibold mb-2">Fonctionnalité bientôt disponible</p>
        <p className="text-[#5a5a57] text-sm max-w-md mx-auto">La gestion du planning et des disponibilités arrive prochainement. Vous êtes notifié dès qu{"'"}une mission vous est confiée.</p>
      </div>
    </div>
  );
}

// 5. SERVICES & TARIFS — le catalogue de prestations est géré uniquement par
// l'équipe BeninArtisan côté backend ; il n'existe pas de route permettant à
// un artisan de créer/modifier ses propres services. Masqué proprement.
function ArtisanServicesPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-black text-2xl text-[#242421]">Services & tarifs</h1>
        <p className="text-[#5a5a57] text-sm mt-0.5">Prestations et tarification associées à votre profil</p>
      </motion.div>
      <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-[#242421]/5">
        <Wrench className="w-12 h-12 text-[#242421]/15 mx-auto mb-4" />
        <p className="text-[#5a5a57] text-lg font-semibold mb-2">Fonctionnalité bientôt disponible</p>
        <p className="text-[#5a5a57] text-sm max-w-md mx-auto">Le catalogue de prestations et leur tarification sont actuellement gérés par l{"'"}équipe BeninArtisan. La gestion en autonomie arrive prochainement.</p>
      </div>
    </div>
  );
}

// 6. MESSAGES (artisan)
// Remarque : `CONVERSATIONS`/`CHAT_MESSAGES` n'existaient nulle part dans ce
// fichier (variables non définies) — cette page plantait dès son ouverture.
// Rebranchée sur les vraies conversations (mêmes endpoints que côté client).
function ArtisanMessagesPage() {
  const store = useContext(AppContext);
  const currentUserId = store?.currentUser?.id_utilisateur;

  const [activeConv, setActiveConv] = useState<ConversationSummary | null>(null);
  const [msgs, setMsgs] = useState<ConversationMessage[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const { data: convRes, loading: convsLoading } = useFetch(() => conversationsApi.list().then((r) => r.data), []);
  const conversations: ConversationSummary[] = convRes ?? [];
  const otherParty = (conv: ConversationSummary) => conv.artisan?.id === currentUserId ? conv.client : conv.artisan;

  useEffect(() => {
    if (!activeConv) return;
    let cancelled = false;
    setLoadingMsgs(true);
    conversationsApi.getOne(activeConv.id_conversation)
      .then((res) => { if (!cancelled) setMsgs(res.data.messages ?? []); })
      .catch(() => { if (!cancelled) toast.error("Impossible de charger les messages"); })
      .finally(() => { if (!cancelled) setLoadingMsgs(false); });
    return () => { cancelled = true; };
  }, [activeConv?.id_conversation]);

  const sendMsg = async () => {
    if (!message.trim() || !activeConv || sending) return;
    setSending(true);
    try {
      const res = await conversationsApi.sendMessage(activeConv.id_conversation, message);
      setMsgs((prev) => [...prev, res.data]);
      setMessage("");
    } catch { toast.error("Impossible d'envoyer le message"); }
    finally { setSending(false); }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h1 className="font-display font-black text-2xl text-[#242421]">Messages</h1>
      </motion.div>
      <div className="bg-white rounded-2xl shadow-sm border border-[#242421]/5 overflow-hidden flex" style={{ height: "calc(100vh - 220px)", minHeight: 480 }}>
        {/* Conversation list */}
        <div className="w-64 sm:w-72 shrink-0 border-r border-[#e9eae5] flex flex-col">
          <div className="p-3 border-b border-[#e9eae5]">
            <div className="flex items-center gap-2 bg-[#e9eae5] rounded-xl px-3 py-2">
              <Search className="w-4 h-4 text-[#5a5a57] shrink-0" />
              <input placeholder="Rechercher..." className="flex-1 bg-transparent text-xs text-[#242421] outline-none" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#e9eae5]/50">
            {convsLoading && <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-[#386e69]" /></div>}
            {!convsLoading && conversations.length === 0 && (
              <EmptyState icon={MessageSquare} title="Aucune conversation" description="Une conversation s'ouvre automatiquement dès qu'une demande vous est confiée." />
            )}
            {conversations.map((conv) => {
              const other = otherParty(conv);
              const unread = !!conv.dernier_message && !conv.dernier_message.lu;
              return (
              <button key={conv.id_conversation} onClick={() => setActiveConv(conv)}
                className={`w-full flex items-start gap-3 p-3.5 text-left hover:bg-[#f8f9f4] transition-colors ${activeConv?.id_conversation === conv.id_conversation ? "bg-[#f8f9f4]" : ""}`}>
                <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-[#e9eae5] shrink-0 flex items-center justify-center">
                  <User className="w-5 h-5 text-[#5a5a57]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-[#242421] text-xs truncate">{other?.prenom ?? ""} {other?.nom ?? "Conversation"}</p>
                    {conv.dernier_message && <span className="text-[8px] text-[#5a5a57] ml-1">{relativeTime(conv.dernier_message.created_at)}</span>}
                  </div>
                  <p className="text-[#5a5a57] text-xs truncate mt-0.5">{conv.dernier_message?.contenu || "Démarrer la conversation"}</p>
                  {unread && <span className="inline-flex mt-1 w-2.5 h-2.5 bg-[#386e69] rounded-full" />}
                </div>
              </button>
              );
            })}
          </div>
        </div>

        {/* Chat */}
        {!activeConv ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <MessageSquare className="w-10 h-10 text-[#242421]/15 mb-3" />
            <p className="text-[#5a5a57] text-sm">Sélectionnez une conversation</p>
          </div>
        ) : (
        <div className="flex-1 flex flex-col min-w-0">
          <div className="px-5 py-3.5 border-b border-[#e9eae5] flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl overflow-hidden bg-[#e9eae5] shrink-0 flex items-center justify-center">
              <User className="w-4 h-4 text-[#5a5a57]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[#242421] text-sm">{otherParty(activeConv)?.prenom ?? ""} {otherParty(activeConv)?.nom ?? "Conversation"}</p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {loadingMsgs && <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-[#386e69]" /></div>}
            {!loadingMsgs && msgs.length === 0 && <p className="text-center text-xs text-[#5a5a57] py-10">Aucun message. Démarrez la conversation !</p>}
            {msgs.map((msg) => {
              const isMine = msg.id_expediteur === currentUserId;
              return (
              <div key={msg.id_message} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                {!isMine && (
                  <div className="w-7 h-7 rounded-full bg-[#e9eae5] overflow-hidden mr-2 self-end shrink-0 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-[#5a5a57]" />
                  </div>
                )}
                <div className={`max-w-[72%] rounded-2xl px-4 py-2.5 ${isMine ? "bg-[#386e69] text-white rounded-br-sm" : "bg-[#e9eae5] text-[#242421] rounded-bl-sm"}`}>
                  <p className="text-sm leading-relaxed">{msg.contenu}</p>
                  <p className={`text-xs mt-1 ${isMine ? "text-white/50 text-right" : "text-[#5a5a57]"}`}>{relativeTime(msg.created_at)}</p>
                </div>
              </div>
              );
            })}
          </div>
          <div className="p-3.5 border-t border-[#e9eae5] flex items-end gap-2">
            <div className="flex-1 bg-[#e9eae5] rounded-xl px-4 py-2.5">
              <input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMsg()}
                placeholder="Écrire un message..." className="w-full bg-transparent text-sm text-[#242421] outline-none" />
            </div>
            <button onClick={sendMsg} disabled={!message.trim() || sending} className="p-2.5 bg-[#386e69] hover:bg-[#2d5a56] text-white rounded-xl shrink-0 disabled:opacity-40 transition-all">
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

// 7. AVIS
// Branché sur les vrais avis publics de l'artisan (GET /artisans/{id}/avis).
// Il n'existe pas de route permettant à un artisan de répondre publiquement à
// un avis : cette fonctionnalité est masquée plutôt que simulée.
function ArtisanReviewsPage() {
  const store = useContext(AppContext);
  const artisanId = store?.currentUser?.id_utilisateur;
  const { data: reviewsRes, loading, error, refetch } = useFetch(
    () => artisanId ? artisansApi.getReviews(artisanId) : Promise.resolve({ data: [] as PublicReview[] }),
    [artisanId]
  );
  const reviews: PublicReview[] = reviewsRes?.data ?? [];
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.note, 0) / reviews.length).toFixed(1) : "—";

  const ratingDist = [5, 4, 3, 2, 1].map((n) => ({
    n, count: reviews.filter((r) => r.note === n).length,
    pct: reviews.length ? (reviews.filter((r) => r.note === n).length / reviews.length) * 100 : 0,
  }));

  if (loading) return <LoadingState label="Chargement des avis..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} label="Impossible de charger vos avis" />;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-black text-2xl text-[#242421]">Avis clients</h1>
      </motion.div>

      {/* Summary */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5 flex flex-col sm:flex-row gap-6">
        <div className="text-center shrink-0">
          <p className="font-display font-black text-5xl text-[#242421]">{avgRating}</p>
          <StarRating rating={parseFloat(avgRating) || 0} size={16} />
          <p className="text-[#5a5a57] text-xs mt-1">{reviews.length} avis</p>
        </div>
        <div className="flex-1 space-y-2">
          {ratingDist.map(({ n, count, pct }) => (
            <div key={n} className="flex items-center gap-2">
              <span className="text-xs text-[#5a5a57] w-4 text-right shrink-0">{n}</span>
              <Star className="w-3 h-3 fill-[#e2e221] text-[#e2e221] shrink-0" />
              <div className="flex-1 h-2 bg-[#e9eae5] rounded-full overflow-hidden">
                <div className="h-full bg-[#b6f022] rounded-full" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-xs text-[#5a5a57] w-4 shrink-0">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews list */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-[#242421]/5">
            <Star className="w-12 h-12 text-[#242421]/15 mx-auto mb-4" />
            <p className="text-[#5a5a57] font-semibold">Aucun avis pour l{"'"}instant</p>
            <p className="text-[#5a5a57] text-sm mt-1">Les avis apparaîtront ici après vos premières missions.</p>
          </div>
        ) : reviews.map((r) => <ArtisanReviewCard key={r.id_avis} review={r} onReplied={refetch} />)}
      </div>
    </div>
  );
}

// POST /avis/{avis}/reponse — l'artisan répond publiquement à un avis client.
function ArtisanReviewCard({ review, onReplied }: { review: PublicReview; onReplied: () => void }) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      await avisApi.repondre(review.id_avis, text.trim());
      toast.success("Votre réponse a été publiée !");
      setReplying(false);
      onReplied();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible d'envoyer la réponse");
    } finally { setSaving(false); }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-[#e9eae5] overflow-hidden shrink-0 flex items-center justify-center"><User className="w-5 h-5 text-[#5a5a57]" /></div>
        <div className="flex-1">
          <p className="font-bold text-[#242421] text-sm">{review.client?.prenom ?? ""} {review.client?.nom ?? "Client"}</p>
          <div className="flex items-center gap-2 mt-0.5"><StarRating rating={review.note} size={12} /><span className="text-xs text-[#5a5a57]">{relativeTime(review.created_at)}</span></div>
        </div>
      </div>
      {review.commentaire && <p className="text-[#5a5a57] text-sm leading-relaxed">{review.commentaire}</p>}

      {review.reponse_artisan ? (
        <div className="mt-4 ml-4 pl-4 border-l-2 border-[#b6f022] bg-[#f8f9f4] rounded-r-xl p-3">
          <p className="text-xs font-bold text-[#242421] mb-1">Votre réponse</p>
          <p className="text-sm text-[#5a5a57]">{review.reponse_artisan}</p>
        </div>
      ) : replying ? (
        <div className="mt-4 space-y-2">
          <FormTextarea label="" value={text} onChange={(e) => setText(e.target.value)} placeholder="Répondez publiquement à cet avis..." rows={3} />
          <div className="flex gap-2">
            <button onClick={submit} disabled={!text.trim() || saving} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold text-xs px-4 py-2 rounded-lg disabled:opacity-50 flex items-center gap-1.5">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Publier la réponse
            </button>
            <button onClick={() => setReplying(false)} className="text-xs font-semibold text-[#5a5a57] px-3 py-2">Annuler</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setReplying(true)} className="mt-3 text-xs font-semibold text-[#386e69] hover:underline flex items-center gap-1">
          <Send className="w-3 h-3" /> Répondre à cet avis
        </button>
      )}
    </div>
  );
}

// 8. PROFIL PRO
// Il n'existe pas de route `/artisans/me` : le profil est chargé via
// `authApi.me()` (pour l'ID) puis `artisansApi.getOne(id)` (profil public
// riche, qui contient déjà certifications/réalisations — pas de routes
// séparées pour les lister). L'avatar est mis à jour via
// `usersApi.uploadAvatar` (PUT /users/me/photo, valable pour tous les rôles) —
// PUT /artisans/{id}/profil n'accepte pas de photo (confirmé Swagger).
function ArtisanProfilePage() {
  const store = useContext(AppContext);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const certFileRef = useRef<HTMLInputElement>(null);
  const catalogueFileRef = useRef<HTMLInputElement>(null);
  const artisanId = store?.currentUser?.id_utilisateur;

  const { data: profileRes, loading: profileLoading, error: profileError, refetch: profileRefetch } = useFetch(
    () => artisanId ? artisansApi.getOne(artisanId) : Promise.reject(new Error("Non connecté")),
    [artisanId]
  );
  const profile: PublicArtisanProfil | null = profileRes?.data ?? null;

  const [f, setF] = useState({ biographie: "", ville: "" });
  const [saving, setSaving] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);

  // Certifications
  const [certIntitule, setCertIntitule] = useState("");
  const [certOrganisme, setCertOrganisme] = useState("");
  const [certDateObtention, setCertDateObtention] = useState("");
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certSaving, setCertSaving] = useState(false);
  const [certDeleting, setCertDeleting] = useState<string | null>(null);

  // Catalogue (réalisations)
  const [catTitle, setCatTitle] = useState("");
  const [catDescription, setCatDescription] = useState("");
  const [catDateRealisation, setCatDateRealisation] = useState("");
  const [catFile, setCatFile] = useState<File | null>(null);
  const [catSaving, setCatSaving] = useState(false);
  const [catDeleting, setCatDeleting] = useState<string | null>(null);

  // Déjà inclus dans le profil — pas d'appel séparé
  const catalogueItems: CatalogueItem[] = profile?.realisations ?? [];
  const certifications: Certification[] = profile?.certifications ?? [];

  useEffect(() => {
    if (profile) {
      setF({ biographie: profile.biographie ?? "", ville: profile.ville ?? "" });
    }
  }, [profile?.id]);

  const save = async () => {
    if (!profile?.id) return;
    setSaving(true);
    try {
      await artisansApi.updateProfile(profile.id, { biographie: f.biographie, ville: f.ville });
      toast.success("Profil professionnel mis à jour !");
      profileRefetch();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Erreur lors de la sauvegarde";
      toast.error(msg);
    } finally { setSaving(false); }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile?.id) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Avatar trop lourd (max 5 Mo)"); return; }
    setAvatarLoading(true);
    try {
      await usersApi.uploadAvatar(file);
      await store?.refreshUser?.();
      profileRefetch();
      toast.success("Photo mise à jour !");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de mettre à jour la photo");
    } finally { setAvatarLoading(false); }
  };

  const addCertification = async () => {
    if (!certIntitule || !certFile || !profile?.id) return;
    setCertSaving(true);
    try {
      const form = new FormData();
      form.append("intitule", certIntitule);
      if (certOrganisme) form.append("organisme", certOrganisme);
      if (certDateObtention) form.append("date_obtention", certDateObtention);
      form.append("justificatif", certFile);
      await artisansApi.addCertification(profile.id, form);
      toast.success("Certification ajoutée !");
      setCertIntitule(""); setCertOrganisme(""); setCertDateObtention(""); setCertFile(null);
      profileRefetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de l'ajout");
    } finally { setCertSaving(false); }
  };

  const deleteCertification = async (certId: string) => {
    if (!profile?.id || !window.confirm("Supprimer cette certification ?")) return;
    setCertDeleting(certId);
    try {
      await artisansApi.deleteCertification(profile.id, certId);
      toast.success("Certification supprimée");
      profileRefetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de la suppression");
    } finally { setCertDeleting(null); }
  };

  const addCatalogue = async () => {
    if (!catTitle || !catFile || !profile?.id) return;
    setCatSaving(true);
    try {
      const form = new FormData();
      form.append("titre", catTitle);
      if (catDescription) form.append("description", catDescription);
      if (catDateRealisation) form.append("date_realisation", catDateRealisation);
      form.append("photos[]", catFile);
      await artisansApi.addRealisation(profile.id, form);
      toast.success("Réalisation ajoutée !");
      setCatTitle(""); setCatDescription(""); setCatDateRealisation(""); setCatFile(null);
      profileRefetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de l'ajout");
    } finally { setCatSaving(false); }
  };

  const deleteRealisation = async (realId: string) => {
    if (!profile?.id || !window.confirm("Supprimer cette réalisation ?")) return;
    setCatDeleting(realId);
    try {
      await artisansApi.deleteRealisation(profile.id, realId);
      toast.success("Réalisation supprimée");
      profileRefetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de la suppression");
    } finally { setCatDeleting(null); }
  };

  if (profileLoading && !profile) return <LoadingState label="Chargement du profil..." />;
  // Avant ce correctif, une erreur ici (timeout, session expirée...) était
  // avalée silencieusement : la page passait quand même à l'affichage avec un
  // profil vide, sans aucun message ni moyen de réessayer — perçu comme "ça
  // tourne en rond, rien ne se passe".
  if (profileError && !profile) return <ErrorState error={profileError} label="Impossible de charger votre profil." onRetry={profileRefetch} />;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-black text-2xl text-[#242421]">Profil professionnel</h1>
        <p className="text-[#5a5a57] text-sm mt-0.5">Ces informations sont visibles par les clients sur votre profil public.</p>
      </motion.div>

      {/* Photo + verification */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5 flex items-center gap-5">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#e9eae5] flex items-center justify-center">
            {profile?.photo
              ? <img src={profile.photo} alt="" className="w-full h-full object-cover object-top" />
              : <User className="w-8 h-8 text-[#5a5a57]" />}
          </div>
          <button
            onClick={() => avatarInputRef.current?.click()}
            disabled={avatarLoading}
            className="absolute -bottom-2 -right-2 w-7 h-7 bg-[#b6f022] rounded-lg flex items-center justify-center shadow-sm hover:bg-[#aadf3a] transition-colors disabled:opacity-50">
            {avatarLoading ? <Loader2 className="w-3.5 h-3.5 text-[#242421] animate-spin" /> : <Camera className="w-3.5 h-3.5 text-[#242421]" />}
          </button>
          <input ref={avatarInputRef} type="file" accept="image/*" className="sr-only" onChange={handleAvatarChange} />
        </div>
        <div className="flex-1">
          <p className="font-display font-bold text-lg text-[#242421]">{profile ? `${profile.prenom ?? ""} ${profile.nom ?? ""}` : "—"}</p>
          <p className="text-[#5a5a57] text-sm">{profile?.ville ?? "Zone non définie"}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {profile?.statut_verification === "verifie" && (
              <span className="inline-flex items-center gap-1 text-xs bg-[#b6f022]/20 text-[#386f21] font-bold px-2.5 py-1 rounded-full"><BadgeCheck className="w-3 h-3" />Profil approuvé</span>
            )}
            {profile?.statut_verification === "en_attente" && (
              <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 font-semibold px-2.5 py-1 rounded-full"><Clock className="w-3 h-3" />En attente d{"'"}approbation</span>
            )}
            {profile?.statut_verification === "rejete" && (
              <span className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-600 font-semibold px-2.5 py-1 rounded-full"><AlertCircle className="w-3 h-3" />Rejeté</span>
            )}
            {profile?.note_moyenne != null && (
              <span className="inline-flex items-center gap-1 text-xs bg-[#386e69]/10 text-[#386e69] font-semibold px-2.5 py-1 rounded-full"><Star className="w-3 h-3 fill-[#386e69]" />{parseFloat(String(profile.note_moyenne)).toFixed(1)}</span>
            )}
          </div>
        </div>
      </div>

      {/* Info form */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
        <h2 className="font-bold text-[#242421] mb-4 text-sm">Informations professionnelles</h2>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Ville / Zone d{"'"}intervention</label>
            <select value={f.ville} onChange={(e) => setF({ ...f, ville: e.target.value })} className={inputNormal}>
              <option value="">Sélectionner...</option>
              {["Cotonou", "Porto-Novo", "Abomey-Calavi", "Parakou", "Ouidah", "Bohicon", "Natitingou", "Lokossa"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </div>
          <FormTextarea label="Biographie professionnelle" rows={4} value={f.biographie} onChange={(e) => setF({ ...f, biographie: e.target.value })} placeholder="Décrivez votre expérience, vos spécialités..." />
          <div className="flex justify-end pt-2">
            <button
              onClick={save}
              disabled={saving || !profile?.id}
              className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-6 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </div>
      </div>

      {/* Certifications */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
        <h2 className="font-bold text-[#242421] mb-4 text-sm">Certifications</h2>
        <div className="space-y-3">
          {certLoading && certifications.length === 0 && (
            <div className="space-y-2">{[1,2].map((i) => <div key={i} className="h-12 bg-[#e9eae5] rounded-xl animate-pulse" />)}</div>
          )}
          {certifications.length === 0 && !certLoading && (
            <p className="text-[#5a5a57] text-sm text-center py-2">Aucune certification enregistrée.</p>
          )}
          {certifications.map((c) => (
            <div key={c.id} className="flex items-center gap-3 p-3.5 bg-[#e9eae5] rounded-xl">
              <BadgeCheck className="w-5 h-5 text-[#386f21] shrink-0" />
              <div className="flex-1">
                <p className="font-semibold text-[#242421] text-sm">{c.intitule}</p>
                {c.organisme && <p className="text-xs text-[#5a5a57]">{c.organisme}</p>}
                {c.date_obtention && <p className="text-xs text-[#5a5a57]">{c.date_obtention}</p>}
                {c.justificatif_url && <a href={c.justificatif_url} target="_blank" rel="noreferrer" className="text-xs text-[#386e69] hover:underline">Voir le document</a>}
              </div>
              <button
                onClick={() => deleteCertification(c.id)}
                disabled={certDeleting === c.id}
                className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                title="Supprimer">
                {certDeleting === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              </button>
            </div>
          ))}
          {/* Add certification */}
          <div className="border border-dashed border-[#242421]/12 rounded-xl p-4 space-y-3">
            <p className="text-xs font-bold text-[#5a5a57] uppercase tracking-wider">Ajouter une certification</p>
            <FormInput label="Intitulé *" value={certIntitule} onChange={(e) => setCertIntitule(e.target.value)} placeholder="Ex: Qualification électricien niveau 2" />
            <FormInput label="Organisme" value={certOrganisme} onChange={(e) => setCertOrganisme(e.target.value)} placeholder="Ex: QUALIFELEC" />
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Date d{"'"}obtention</label>
              <input type="date" value={certDateObtention} onChange={(e) => setCertDateObtention(e.target.value)} className={inputNormal} />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Justificatif (PDF, image)</label>
              <input ref={certFileRef} type="file" accept=".pdf,image/*" className="sr-only" onChange={(e) => setCertFile(e.target.files?.[0] ?? null)} />
              <button onClick={() => certFileRef.current?.click()} className="w-full border border-[#242421]/15 rounded-xl py-2.5 text-sm text-[#5a5a57] hover:bg-[#f8f9f4] transition-colors flex items-center justify-center gap-2">
                <Upload className="w-4 h-4" /> {certFile ? certFile.name : "Choisir un fichier"}
              </button>
            </div>
            <button
              onClick={addCertification}
              disabled={certSaving || !certIntitule || !certFile}
              className="w-full bg-[#386e69] hover:bg-[#2d5a56] text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2">
              {certSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              {certSaving ? "Envoi..." : "Ajouter"}
            </button>
          </div>
        </div>
      </div>

      {/* Portfolio */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
        <h2 className="font-bold text-[#242421] text-sm mb-4">Portfolio réalisations</h2>
        {catLoading && catalogueItems.length === 0 && (
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[1,2,3].map((i) => <div key={i} className="aspect-[4/3] bg-[#e9eae5] rounded-xl animate-pulse" />)}
          </div>
        )}
        {catalogueItems.length === 0 && !catLoading && (
          <p className="text-[#5a5a57] text-sm text-center py-2 mb-3">Aucune réalisation pour l{"'"}instant.</p>
        )}
        {catalogueItems.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-4">
            {catalogueItems.map((item) => (
              <div key={item.id} className="aspect-[4/3] bg-[#e9eae5] rounded-xl overflow-hidden group cursor-pointer relative">
                {item.photos?.[0] && <img src={item.photos[0]} alt={item.titre ?? ""} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-xs p-1.5 opacity-0 group-hover:opacity-100 transition-opacity truncate">{item.titre}</div>
                <button
                  onClick={() => deleteRealisation(item.id)}
                  disabled={catDeleting === item.id}
                  className="absolute top-1.5 right-1.5 p-1 bg-red-500/80 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 disabled:opacity-50">
                  {catDeleting === item.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                </button>
              </div>
            ))}
          </div>
        )}
        {/* Add catalogue item */}
        <div className="border border-dashed border-[#242421]/12 rounded-xl p-4 space-y-3">
          <p className="text-xs font-bold text-[#5a5a57] uppercase tracking-wider">Ajouter une réalisation</p>
          <FormInput label="Titre *" value={catTitle} onChange={(e) => setCatTitle(e.target.value)} placeholder="Ex: Pose carrelage salle de bain" />
          <FormTextarea label="Description" rows={2} value={catDescription} onChange={(e) => setCatDescription(e.target.value)} placeholder="Décrivez la prestation réalisée..." />
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Date de réalisation</label>
            <input type="date" value={catDateRealisation} onChange={(e) => setCatDateRealisation(e.target.value)} className={inputNormal} />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Photo *</label>
            <input ref={catalogueFileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => setCatFile(e.target.files?.[0] ?? null)} />
            <button onClick={() => catalogueFileRef.current?.click()} className="w-full border border-[#242421]/15 rounded-xl py-2.5 text-sm text-[#5a5a57] hover:bg-[#f8f9f4] transition-colors flex items-center justify-center gap-2">
              <Camera className="w-4 h-4" /> {catFile ? catFile.name : "Choisir une photo"}
            </button>
          </div>
          <button
            onClick={addCatalogue}
            disabled={catSaving || !catTitle || !catFile}
            className="w-full bg-[#386e69] hover:bg-[#2d5a56] text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2">
            {catSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {catSaving ? "Envoi..." : "Ajouter"}
          </button>
        </div>
      </div>

      {/* Account info */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
        <h2 className="font-bold text-[#242421] mb-4 text-sm">Informations de compte</h2>
        <div className="space-y-2.5 text-sm">
          {[
            { label: "ID artisan", val: profile?.id?.slice(0, 8) ?? "—" },
            { label: "Statut", val: profile?.statut_verification ?? "—" },
            { label: "Missions réalisées", val: String(profile?.nombre_travaux_realises ?? 0) },
            { label: "Note moyenne", val: profile?.note_moyenne != null ? parseFloat(String(profile.note_moyenne)).toFixed(1) : "—" },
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

// 9. REVENUS — le module Paiement n'a aucune route backend implémentée
// (fichier de routes vide côté API) : il n'y a donc aucun historique de
// versement à afficher. Masqué proprement plutôt que de simuler des données.
function ArtisanRevenuePage() {
  const { data: soldeRes, loading, error, refetch } = useFetch(() => artisansApi.monSolde(), []);
  const solde = soldeRes?.data ?? null;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-black text-2xl text-[#242421]">Revenus</h1>
        <p className="text-[#5a5a57] text-sm mt-0.5">Solde des missions réglées, commission plateforme déduite</p>
      </motion.div>

      {loading && <LoadingState label="Chargement de votre solde..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger votre solde" />}

      {!loading && !error && solde && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-[#386f21] rounded-2xl p-6 text-white">
            <p className="text-xs font-semibold text-white/70 uppercase tracking-wide mb-2">Solde net disponible</p>
            <p className="font-display font-black text-3xl">{solde.solde_net.toLocaleString("fr-FR")} FCFA</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5">
            <p className="text-xs font-semibold text-[#5a5a57] uppercase tracking-wide mb-2">Paiements de missions reçus</p>
            <p className="font-display font-black text-3xl text-[#242421]">{solde.nombre_paiements}</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5">
            <p className="text-xs font-semibold text-[#5a5a57] uppercase tracking-wide mb-2">Total brut encaissé</p>
            <p className="font-display font-black text-2xl text-[#242421]">{solde.total_brut.toLocaleString("fr-FR")} FCFA</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5">
            <p className="text-xs font-semibold text-[#5a5a57] uppercase tracking-wide mb-2">Commission plateforme prélevée</p>
            <p className="font-display font-black text-2xl text-[#242421]">{solde.total_commission.toLocaleString("fr-FR")} FCFA</p>
          </div>
        </div>
      )}

      <p className="text-xs text-[#5a5a57]">Le détail transaction par transaction n{"'"}est pas encore exposé par l{"'"}API — retrouvez le statut de chaque mission depuis <span className="font-semibold">Mes missions</span>.</p>
    </div>
  );
}

// ─── ARTISAN DOCUMENTS PAGE ──────────────────────────────────────────────────

// Il n'existe pas de route backend pour la gestion générique de documents
// KYC (CNI, assurance, RCCM...) — seules les "certifications" (intitulé +
// justificatif) sont supportées, déjà gérées dans l'onglet Profil. Masqué
// proprement plutôt que de simuler des documents et des statuts fictifs.
function ArtisanDocumentsPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Mes documents</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">Gérez vos justificatifs et certifications</p>
      </div>
      <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-[#242421]/5">
        <FileCheck className="w-12 h-12 text-[#242421]/15 mx-auto mb-4" />
        <p className="text-[#5a5a57] text-lg font-semibold mb-2">Fonctionnalité bientôt disponible</p>
        <p className="text-[#5a5a57] text-sm max-w-md mx-auto">La gestion des justificatifs (pièce d{"'"}identité, assurance, registre de commerce...) arrive prochainement. Vous pouvez dès maintenant ajouter vos certifications professionnelles depuis l{"'"}onglet Profil.</p>
      </div>
    </div>
  );
}

// ─── ARTISAN SPACE ROUTER ────────────────────────────────────────────────────

export function ArtisanSpace({ setPage, openModal }: { setPage: (p: Page) => void; openModal: OpenModal }) {
  const [artisanPage, setArtisanPage] = useState<ArtisanPage>("dashboard");
  return (
    <ArtisanLayout artisanPage={artisanPage} setArtisanPage={setArtisanPage} setPage={setPage} openModal={openModal}>
      {artisanPage === "dashboard" && <ArtisanDashPage setArtisanPage={setArtisanPage} />}
      {artisanPage === "requests" && <ArtisanRequestsPage setArtisanPage={setArtisanPage} />}
      {artisanPage === "quotes" && <ArtisanQuotesPage />}
      {artisanPage === "planning" && <ArtisanPlanningPage />}
      {artisanPage === "services" && <ArtisanServicesPage />}
      {artisanPage === "artisan-messages" && <ArtisanMessagesPage />}
      {artisanPage === "reviews" && <ArtisanReviewsPage />}
      {artisanPage === "artisan-profile" && <ArtisanProfilePage />}
      {artisanPage === "revenues" && <ArtisanRevenuePage />}
      {artisanPage === "documents" && <ArtisanDocumentsPage />}
    </ArtisanLayout>
  );
}

