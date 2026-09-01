import React, { useState, useContext } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  AlertTriangle, Award, Bell, CheckCircle, ChevronDown, ChevronRight, Download, Eye,
  Headphones, Home, LayoutDashboard, LogOut, Menu, Newspaper, Package, Percent,
  Plus, Search, Send, Settings, Star, Tag, Trash2, TrendingUp, User, Users,
  Wallet, Wrench, X, XCircle, Zap,
  Building2, Boxes, PackageCheck, Shield, Activity, RefreshCw, Filter, MoreVertical,
  ChevronLeft, ChevronUp, BadgeCheck, Clock, Clock3, Archive, FileText, Check,
  ArrowRight, CreditCard, Banknote, Receipt, FileCheck, Globe, Calendar, MessageSquare,
  Loader2, AlertCircle, Info, CheckSquare, Inbox, Key, UserCheck, UserX, Layers,
  BookOpen, Sliders, Lock, Hash, ClipboardList, MapPin, Factory,
  Briefcase, Edit2,
} from "lucide-react";
import { Page, inputBase, inputNormal, inputError, FieldError, FormInput, FormTextarea, PrimaryBtn, SimpleModal, Toggle, resolveCategoryIcon, CATEGORY_ICON_OPTIONS } from "./shared";
import { AppContext } from "./useAppStore";
import { dashboardApi, adminDemandesApi, artisansApi, adminArtisansApi, categoriesApi, servicesApi, adminPrestationsApi, blogApi, adminAvisApi, adminSupportApi, usersApi, adminApi, adminRolesApi, adminParametresApi, adminJournalApi, adminPaiementsApi, paiementsApi, adminPartenairesApi, AdminRole, JournalEntry, Paiement, Partenaire, StatutValidationPartenaire, DashboardAdmin, Demande, Proposition, DevisItem, Mission, PublicArtisan, PublicArtisanProfil, ArtisanCertification, ArtisanRealisation, Category, Prestation, TypeTarification, Parcours, BlogPost, PublicReview, AdminAvis, SupportTicket, ApiError } from "./api";
import { LoadingState, EmptyState, ErrorState, ApiWarning, StatusBadge, relativeTime, useFetch } from "./ui-components";

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN SPACE — DATA & TYPES
// ═══════════════════════════════════════════════════════════════════════════════

type AdminPage = "dashboard" | "users" | "artisans-admin" | "requests-admin" | "payments-admin" | "categories" | "services-admin" | "reviews-admin" | "support-admin" | "blog" | "settings-admin" | "profil-admin" | "partners-admin" | "pricing" | "subscriptions-admin" | "equipment-admin" | "deliveries-admin" | "roles-admin" | "activity-log" | "design-system" | "system-messages" | "evaluations-admin";

const A_CATS = [
  { id: 1, name: "Plomberie", artisans: 47, avgPrice: "15 000", order: 1, active: true },
  { id: 2, name: "Électricité", artisans: 63, avgPrice: "12 000", order: 2, active: true },
  { id: 3, name: "Climatisation", artisans: 28, avgPrice: "25 000", order: 3, active: true },
  { id: 4, name: "Peinture", artisans: 51, avgPrice: "18 000", order: 4, active: true },
  { id: 5, name: "Jardinage", artisans: 35, avgPrice: "10 000", order: 5, active: false },
  { id: 6, name: "Menuiserie", artisans: 42, avgPrice: "20 000", order: 6, active: true },
];
const A_PARTNERS = [
  { id: 1, name: "SOTRABAT SARL", contact: "Alexis Tobé", email: "sotrabat@gmail.com", city: "Cotonou", types: ["Ciment", "Carrelage", "Peinture"], since: "janv. 2025", status: "valide", docs: true, orders: 12 },
  { id: 2, name: "DistriboBénin", contact: "Fatou Saliou", email: "distribo@gmail.com", city: "Porto-Novo", types: ["Plomberie", "Électricité"], since: "mars 2025", status: "valide", docs: true, orders: 7 },
  { id: 3, name: "MatérioBénin", contact: "Jean Azandé", email: "materio@gmail.com", city: "Cotonou", types: ["Menuiserie", "Quincaillerie"], since: "mai 2025", status: "en_attente", docs: false, orders: 0 },
  { id: 4, name: "ElectroPro SARL", contact: "Marie Houssou", email: "electropro@gmail.com", city: "Abomey-Calavi", types: ["Électricité", "Domotique"], since: "juil. 2025", status: "en_attente", docs: true, orders: 0 },
];
const A_EQUIPMENT = [
  { id: "EQ-001", service: "Carrelage", artisan: "Koffi Mensah", item: "Carreaux 60x60 (50m²)", qty: 50, unit: "m²", partner: "SOTRABAT SARL", status: "livre", date: "2 juil.", amount: 75000 },
  { id: "EQ-002", service: "Peinture", artisan: "Ibrahim Sanni", item: "Peinture acrylique blanche (20L)", qty: 4, unit: "bidon", partner: "SOTRABAT SARL", status: "en_transit", date: "4 juil.", amount: 28000 },
  { id: "EQ-003", service: "Plomberie", artisan: "Maxime Houénou", item: "Tuyaux PVC DN40 (10ml)", qty: 10, unit: "ml", partner: "DistriboBénin", status: "devis_recu", date: "5 juil.", amount: 15000 },
  { id: "EQ-004", service: "Électricité", artisan: "Amidou Traoré", item: "Câble électrique 2.5mm² (100m)", qty: 100, unit: "m", partner: "DistriboBénin", status: "en_attente", date: "5 juil.", amount: 22000 },
];
const A_DELIVERIES = [
  { id: "LIV-001", partner: "SOTRABAT SARL", artisan: "Koffi Mensah", items: "Carreaux 60×60 (50m²)", address: "Cotonou, Akpakpa", scheduledDate: "5 juil.", status: "livre", amount: 75000 },
  { id: "LIV-002", partner: "SOTRABAT SARL", artisan: "Ibrahim Sanni", items: "Peinture acrylique (20L)", address: "Cotonou, Fidjrossè", scheduledDate: "6 juil.", status: "en_transit", amount: 28000 },
  { id: "LIV-003", partner: "DistriboBénin", artisan: "Maxime Houénou", items: "Tuyaux PVC (10ml)", address: "Abomey-Calavi", scheduledDate: "7 juil.", status: "planifie", amount: 15000 },
];
const A_SUBSCRIPTIONS_DATA = [
  { plan: "Free", price: 0, clients: 3840, perks: ["Accès catalogue", "3 demandes/mois", "Messagerie basique"] },
  { plan: "Premium", price: 4990, clients: 980, perks: ["Demandes illimitées", "Accès direct artisans vérifiés", "Suivi temps réel", "Vidéo-call artisan", "Support prioritaire"] },
];
const A_EQ_STATUS: Record<string, [string, string]> = {
  livre: ["Livré", "bg-[#b6f022]/20 text-[#386f21]"],
  en_transit: ["En transit", "bg-[#386e69]/12 text-[#386e69]"],
  devis_recu: ["Devis reçu", "bg-yellow-100 text-yellow-800"],
  en_attente: ["En attente", "bg-[#242421]/10 text-[#5a5a57]"],
};
const A_DEL_STATUS: Record<string, [string, string]> = {
  livre: ["Livré", "bg-[#b6f022]/20 text-[#386f21]"],
  en_transit: ["En transit", "bg-[#386e69]/12 text-[#386e69]"],
  planifie: ["Planifiée", "bg-yellow-100 text-yellow-800"],
};
const A_PARTNER_STATUS: Record<string, [string, string]> = {
  valide: ["Validé", "bg-[#b6f022]/20 text-[#386f21]"],
  en_attente: ["En attente", "bg-yellow-100 text-yellow-800"],
  refuse: ["Refusé", "bg-red-50 text-red-600"],
};

// ─── ADMIN STATUS HELPERS ────────────────────────────────────────────────────

const A_TKT_STATUS: Record<string, [string, string]> = {
  non_lu: ["Non lu", "bg-red-50 text-red-600"],
  lu: ["Lu", "bg-[#242421]/10 text-[#5a5a57]"],
  traite: ["Traité", "bg-[#b6f022]/20 text-[#386f21]"],
};
const A_REV_STATUS: Record<string, [string, string]> = {
  publie: ["Publié", "bg-[#b6f022]/20 text-[#386f21]"],
  en_attente: ["En attente", "bg-yellow-100 text-yellow-700"],
  masque: ["Masqué", "bg-red-50 text-red-600"],
};

function ABadge({ s, map }: { s: string; map: Record<string, [string, string]> }) {
  const [lbl, cls] = map[s] || [s, "bg-gray-100 text-gray-600"];
  return <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${cls}`}>{lbl}</span>;
}

// ─── ADMIN TABLE WRAPPER ─────────────────────────────────────────────────────

function ATable({ headers, children, empty }: { headers: string[]; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-[#242421]/5 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#f8f9f4] border-b border-[#e9eae5]">
              {headers.map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[#5a5a57] whitespace-nowrap">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9eae5]/50">{children}</tbody>
        </table>
      </div>
      {empty && <div className="text-center py-12 text-[#5a5a57] text-sm">Aucun élément trouvé.</div>}
    </div>
  );
}

function ATR({ children }: { children: React.ReactNode }) {
  return <tr className="hover:bg-[#f8f9f4] transition-colors">{children}</tr>;
}

function ATD({ children, mono = false }: { children: React.ReactNode; mono?: boolean }) {
  return <td className={`px-4 py-3.5 text-sm text-[#242421] ${mono ? "font-mono text-xs text-[#5a5a57]" : ""}`}>{children}</td>;
}

// ─── ADMIN KPI CARD ──────────────────────────────────────────────────────────

function AKPI({ label, value, sub, Icon, color = "lime" }: { label: string; value: string | number; sub: string; Icon: React.ElementType; color?: "lime" | "teal" | "red" | "yellow" }) {
  const colors = {
    lime: "bg-[#b6f022]/15 text-[#386f21]",
    teal: "bg-[#386e69]/12 text-[#386e69]",
    red: "bg-red-50 text-red-600",
    yellow: "bg-yellow-100 text-yellow-700",
  };
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-[#242421]/5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
        </div>
        <TrendingUp className="w-3.5 h-3.5 text-[#b6f022]" />
      </div>
      <p className="font-display font-black text-2xl text-[#242421] leading-none">{typeof value === "number" && value > 9999 ? `${(value / 1000).toFixed(0)}K` : value}</p>
      <p className="text-xs font-semibold text-[#5a5a57] mt-1">{label}</p>
      <p className="text-[10px] text-[#242421]/30 mt-0.5">{sub}</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN LAYOUT
// ═══════════════════════════════════════════════════════════════════════════════

const ADMIN_NAV_ITEMS: { id: string; label: string; Icon: React.ElementType; badge?: number | string }[] = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "requests-admin", label: "Demandes", Icon: Package, badge: "18K" },
  { id: "artisans-admin", label: "Artisans", Icon: Award, badge: 28 },
  { id: "users", label: "Clients", Icon: Users, badge: "4.8K" },
  { id: "partners-admin", label: "Sociétés partenaires", Icon: Building2, badge: 2 },
  { id: "_sep1", label: "─", Icon: Users },
  { id: "categories", label: "Catalogue", Icon: Layers },
  { id: "services-admin", label: "Services", Icon: Briefcase },
  { id: "pricing", label: "Tarification", Icon: Sliders },
  { id: "subscriptions-admin", label: "Abonnements", Icon: Star },
  { id: "payments-admin", label: "Paiements", Icon: Wallet },
  { id: "equipment-admin", label: "Équipements", Icon: Boxes },
  { id: "deliveries-admin", label: "Livraisons", Icon: PackageCheck },
  { id: "_sep2", label: "─", Icon: Users },
  { id: "reviews-admin", label: "Avis & modération", Icon: Star, badge: 1 },
  { id: "evaluations-admin", label: "Évaluations artisans", Icon: ClipboardList },
  { id: "support-admin", label: "Support", Icon: Headphones, badge: 2 },
  { id: "blog", label: "Blog & Contenu", Icon: Newspaper },
  { id: "_sep3", label: "─", Icon: Users },
  { id: "roles-admin", label: "Rôles & permissions", Icon: Shield },
  { id: "activity-log", label: "Journal d'activité", Icon: Activity },
  { id: "settings-admin", label: "Paramètres", Icon: Settings },
  { id: "_sep4", label: "─", Icon: Users },
  { id: "design-system", label: "Design System", Icon: Layers },
  { id: "system-messages", label: "Messages système", Icon: MessageSquare },
];

function AdminLayout({ page, setPage, goHome, children }: { page: AdminPage; setPage: (p: AdminPage) => void; goHome: () => void; children: React.ReactNode }) {
  const [mobOpen, setMobOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const store = useContext(AppContext);
  const notifCount = store?.notificationsUnreadCount ?? 0;
  const currentUser = store?.currentUser;

  return (
    <div className="min-h-screen bg-[#f0f1ec] flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-56 bg-[#1a1a18] z-40">
        <div className="px-4 py-4 border-b border-white/8">
          <button onClick={goHome} className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#b6f022] rounded-lg flex items-center justify-center shrink-0"><Wrench className="w-4 h-4 text-[#242421]" /></div>
            <div><p className="font-display font-black text-sm text-white leading-none">BeninArtisan</p><p className="text-[10px] text-[#b6f022] font-bold tracking-wider mt-0.5">ADMIN</p></div>
          </button>
        </div>
        <div className="px-3 py-3 border-b border-white/8">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 rounded-lg bg-[#b6f022] flex items-center justify-center shrink-0 text-[#242421] font-black text-xs overflow-hidden">
              {currentUser?.photo
                ? <img src={currentUser.photo} alt="" className="w-full h-full object-cover" />
                : (currentUser?.prenom?.[0] ?? "A")}
            </div>
            <div>
              <p className="text-white text-xs font-semibold truncate max-w-[100px]">
                {currentUser ? `${currentUser.prenom} ${currentUser.nom}` : "Administrateur"}
              </p>
              <p className="text-white/35 text-[10px] capitalize">{currentUser?.type_utilisateur ?? "admin"}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {ADMIN_NAV_ITEMS.map(({ id, label, Icon, badge }) => {
            if (id.startsWith("_sep")) return <div key={id} className="my-1 border-t border-white/8" />;
            const active = page === id;
            return (
              <button key={id} onClick={() => { setPage(id as AdminPage); setMobOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-all text-xs font-medium ${active ? "bg-[#b6f022] text-[#242421]" : "text-white/50 hover:text-white hover:bg-white/6"}`}>
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="flex-1 text-left">{label}</span>
                {badge !== undefined && !active && <span className="text-[9px] font-black bg-white/10 text-white/60 px-1.5 py-0.5 rounded">{badge}</span>}
              </button>
            );
          })}
          <div className="pt-2 mt-2 border-t border-white/8">
            <button onClick={goHome} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-400/8 text-xs font-medium transition-all">
              <LogOut className="w-3.5 h-3.5" /><span>Déconnexion</span>
            </button>
          </div>
        </nav>
        <div className="px-3 pb-4 border-t border-white/8 pt-3">
          <div className="bg-[#b6f022]/10 border border-[#b6f022]/20 rounded-lg p-3">
            <p className="text-[#b6f022] text-[10px] font-bold mb-0.5">SYSTÈME OK</p>
            <p className="text-white/40 text-[10px]">Tous les services actifs</p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col lg:ml-56">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#242421]/8 shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-5 h-12">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobOpen(!mobOpen)} className="lg:hidden p-1.5 rounded-lg hover:bg-[#e9eae5] text-[#242421]">
                {mobOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="hidden lg:flex items-center gap-1.5 text-xs text-[#5a5a57]">
                <span className="font-bold text-[#242421]">Admin</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-30" />
                <span>{ADMIN_NAV_ITEMS.find((n) => n.id === page && !n.id.startsWith("_sep"))?.label}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 bg-[#e9eae5] rounded-lg px-2.5 py-1.5">
                <Search className="w-3.5 h-3.5 text-[#5a5a57]" />
                <input placeholder="Recherche rapide..." className="bg-transparent text-xs text-[#242421] outline-none w-32 placeholder:text-[#5a5a57]/50" />
              </div>
              <button className="relative p-1.5 rounded-lg hover:bg-[#e9eae5] transition-colors">
                <Bell className="w-4.5 h-4.5 text-[#5a5a57]" style={{ width: 18, height: 18 }} />
                {notifCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[14px] h-3.5 bg-red-500 text-white text-[9px] font-black rounded-full border border-white flex items-center justify-center px-0.5">
                    {notifCount > 99 ? "99+" : notifCount}
                  </span>
                )}
              </button>
              <div className="relative">
                <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-1.5 hover:bg-[#e9eae5] px-2 py-1.5 rounded-lg transition-colors">
                  <div className="w-6 h-6 rounded-md bg-[#b6f022] flex items-center justify-center text-[#242421] font-black text-xs">A</div>
                  <ChevronDown className={`w-3 h-3 text-[#5a5a57] transition-transform ${profileOpen ? "rotate-180" : ""}`} />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-xl border border-[#242421]/8 py-1.5 z-50">
                    {/* "Mon profil" affiche les infos du compte connecté (nom, email...) ;
                        "Paramètres" reste la config plateforme — les deux menaient au même
                        endroit avant, ce qui masquait les infos personnelles de l'admin. */}
                    {[["Mon profil", () => { setPage("profil-admin"); setProfileOpen(false); }], ["Paramètres", () => { setPage("settings-admin"); setProfileOpen(false); }], ["Documentation", () => setProfileOpen(false)]].map(([l, fn]) => (
                      <button key={l as string} onClick={fn as () => void} className="w-full text-left px-4 py-2 text-xs text-[#242421] hover:bg-[#e9eae5] font-medium">{l as string}</button>
                    ))}
                    <div className="border-t border-[#e9eae5] my-1" />
                    <button onClick={() => { goHome(); setProfileOpen(false); }} className="w-full text-left px-4 py-2 text-xs text-red-500 hover:bg-red-50 font-medium flex items-center gap-2"><LogOut className="w-3 h-3" />Déconnexion</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Mobile nav overlay */}
        {mobOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-[#1a1a18]/60" onClick={() => setMobOpen(false)} />
            <motion.div initial={{ x: -260 }} animate={{ x: 0 }} className="absolute left-0 top-0 bottom-0 w-56 bg-[#1a1a18] shadow-2xl">
              <div className="px-4 py-4 border-b border-white/8 flex items-center justify-between">
                <span className="font-display font-black text-sm text-white">Admin Panel</span>
                <button onClick={() => setMobOpen(false)} className="text-white/50"><X className="w-4 h-4" /></button>
              </div>
              <nav className="px-2 py-3 space-y-0.5 overflow-y-auto">
                {ADMIN_NAV_ITEMS.map(({ id, label, Icon }) => {
                  if (id.startsWith("_sep")) return <div key={id} className="my-1 border-t border-white/8" />;
                  return (
                    <button key={id} onClick={() => { setPage(id as AdminPage); setMobOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${page === id ? "bg-[#b6f022] text-[#242421]" : "text-white/50 hover:text-white hover:bg-white/6"}`}>
                      <Icon className="w-3.5 h-3.5" /><span>{label}</span>
                    </button>
                  );
                })}
                <div className="pt-2 mt-2 border-t border-white/8">
                  <button onClick={goHome} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-red-400/60 text-xs font-medium"><LogOut className="w-3.5 h-3.5" />Déconnexion</button>
                </div>
              </nav>
            </motion.div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-5 overflow-auto">{children}</main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#242421]/10 z-30">
          <div className="flex">
            {[
              { id: "dashboard" as AdminPage, Icon: LayoutDashboard, label: "Home" },
              { id: "users" as AdminPage, Icon: Users, label: "Users" },
              { id: "artisans-admin" as AdminPage, Icon: Award, label: "Artisans" },
              { id: "payments-admin" as AdminPage, Icon: Wallet, label: "Paiements" },
              { id: "settings-admin" as AdminPage, Icon: Settings, label: "Config" },
            ].map(({ id, Icon, label }) => (
              <button key={id} onClick={() => setPage(id)} className={`flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${page === id ? "text-[#242421]" : "text-[#5a5a57]/60"}`}>
                <Icon className={`w-4.5 h-4.5 ${page === id ? "text-[#242421]" : "text-[#5a5a57]/50"}`} style={{ width: 18, height: 18 }} />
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
// ADMIN PAGES
// ═══════════════════════════════════════════════════════════════════════════════

// 1. DASHBOARD
function AdminDashPage({ setPage }: { setPage: (p: AdminPage) => void }) {
  const { data: dashRes, loading, error, refetch } = useFetch(() => dashboardApi.admin().then((r) => r.data), []);
  const kpis: DashboardAdmin | null = dashRes;
  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  // `dashboardApi.admin()` calcule uniquement total_demandes/demandes_en_attente/
  // total_artisans à partir d'endpoints réels (adminDemandesApi.list() +
  // artisansApi.list()) — il n'existe aucun endpoint backend pour un nombre
  // total d'utilisateurs/clients, ni pour un chiffre d'affaires (le module
  // Paiement est vide). Avant ce correctif, le code lisait quand même
  // kpis.total_utilisateurs / total_clients / total_revenus, qui n'existent
  // pas sur DashboardAdmin : ça affichait "NaNK FCFA" et "undefined clients"
  // en silence. On affiche maintenant honnêtement "Indisponible" pour ces
  // deux cartes plutôt que des chiffres fabriqués.
  const kpiCards = kpis
    ? [
        { label: "Artisans", value: kpis.total_artisans, sub: "inscrits", Icon: Award, accent: true },
        { label: "Demandes", value: kpis.total_demandes, sub: `${kpis.demandes_en_attente} en attente`, Icon: Package, accent: false },
        { label: "Demandes en attente", value: kpis.demandes_en_attente, sub: "à traiter", Icon: AlertTriangle, accent: false },
        { label: "Revenus", value: "Indisponible", sub: "module paiement absent", Icon: Wallet, accent: false },
      ]
    : [];

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-black text-2xl text-[#242421]">Dashboard</h1>
          <p className="text-[#5a5a57] text-xs mt-0.5 capitalize">{today}</p>
        </div>
        <button onClick={() => refetch()} className="text-xs text-[#386e69] font-semibold hover:text-[#2d5a56] flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5" />Actualiser</button>
      </div>

      {/* Pending artisans alert */}
      {kpis && kpis.demandes_en_attente > 0 && (
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-medium bg-yellow-50 text-yellow-800 border border-yellow-200">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span className="flex-1">{kpis.demandes_en_attente} demandes en attente de traitement.</span>
          <button onClick={() => setPage("requests-admin")} className="text-[10px] underline opacity-70 hover:opacity-100 whitespace-nowrap">Voir →</button>
        </div>
      )}

      {loading && <LoadingState label="Chargement des statistiques..." />}
      {error && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger le dashboard" />}
      {!loading && !kpis && !error && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {["Utilisateurs", "Artisans", "Demandes", "Revenus"].map((label) => (
            <div key={label} className="rounded-xl p-4 bg-white border border-[#242421]/5 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-[#e9eae5] mb-3 animate-pulse" />
              <p className="font-display font-black text-2xl text-[#242421]/20">—</p>
              <p className="text-xs font-semibold text-[#5a5a57] mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {!loading && kpis && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {kpiCards.map(({ label, value, sub, Icon, accent }) => (
              <div key={label} className={`rounded-xl p-4 flex flex-col gap-3 shadow-sm border border-[#242421]/5 ${accent ? "bg-[#242421]" : "bg-white"}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${accent ? "bg-[#b6f022]" : "bg-[#e9eae5]"}`}>
                  <Icon className={`w-4 h-4 ${accent ? "text-[#242421]" : "text-[#386e69]"}`} />
                </div>
                <div>
                  <p className={`font-display font-black text-2xl ${accent ? "text-white" : "text-[#242421]"}`}>{value}</p>
                  <p className={`text-xs font-semibold mt-0.5 ${accent ? "text-white/60" : "text-[#5a5a57]"}`}>{label}</p>
                  <p className={`text-[10px] mt-0.5 ${accent ? "text-[#b6f022]/50" : "text-[#242421]/30"}`}>{sub}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#242421] rounded-xl p-5 text-white">
              <p className="text-white/50 text-xs font-medium mb-1">Revenus plateforme</p>
              <p className="font-display font-black text-2xl text-[#b6f022]/60">Indisponible</p>
              <p className="text-white/40 text-xs mt-0.5">Aucun endpoint de paiement/revenu côté backend pour l{"'"}instant.</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
              <p className="text-[#5a5a57] text-xs font-medium mb-1">Utilisateurs</p>
              <p className="font-display font-black text-2xl text-[#242421]/30">Indisponible</p>
              <p className="text-[#5a5a57] text-xs mt-0.5">Aucun endpoint de comptage utilisateurs/clients côté backend pour l{"'"}instant.</p>
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
              <p className="text-[#5a5a57] text-xs font-medium mb-1">Demandes en attente</p>
              <p className="font-display font-black text-4xl text-[#242421]">{kpis.demandes_en_attente}</p>
              <p className="text-[#5a5a57] text-xs mt-0.5">sur {kpis.total_demandes} totales</p>
              <button onClick={() => setPage("requests-admin")} className="mt-2 text-xs text-[#386e69] font-semibold hover:underline">Traiter →</button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Gérer les utilisateurs", Icon: Users, page: "users" as AdminPage },
              { label: "Valider les artisans", Icon: Award, page: "artisans-admin" as AdminPage },
              { label: "Voir les demandes", Icon: Package, page: "requests-admin" as AdminPage },
              { label: "Blog & Contenu", Icon: Newspaper, page: "blog" as AdminPage },
            ].map(({ label, Icon, page }) => (
              <button key={label} onClick={() => setPage(page)} className="bg-white rounded-xl p-4 shadow-sm border border-[#242421]/5 hover:border-[#b6f022]/50 transition-all text-left">
                <Icon className="w-5 h-5 text-[#386e69] mb-2" />
                <p className="font-semibold text-[#242421] text-xs">{label}</p>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// 2. UTILISATEURS
function AdminUsersPage() {
  const [userId, setUserId] = useState("");
  const [statut, setStatut] = useState<"actif" | "suspendu" | "supprime">("suspendu");
  const [saving, setSaving] = useState(false);
  const [lastResult, setLastResult] = useState<{ id: string; statut: string } | null>(null);

  const apply = async () => {
    if (!userId.trim()) return;
    setSaving(true);
    try {
      await adminApi.updateUserStatus(userId.trim(), statut);
      toast.success("Statut du compte mis à jour");
      setLastResult({ id: userId.trim(), statut });
      setUserId("");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur — vérifiez l'ID utilisateur");
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <h1 className="font-display font-black text-xl text-[#242421]">Utilisateurs</h1>

      <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl p-3">
        Le backend n'expose pas encore de liste des utilisateurs — seule l'action de changement de statut (<code>PUT /admin/users/{"{user}"}/statut</code>) est disponible. Récupérez l'ID utilisateur depuis le journal d'activité, un ticket support, ou une conversation.
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5 space-y-4">
        <h2 className="font-bold text-[#242421] text-sm">Changer le statut d'un compte</h2>
        <FormInput label="ID utilisateur" value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="ex : 3f9a2e1c-..." />
        <div>
          <label className="text-xs font-semibold text-[#242421] mb-1.5 block">Nouveau statut</label>
          <div className="flex gap-2">
            {([["actif", "Réactiver"], ["suspendu", "Suspendre"], ["supprime", "Supprimer (soft delete)"]] as const).map(([val, label]) => (
              <button key={val} onClick={() => setStatut(val)}
                className={`flex-1 text-xs font-semibold py-2 rounded-lg border transition-all ${statut === val ? "bg-[#242421] text-[#b6f022] border-[#242421]" : "border-[#242421]/15 text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={apply}
          disabled={!userId.trim() || saving}
          className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-6 py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 flex items-center gap-2">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}Appliquer
        </button>
        {statut === "supprime" && <p className="text-xs text-red-600">⚠️ La suppression est un soft delete irréversible depuis cette interface — aucun utilisateur ne peut se supprimer lui-même.</p>}
      </div>

      {lastResult && (
        <div className="bg-[#b6f022]/10 border border-[#b6f022]/30 rounded-xl p-3.5 text-xs text-[#386f21] flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          Compte <span className="font-mono">{lastResult.id}</span> passé au statut <span className="font-bold">{lastResult.statut}</span>.
        </div>
      )}
    </div>
  );
}

// Motif obligatoire côté backend en cas de rejet — renvoyé à l'artisan.
function RejectArtisanModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: (motif: string) => void }) {
  const [motif, setMotif] = useState("");
  return (
    <SimpleModal title="Rejeter cet artisan" onClose={onClose}>
      <div className="px-6 pb-6 pt-2 space-y-4">
        <p className="text-sm text-[#5a5a57]">Le motif sera envoyé à l'artisan. Il est obligatoire.</p>
        <FormTextarea label="Motif du rejet" value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Ex : documents illisibles, catégorie non couverte..." rows={4} />
        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm px-4">Annuler</button>
          <button
            onClick={() => motif.trim() && onConfirm(motif.trim())}
            disabled={!motif.trim()}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50">
            Confirmer le rejet
          </button>
        </div>
      </div>
    </SimpleModal>
  );
}

// 3. ARTISANS ADMIN
function ArtisanDetailModal({ artisan, onClose, onStatusChange }: { artisan: PublicArtisan; onClose: () => void; onStatusChange: () => void }) {
  const { data: profileRes, loading: profileLoading, refetch: profileRefetch } = useFetch(() => artisansApi.getOne(artisan.id), [artisan.id]);
  const profile: PublicArtisanProfil | null = profileRes?.data ?? null;
  const certs: ArtisanCertification[] = profile?.certifications ?? [];
  const catalogue: ArtisanRealisation[] = profile?.realisations ?? [];
  const { data: revRes, loading: revLoading } = useFetch(() => artisansApi.getReviews(artisan.id), [artisan.id]);
  const reviews: PublicReview[] = revRes?.data ?? [];
  const [detailTab, setDetailTab] = useState<"info" | "certif" | "catalogue" | "avis">("info");
  const [statusSaving, setStatusSaving] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const deleteCatalogueItem = async (id: string) => {
    try {
      await artisansApi.deleteRealisation(artisan.id, id);
      toast.success("Réalisation supprimée");
      profileRefetch();
      onStatusChange();
    } catch { toast.error("Impossible de supprimer"); }
  };

  const deleteCertification = async (id: string) => {
    try {
      await artisansApi.deleteCertification(artisan.id, id);
      toast.success("Certification supprimée");
      profileRefetch();
      onStatusChange();
    } catch { toast.error("Impossible de supprimer"); }
  };

  const approve = async () => {
    setStatusSaving(true);
    try {
      await adminArtisansApi.updateStatus(artisan.id, "verifie");
      toast.success("Artisan approuvé !");
      profileRefetch();
      onStatusChange();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de l'approbation");
    } finally { setStatusSaving(false); }
  };

  const reject = async (motif: string) => {
    setStatusSaving(true);
    setShowRejectModal(false);
    try {
      await adminArtisansApi.updateStatus(artisan.id, "rejete", motif);
      toast.success("Artisan rejeté — le motif lui a été communiqué");
      profileRefetch();
      onStatusChange();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors du rejet");
    } finally { setStatusSaving(false); }
  };

  const TABS = [{ id: "info", label: "Profil" }, { id: "certif", label: `Certifications (${certs.length})` }, { id: "catalogue", label: `Portfolio (${catalogue.length})` }, { id: "avis", label: `Avis (${reviews.length})` }];

  return (
    <SimpleModal title={`${artisan.prenom} ${artisan.nom}`} onClose={onClose} wide>
      <div className="px-6 pb-6 pt-2 space-y-4">
        {/* Tabs */}
        <div className="flex gap-1 border-b border-[#e9eae5]">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setDetailTab(t.id as typeof detailTab)} className={`px-3 py-2 text-xs font-semibold transition-all border-b-2 -mb-px ${detailTab === t.id ? "border-[#242421] text-[#242421]" : "border-transparent text-[#5a5a57] hover:text-[#242421]"}`}>{t.label}</button>
          ))}
        </div>

        {detailTab === "info" && (
          <div className="space-y-3">
            {profileLoading ? <LoadingState label="Chargement..." /> : (
              <>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-[#e9eae5] rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                    {profile?.photo ? <img src={profile.photo} alt="" className="w-full h-full object-cover" /> : <User className="w-6 h-6 text-[#5a5a57]" />}
                  </div>
                  <div>
                    <p className="font-bold text-[#242421]">{artisan.prenom} {artisan.nom}</p>
                    <p className="text-xs text-[#5a5a57]">{(profile?.ville ?? artisan.ville) ?? "Ville inconnue"} · {(profile?.annees_experience ?? artisan.annees_experience) ? `${profile?.annees_experience ?? artisan.annees_experience} ans d'exp.` : "Expérience n/c"}</p>
                    {(profile?.note_moyenne ?? artisan.note_moyenne) != null && <span className="text-xs flex items-center gap-1 mt-1 text-[#5a5a57]"><Star className="w-3 h-3 fill-[#e2e221] text-[#e2e221]" />{parseFloat(String(profile?.note_moyenne ?? artisan.note_moyenne)).toFixed(1)} · {profile?.nombre_travaux_realises ?? artisan.nombre_travaux_realises ?? 0} missions</span>}
                    {profile?.statut_verification && (
                      <span className={`inline-block mt-1 text-xs font-bold px-2 py-0.5 rounded-full ${profile.statut_verification === "verifie" ? "bg-[#b6f022]/20 text-[#386f21]" : "bg-[#242421]/8 text-[#5a5a57]"}`}>
                        {profile.statut_verification === "verifie" ? "Vérifié" : profile.statut_verification === "rejete" ? "Rejeté" : "En attente"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Coordonnées — issues du profil détaillé (souvent absentes de la liste) */}
                <div className="grid grid-cols-2 gap-2">
                  {(profile?.telephone) && (
                    <div className="bg-[#f8f9f4] rounded-lg p-2.5">
                      <p className="text-[10px] text-[#5a5a57] font-semibold uppercase tracking-wide">Téléphone</p>
                      <p className="text-sm text-[#242421] font-medium mt-0.5">{profile.telephone}</p>
                    </div>
                  )}
                  {(profile?.adresse) && (
                    <div className="bg-[#f8f9f4] rounded-lg p-2.5">
                      <p className="text-[10px] text-[#5a5a57] font-semibold uppercase tracking-wide">Adresse</p>
                      <p className="text-sm text-[#242421] font-medium mt-0.5">{profile.adresse}</p>
                    </div>
                  )}
                  {(profile?.zone_intervention) && (
                    <div className="bg-[#f8f9f4] rounded-lg p-2.5 col-span-2">
                      <p className="text-[10px] text-[#5a5a57] font-semibold uppercase tracking-wide">Zone d{"'"}intervention</p>
                      <p className="text-sm text-[#242421] font-medium mt-0.5">{profile.zone_intervention}</p>
                    </div>
                  )}
                </div>

                {(profile?.biographie ?? artisan.biographie) && <p className="text-sm text-[#5a5a57] bg-[#f8f9f4] rounded-xl p-3">{profile?.biographie ?? artisan.biographie}</p>}
                {((profile?.categories ?? artisan.categories) ?? []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {((profile?.categories ?? artisan.categories) ?? []).map((c) => <span key={c.id} className="text-xs bg-[#386e69]/10 text-[#386e69] font-semibold px-2.5 py-1 rounded-full">{c.nom}</span>)}
                  </div>
                )}
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={approve}
                    disabled={statusSaving || profile?.statut_verification === "verifie"}
                    className="flex-1 flex items-center justify-center gap-2 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-40">
                    {statusSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    Approuver
                  </button>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    disabled={statusSaving || profile?.statut_verification === "rejete"}
                    className="flex-1 flex items-center justify-center gap-2 border border-red-300 text-red-600 hover:bg-red-50 font-bold py-2.5 rounded-xl text-sm disabled:opacity-40">
                    <XCircle className="w-4 h-4" />
                    Rejeter
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {detailTab === "certif" && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {profileLoading ? <LoadingState label="Chargement..." /> : certs.length === 0 ? <EmptyState label="Aucune certification" /> : certs.map((c) => (
              <div key={c.id} className="flex items-center gap-3 p-3 bg-[#f8f9f4] rounded-xl">
                <BadgeCheck className="w-4 h-4 text-[#386f21] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-[#242421]">{c.intitule}</p>
                  {c.organisme && <p className="text-xs text-[#5a5a57]">{c.organisme}</p>}
                </div>
                {c.justificatif_url && <a href={c.justificatif_url} target="_blank" rel="noreferrer" className="text-xs text-[#386e69] hover:underline shrink-0">Voir</a>}
                <button onClick={() => deleteCertification(c.id)} className="text-red-400 hover:text-red-600 shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </div>
        )}

        {detailTab === "catalogue" && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {profileLoading ? <LoadingState label="Chargement..." /> : catalogue.length === 0 ? <EmptyState label="Aucune réalisation" /> : (
              <div className="grid grid-cols-3 gap-2">
                {catalogue.map((c) => (
                  <div key={c.id} className="aspect-[4/3] rounded-xl overflow-hidden bg-[#e9eae5] group relative">
                    {c.photos?.[0] && <img src={c.photos[0]} alt={c.titre ?? ""} className="w-full h-full object-cover" />}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button onClick={() => deleteCatalogueItem(c.id)} className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1"><Trash2 className="w-3 h-3" />Suppr.</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {detailTab === "avis" && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {revLoading ? <LoadingState label="Chargement..." /> : reviews.length === 0 ? <EmptyState label="Aucun avis" /> : reviews.map((r) => (
              <div key={r.id} className="p-3 bg-[#f8f9f4] rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-3 h-3 ${i < r.note ? "fill-[#e2e221] text-[#e2e221]" : "text-[#242421]/15"}`} />)}
                  </div>
                  <span className="text-xs text-[#5a5a57]">{new Date(r.date_avis ?? r.created_at).toLocaleDateString("fr-FR")}</span>
                </div>
                {r.commentaire && <p className="text-xs text-[#5a5a57] italic">"{r.commentaire}"</p>}
                {(r.client?.prenom || r.client?.nom) && <p className="text-xs text-[#242421] font-medium mt-1">{r.client?.prenom} {r.client?.nom}</p>}
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm px-4">Fermer</button>
        </div>
      </div>
      {showRejectModal && <RejectArtisanModal onClose={() => setShowRejectModal(false)} onConfirm={reject} />}
    </SimpleModal>
  );
}

function AdminArtisansPage() {
  const [tab, setTab] = useState<"all" | "en_attente" | "rejete">("all");
  const [search, setSearch] = useState("");
  const [detailArtisan, setDetailArtisan] = useState<PublicArtisan | null>(null);
  const { data: artisansRes, loading, error, refetch } = useFetch(() => artisansApi.list(), []);
  const artisans: PublicArtisan[] = artisansRes?.data ?? [];

  // GET /admin/artisans?statut_verification=... — rend enfin visibles les
  // artisans en attente/rejetés, absents de la liste publique ci-dessus.
  const { data: pendingRes, loading: pendingLoading, error: pendingError, refetch: pendingRefetch } = useFetch(
    () => (tab !== "all" ? adminArtisansApi.list(tab) : Promise.resolve({ data: [] as PublicArtisanProfil[] })),
    [tab]
  );
  const pendingList: PublicArtisanProfil[] = pendingRes?.data ?? [];
  // On adapte la forme "profil" vers la forme "liste" attendue par le tableau/modal existants.
  const pendingAsPublic: PublicArtisan[] = pendingList.map((p) => ({
    id: p.id, nom: p.nom, prenom: p.prenom, biographie: p.biographie,
    annees_experience: p.annees_experience, zone_intervention: p.zone_intervention,
    note_moyenne: p.note_moyenne, nombre_travaux_realises: p.nombre_travaux_realises,
    disponibilite: p.disponibilite, telephone: p.telephone, ville: p.ville,
    categories: p.categories,
  }));

  const activeList = tab === "all" ? artisans : pendingAsPublic;
  const activeLoading = tab === "all" ? loading : pendingLoading;
  const activeError = tab === "all" ? error : pendingError;
  const activeRefetch = tab === "all" ? refetch : pendingRefetch;

  // Client-side filter by statut_approbation is not available on PublicArtisan, so we filter by search only
  const filtered = activeList.filter((a) =>
    search === "" || `${a.prenom} ${a.nom}`.toLowerCase().includes(search.toLowerCase()) || (a.ville ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-xl text-[#242421]">Artisans <span className="text-[#5a5a57] font-normal text-base">({activeList.length})</span></h1>
        <button onClick={() => activeRefetch()} className="text-xs text-[#386e69] font-semibold hover:underline flex items-center gap-1"><RefreshCw className="w-3 h-3" />Actualiser</button>
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        <div className="flex items-center gap-2 bg-white border border-[#242421]/10 rounded-lg px-3 py-1.5 flex-1 min-w-48">
          <Search className="w-3.5 h-3.5 text-[#5a5a57]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nom, ville..." className="bg-transparent text-xs text-[#242421] outline-none flex-1" />
        </div>
        {([["all", "Tous"], ["en_attente", "En attente"], ["rejete", "Rejetés"]] as const).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${tab === t ? "bg-[#242421] text-[#b6f022]" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {label}
          </button>
        ))}
      </div>

      {activeLoading && <LoadingState label="Chargement des artisans..." />}
      {activeError && <ApiWarning error={activeError} onRetry={activeRefetch} label="Impossible de charger les artisans" />}

      {!activeLoading && filtered.length === 0 && (
        <EmptyState label={tab === "en_attente" ? "Aucun artisan en attente de validation" : tab === "rejete" ? "Aucun artisan rejeté" : "Aucun artisan"} />
      )}

      {!activeLoading && filtered.length > 0 && (
        <ATable headers={["Artisan", "Ville", "Catégories", "Note", "Missions", "Dispo", "Actions"]}>
          {filtered.map((a) => (
            <ATR key={a.id}>
              <ATD>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-[#e9eae5] rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-[#5a5a57]" />
                  </div>
                  <button onClick={() => setDetailArtisan(a)} className="font-semibold text-[#242421] hover:text-[#386e69] text-sm transition-colors">{a.prenom} {a.nom}</button>
                </div>
              </ATD>
              <ATD><span className="text-xs text-[#5a5a57]">{a.ville ?? "—"}</span></ATD>
              <ATD><span className="text-xs text-[#5a5a57] truncate max-w-[120px] block">{(a.categories ?? []).map((c) => c.nom).join(", ") || "—"}</span></ATD>
              <ATD>{a.note_moyenne ? <span className="flex items-center gap-1 text-xs font-bold"><Star className="w-3 h-3 fill-[#e2e221] text-[#e2e221]" />{parseFloat(String(a.note_moyenne)).toFixed(1)}</span> : <span className="text-xs text-[#5a5a57]">–</span>}</ATD>
              <ATD><span className="font-bold text-sm">{a.nombre_travaux_realises ?? 0}</span></ATD>
              <ATD>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${a.disponibilite ? "bg-[#b6f022]/20 text-[#386f21]" : "bg-[#242421]/8 text-[#5a5a57]"}`}>
                  {a.disponibilite == null ? "—" : a.disponibilite ? "Disponible" : "Indisponible"}
                </span>
              </ATD>
              <ATD>
                <button onClick={() => setDetailArtisan(a)} className="text-xs text-[#386e69] hover:underline font-semibold">Voir</button>
              </ATD>
            </ATR>
          ))}
        </ATable>
      )}

      {detailArtisan && <ArtisanDetailModal artisan={detailArtisan} onClose={() => setDetailArtisan(null)} onStatusChange={activeRefetch} />}
    </div>
  );
}

// 4. DEMANDES ADMIN

function AdminPropositionsModal({ demande, onClose }: { demande: Demande; onClose: () => void }) {
  const { data: propRes, loading, error, refetch, setData } = useFetch(
    () => adminDemandesApi.getPropositions(demande.id_demande),
    [demande.id_demande]
  );
  const propositions: Proposition[] = propRes?.data ?? [];
  const [deleting, setDeleting] = useState<string | null>(null);

  // Recherche d'artisans à proposer — GET /artisans, filtré par la catégorie
  // de la demande quand elle est connue, sinon liste complète.
  const { data: artisansRes, loading: artisansLoading } = useFetch(
    () => artisansApi.list(demande.id_categorie ? { categorie_id: demande.id_categorie } : undefined), [demande.id_categorie]
  );
  const allArtisans: PublicArtisan[] = artisansRes?.data ?? [];
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const alreadyProposedIds = new Set(propositions.map((p) => p.id_artisan));
  const filteredArtisans = allArtisans.filter((a) =>
    !alreadyProposedIds.has(a.id) &&
    (search === "" || `${a.prenom} ${a.nom}`.toLowerCase().includes(search.toLowerCase()))
  );

  // POST /admin/demandes/{id}/propositions — l'admin propose un artisan pour cette demande.
  const proposeArtisan = async (artisanId: string) => {
    setAdding(artisanId);
    try {
      await adminDemandesApi.addProposition(demande.id_demande, artisanId);
      toast.success("Artisan proposé !");
      refetch();
      setSearch("");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de proposer cet artisan");
    } finally { setAdding(null); }
  };

  const deleteProposition = async (propId: string) => {
    setDeleting(propId);
    try {
      await adminDemandesApi.deleteProposition(demande.id_demande, propId);
      setData((prev: unknown) => {
        if (!prev) return prev;
        const p = prev as { data: Proposition[] };
        return { ...p, data: p.data.filter((x) => x.id_proposition !== propId) };
      });
      toast.success("Proposition supprimée.");
    } catch { toast.error("Impossible de supprimer la proposition."); }
    finally { setDeleting(null); }
  };

  return (
    <SimpleModal title="Propositions" onClose={onClose} wide>
      <div className="px-6 pb-6 pt-4 space-y-3">
        <p className="text-xs text-[#5a5a57]">Demande : <span className="font-mono">{demande.id_demande.slice(0, 8)}</span> · {demande.categorie?.nom ?? "–"}</p>

        {loading && <LoadingState label="Chargement..." />}
        {error && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger" />}
        {!loading && propositions.length === 0 && (
          <EmptyState icon={Users} title="Aucune proposition" description="Aucun artisan n'a proposé pour cette demande." />
        )}
        {!loading && propositions.map((p) => (
          <div key={p.id_proposition} className="flex items-center gap-3 p-3 rounded-xl bg-[#f8f9f4]">
            <div className="w-8 h-8 rounded-lg bg-[#e9eae5] flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-[#5a5a57]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[#242421] text-xs">{p.artisan?.prenom} {p.artisan?.nom}</p>
              <p className="text-[#5a5a57] text-xs">{relativeTime(p.created_at)} · <StatusBadge status={p.statut} /></p>
            </div>
            <button
              onClick={() => deleteProposition(p.id_proposition)}
              disabled={deleting === p.id_proposition}
              className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50">
              {deleting === p.id_proposition ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        ))}

        {/* Proposer un artisan — POST /admin/demandes/{id}/propositions */}
        <div className="pt-2 border-t border-[#e9eae5]">
          {!showPicker ? (
            <button onClick={() => setShowPicker(true)} className="w-full flex items-center justify-center gap-2 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm transition-all">
              <Plus className="w-4 h-4" /> Proposer un artisan
            </button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 bg-white border border-[#242421]/10 rounded-lg px-3 py-1.5">
                <Search className="w-3.5 h-3.5 text-[#5a5a57]" />
                <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un artisan..." className="bg-transparent text-xs text-[#242421] outline-none flex-1" />
              </div>
              <div className="max-h-56 overflow-y-auto space-y-1.5">
                {artisansLoading && <Loader2 className="w-4 h-4 animate-spin text-[#5a5a57] mx-auto my-3" />}
                {!artisansLoading && filteredArtisans.length === 0 && <p className="text-xs text-[#5a5a57] text-center py-3">Aucun artisan disponible</p>}
                {filteredArtisans.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f8f9f4]">
                    <div className="w-7 h-7 rounded-lg bg-[#e9eae5] flex items-center justify-center shrink-0"><User className="w-3.5 h-3.5 text-[#5a5a57]" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[#242421] text-xs truncate">{a.prenom} {a.nom}</p>
                      <p className="text-[#5a5a57] text-[10px]">{a.ville || "Ville n/c"} · ⭐ {a.note_moyenne ?? "–"}</p>
                    </div>
                    <button onClick={() => proposeArtisan(a.id)} disabled={adding !== null}
                      className="text-xs font-bold bg-[#242421] text-white px-2.5 py-1.5 rounded-lg disabled:opacity-50 shrink-0">
                      {adding === a.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Proposer"}
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={() => setShowPicker(false)} className="text-xs font-semibold text-[#5a5a57] hover:underline">Annuler</button>
            </div>
          )}
        </div>
      </div>
    </SimpleModal>
  );
}

function AdminCreateMissionModal({ demande, onClose, onCreated }: { demande: Demande; onClose: () => void; onCreated: () => void }) {
  const { data: devisRes, loading: devisLoading } = useFetch(
    () => adminDemandesApi.getDevis(demande.id_demande),
    [demande.id_demande]
  );
  const devisList: DevisItem[] = devisRes?.data ?? [];
  const [form, setForm] = useState({ id_devis: "", date_debut: "", garantie: "", montant_final: "" });
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const submit = async () => {
    setSubmitting(true);
    setFieldErrors({});
    try {
      await adminDemandesApi.createMission(demande.id_demande, {
        ...(form.id_devis ? { id_devis: form.id_devis } : {}),
        ...(form.date_debut ? { date_debut: form.date_debut } : {}),
        ...(form.garantie ? { garantie: form.garantie } : {}),
        ...(form.montant_final ? { montant_final: parseFloat(form.montant_final) } : {}),
      });
      toast.success("Mission créée avec succès !");
      onCreated();
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
        Object.values(err.fieldErrors).flat().forEach((msg) => toast.error(msg));
      } else {
        toast.error("Impossible de créer la mission.");
      }
    }
    finally { setSubmitting(false); }
  };

  return (
    <SimpleModal title="Créer une mission" onClose={onClose} wide>
      <div className="px-6 pb-6 pt-4 space-y-4">
        <p className="text-xs text-[#5a5a57]">Demande : {demande.categorie?.nom ?? "–"} · <span className="font-mono">{demande.id_demande.slice(0, 8)}</span></p>
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Devis associé (optionnel)</label>
          {devisLoading ? <div className="h-10 bg-[#e9eae5] rounded-xl animate-pulse" /> : (
            <select
              value={form.id_devis}
              onChange={(e) => setForm({ ...form, id_devis: e.target.value })}
              className={`${inputNormal} w-full`}>
              <option value="">Aucun devis</option>
              {devisList.map((d) => (
                <option key={d.id_devis} value={d.id_devis}>
                  {d.artisan ? `${d.artisan.prenom} ${d.artisan.nom}` : d.id_devis.slice(0, 8)} — {d.montant_total.toLocaleString()} FCFA
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Date de début</label>
            <input type="date" className={`${fieldErrors.date_debut ? inputError : inputNormal} w-full`}
              value={form.date_debut} onChange={(e) => setForm({ ...form, date_debut: e.target.value })} />
            {fieldErrors.date_debut && <FieldError msg={fieldErrors.date_debut?.[0]} />}
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Montant final (FCFA)</label>
            <input type="number" className={`${fieldErrors.montant_final ? inputError : inputNormal} w-full`}
              placeholder="ex: 35000"
              value={form.montant_final} onChange={(e) => setForm({ ...form, montant_final: e.target.value })} />
            {fieldErrors.montant_final && <FieldError msg={fieldErrors.montant_final?.[0]} />}
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Garantie (optionnel)</label>
          <input className={`${inputNormal} w-full`}
            placeholder="ex: 6 mois"
            value={form.garantie} onChange={(e) => setForm({ ...form, garantie: e.target.value })} />
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-3 rounded-xl text-sm">Annuler</button>
          <button onClick={submit} disabled={submitting}
            className="flex-1 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-3 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Créer la mission
          </button>
        </div>
      </div>
    </SimpleModal>
  );
}

function AdminRequestsPage() {
  const [filterStatut, setFilterStatut] = useState("all");
  const [propositionsTarget, setPropositionsTarget] = useState<Demande | null>(null);
  const [missionTarget, setMissionTarget] = useState<Demande | null>(null);
  const [statutLoading, setStatutLoading] = useState<string | null>(null);

  const { data: res, loading, error, refetch, setData } = useFetch(() => adminDemandesApi.list(), []);
  const demandes: Demande[] = res?.data ?? [];

  const statuts = [
    { id: "all", label: "Toutes" },
    { id: "en_attente_validation", label: "En attente" },
    { id: "validee", label: "Validée" },
    { id: "liste_proposee", label: "Propositions" },
    { id: "artisan_selectionne", label: "Artisan sélectionné" },
    { id: "en_cours", label: "En cours" },
    { id: "terminee", label: "Terminée" },
    { id: "annulee", label: "Annulée" },
  ];

  const filtered = filterStatut === "all" ? demandes : demandes.filter((d) => d.statut === filterStatut);

  const changeStatut = async (id: string, statut: string) => {
    setStatutLoading(id);
    try {
      const updated = await adminDemandesApi.updateStatut(id, statut);
      setData((prev: unknown) => {
        if (!prev) return prev;
        const p = prev as { data: Demande[] };
        return { ...p, data: p.data.map((d) => d.id_demande === id ? updated.data : d) };
      });
      toast.success("Statut mis à jour.");
    } catch { toast.error("Impossible de mettre à jour le statut."); }
    finally { setStatutLoading(null); }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-xl text-[#242421]">Demandes</h1>
        <p className="text-xs text-[#5a5a57]">{demandes.length} demande{demandes.length !== 1 ? "s" : ""} au total</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {statuts.map((s) => (
          <button key={s.id} onClick={() => setFilterStatut(s.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filterStatut === s.id ? "bg-[#242421] text-[#b6f022]" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {s.label}
          </button>
        ))}
      </div>

      {loading && <LoadingState label="Chargement des demandes..." />}
      {error && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger les demandes" />}

      {!loading && (
        filtered.length === 0 ? (
          <EmptyState icon={Inbox} title="Aucune demande" description="Aucune demande ne correspond à ce filtre." />
        ) : (
          <ATable headers={["Service", "Client", "Localisation", "Date souhaitée", "Reçue le", "Statut", "Actions"]}>
            {filtered.map((d) => (
              <ATR key={d.id_demande}>
                <ATD><span className="font-semibold text-xs">{d.categorie?.nom ?? "–"}</span></ATD>
                <ATD><span className="text-xs text-[#5a5a57]">{d.client ? `${d.client.prenom} ${d.client.nom}` : "–"}</span></ATD>
                <ATD><span className="text-xs text-[#5a5a57]">{d.localisation ?? "–"}</span></ATD>
                <ATD><span className="text-xs text-[#5a5a57]">{d.date_souhaitee ? relativeTime(d.date_souhaitee) : "Flexible"}</span></ATD>
                <ATD><span className="text-xs text-[#5a5a57]">{relativeTime(d.created_at)}</span></ATD>
                <ATD>
                  <select
                    value={d.statut}
                    onChange={(e) => changeStatut(d.id_demande, e.target.value)}
                    disabled={statutLoading === d.id_demande}
                    className="text-xs bg-[#f8f9f4] border border-[#242421]/10 rounded-lg px-2 py-1 font-semibold cursor-pointer disabled:opacity-50">
                    {statuts.filter((s) => s.id !== "all").map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </ATD>
                <ATD>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPropositionsTarget(d)}
                      className="text-xs bg-[#386e69]/15 hover:bg-[#386e69]/25 text-[#386e69] font-semibold px-2 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                      <Users className="w-3 h-3" /> Propositions
                    </button>
                    {d.statut !== "annulee" && d.statut !== "terminee" && (
                      <button
                        onClick={() => setMissionTarget(d)}
                        className="text-xs bg-[#b6f022]/20 hover:bg-[#b6f022]/40 text-[#386f21] font-bold px-2 py-1.5 rounded-lg transition-colors flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Mission
                      </button>
                    )}
                  </div>
                </ATD>
              </ATR>
            ))}
          </ATable>
        )
      )}

      {propositionsTarget && (
        <AdminPropositionsModal demande={propositionsTarget} onClose={() => setPropositionsTarget(null)} />
      )}
      {missionTarget && (
        <AdminCreateMissionModal demande={missionTarget} onClose={() => setMissionTarget(null)} onCreated={refetch} />
      )}
    </div>
  );
}

// 5. PAIEMENTS ADMIN
function AdminPaymentsPage() {
  const { data: comRes, loading, error, refetch } = useFetch(() => adminPaiementsApi.commissions(), []);
  const commissions = comRes?.data ?? null;

  const [payId, setPayId] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [payment, setPayment] = useState<Paiement | null>(null);
  const [refunding, setRefunding] = useState(false);

  const lookup = async () => {
    if (!payId.trim()) return;
    setLookupLoading(true);
    try {
      const res = await paiementsApi.getOne(payId.trim());
      setPayment(res.data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Paiement introuvable");
      setPayment(null);
    } finally { setLookupLoading(false); }
  };

  // Un admin peut rembourser un paiement sans restriction.
  const refund = async () => {
    if (!payment) return;
    setRefunding(true);
    try {
      const res = await paiementsApi.rembourser(payment.id_paiement);
      setPayment(res.data);
      toast.success("Paiement remboursé");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de rembourser");
    } finally { setRefunding(false); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <h1 className="font-display font-black text-xl text-[#242421]">Paiements & Commissions</h1>

      {loading && <LoadingState label="Chargement des commissions..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger les commissions" />}

      {!loading && !error && commissions && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
            <p className="text-xs font-semibold text-[#5a5a57] uppercase tracking-wide mb-2">Total des transactions</p>
            <p className="font-display font-black text-2xl text-[#242421]">{commissions.total_transactions.toLocaleString("fr-FR")}</p>
          </div>
          <div className="bg-[#386f21] rounded-xl p-5 text-white">
            <p className="text-xs font-semibold text-white/70 uppercase tracking-wide mb-2">Commissions perçues</p>
            <p className="font-display font-black text-2xl">{commissions.total_commissions.toLocaleString("fr-FR")} FCFA</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5 space-y-3">
        <h2 className="font-bold text-[#242421] text-sm">Consulter / rembourser un paiement</h2>
        <div className="flex gap-2">
          <input value={payId} onChange={(e) => setPayId(e.target.value)} placeholder="ID du paiement..." className="flex-1 border border-[#242421]/12 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#386e69]" />
          <button onClick={lookup} disabled={!payId.trim() || lookupLoading} className="bg-[#242421] hover:bg-[#242421]/90 text-white font-semibold px-4 py-2 rounded-lg text-sm disabled:opacity-50 flex items-center gap-1.5 shrink-0">
            {lookupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Consulter"}
          </button>
        </div>
        {payment && (
          <div className="bg-[#f8f9f4] rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#242421] text-lg">{payment.montant.toLocaleString("fr-FR")} FCFA</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#e9eae5] text-[#5a5a57]">{payment.statut}</span>
            </div>
            <p className="text-xs text-[#5a5a57]">Type : {payment.type} · Méthode : {payment.methode}</p>
            {payment.statut === "reussi" && (
              <button onClick={refund} disabled={refunding} className="mt-2 text-xs font-semibold text-red-600 hover:underline disabled:opacity-50 flex items-center gap-1">
                {refunding && <Loader2 className="w-3 h-3 animate-spin" />} Rembourser ce paiement
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// 6. CATÉGORIES
function AdminCategoriesPage() {
  const [showForm, setShowForm] = useState(false);
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [cf, setCf] = useState({ nom: "", description: "", icone: "" });

  const { data: catsRes, loading, error, refetch } = useFetch(() => categoriesApi.list(), []);
  const cats: Category[] = catsRes?.data ?? [];

  const openAdd = () => { setCf({ nom: "", description: "", icone: "" }); setEditCat(null); setShowForm(true); };
  const openEdit = (c: Category) => { setCf({ nom: c.nom, description: c.description ?? "", icone: c.icone ?? "" }); setEditCat(c); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditCat(null); };

  const save = async () => {
    if (!cf.nom.trim()) return;
    setSaving(true);
    try {
      if (editCat) {
        await categoriesApi.update(String(editCat.id_categorie), { nom: cf.nom, description: cf.description, icone: cf.icone });
        toast.success("Catégorie mise à jour");
      } else {
        await categoriesApi.create({ nom: cf.nom, description: cf.description, icone: cf.icone });
        toast.success("Catégorie créée !");
      }
      await refetch();
      closeForm();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de l'enregistrement");
    } finally { setSaving(false); }
  };

  const deleteCat = async (id: string) => {
    setDeletingId(id);
    try {
      await categoriesApi.delete(id);
      toast.success("Catégorie supprimée");
      await refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de supprimer");
    } finally { setDeletingId(null); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-xl text-[#242421]">Catégories <span className="text-[#5a5a57] font-normal text-base">({cats.length})</span></h1>
        <button onClick={openAdd} className="text-xs bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-3 py-2 rounded-lg flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" />Ajouter</button>
      </div>

      {loading && <LoadingState label="Chargement des catégories..." />}
      {error && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger les catégories" />}

      {!loading && cats.length === 0 && <EmptyState label="Aucune catégorie. Créez-en une !" />}

      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {cats.map((cat) => {
            // `icone` est un slug texte libre (ex: "lightning", "wrench") saisi
            // dans le formulaire ci-dessous, pas un emoji à afficher tel quel —
            // l'afficher brut donnait des cartes moches avec du texte à la place
            // d'une icône ("lightning", "ruler"...). On le résout maintenant en
            // vraie icône via le même mapping que le site public, avec un repli
            // (Package) joliment stylé plutôt qu'un espace vide quand la
            // catégorie n'a pas d'icône reconnue.
            const CatIcon = resolveCategoryIcon(cat.icone);
            return (
              <div key={cat.id_categorie} className="bg-white rounded-xl p-4 shadow-sm border border-[#242421]/5 hover:shadow-md hover:border-[#b6f022]/30 transition-all">
                <div className="flex items-start gap-3 mb-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#e9eae5] flex items-center justify-center shrink-0">
                    <CatIcon className="w-5 h-5 text-[#386f21]" />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="font-bold text-[#242421] leading-tight">{cat.nom}</p>
                    {cat.description
                      ? <p className="text-xs text-[#5a5a57] mt-1 line-clamp-2">{cat.description}</p>
                      : <p className="text-xs text-[#5a5a57]/50 mt-1 italic">Aucune description</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(cat)} className="flex-1 border border-[#242421]/12 hover:border-[#386e69] text-[#242421] text-xs font-semibold py-2 rounded-lg transition-colors flex items-center justify-center gap-1">
                    <Edit2 className="w-3 h-3" />Modifier
                  </button>
                  <button
                    onClick={() => deleteCat(String(cat.id_categorie))}
                    disabled={deletingId === String(cat.id_categorie)}
                    className="flex-1 text-xs font-semibold py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors flex items-center justify-center gap-1 disabled:opacity-50">
                    {deletingId === String(cat.id_categorie) ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}Supprimer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <SimpleModal title={editCat ? "Modifier la catégorie" : "Nouvelle catégorie"} onClose={closeForm}>
          <div className="px-6 pb-6 pt-4 space-y-4">
            <FormInput label="Nom" value={cf.nom} onChange={(e) => setCf({ ...cf, nom: e.target.value })} placeholder="ex: Plomberie" />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#242421]">Description</label>
              <textarea value={cf.description} onChange={(e) => setCf({ ...cf, description: e.target.value })} rows={3} placeholder="Description de la catégorie..." className="w-full border border-[#242421]/15 rounded-xl px-3.5 py-2.5 text-sm text-[#242421] bg-[#f8f9f4] focus:outline-none focus:border-[#386e69] resize-none" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#242421]">Icône</label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {CATEGORY_ICON_OPTIONS.map(({ slug, label, Icon }) => {
                  const selected = cf.icone.trim().toLowerCase() === slug;
                  return (
                    <button key={slug} type="button" title={label} onClick={() => setCf({ ...cf, icone: slug })}
                      className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border-2 transition-all ${selected ? "border-[#b6f022] bg-[#b6f022]/15" : "border-[#242421]/10 hover:border-[#242421]/25 hover:bg-[#f8f9f4]"}`}>
                      <Icon className={`w-5 h-5 ${selected ? "text-[#386f21]" : "text-[#5a5a57]"}`} />
                      <span className={`text-[9px] font-medium leading-none ${selected ? "text-[#386f21]" : "text-[#5a5a57]"}`}>{label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#5a5a57]">Choisissez l{"'"}icône qui correspond le mieux au domaine de cette catégorie.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={closeForm} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm">Annuler</button>
              <button onClick={save} disabled={!cf.nom.trim() || saving} className="flex-1 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editCat ? "Enregistrer" : "Créer"}
              </button>
            </div>
          </div>
        </SimpleModal>
      )}
    </div>
  );
}

// 7. MODÉRATION AVIS
function AdminReviewsPage() {
  const [filter, setFilter] = useState("all");
  const [moderating, setModerating] = useState<string | null>(null);

  // GET /admin/avis ne documente aucun paramètre de filtre — on récupère tout
  // et on filtre côté client.
  const { data: avisRes, loading, error, refetch } = useFetch(() => adminAvisApi.list(), []);
  const allReviews: AdminAvis[] = avisRes?.data ?? [];
  const reviews = filter === "all" ? allReviews : allReviews.filter((r) => r.statut_moderation === filter);

  const doAction = async (id: string, statut_moderation: "publie" | "masque") => {
    setModerating(id);
    try {
      await adminAvisApi.moderer(id, statut_moderation);
      toast.success(statut_moderation === "publie" ? "Avis publié" : "Avis masqué");
      refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de la modération");
    } finally { setModerating(null); }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <h1 className="font-display font-black text-xl text-[#242421]">Avis & Modération</h1>

      <div className="flex gap-2 flex-wrap">
        {["all", "en_attente", "publie", "masque"].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === s ? "bg-[#242421] text-[#b6f022]" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {s === "all" ? "Tous" : s === "en_attente" ? "En attente" : s === "publie" ? "Publiés" : "Masqués"}
          </button>
        ))}
      </div>

      {loading && <LoadingState label="Chargement des avis..." />}
      {error && <ApiWarning error={error} onRetry={refetch} />}
      {!loading && reviews.length === 0 && <EmptyState title="Aucun avis" description="Aucun avis ne correspond aux critères sélectionnés." />}
      {!loading && reviews.length > 0 && (
        <ATable headers={["Client", "Artisan", "Note", "Commentaire", "Date", "Statut", "Actions"]}>
          {reviews.map((r) => (
            <ATR key={r.id_avis}>
              <ATD><span className="text-xs font-semibold">{r.client ? `${r.client.prenom} ${r.client.nom}` : "—"}</span></ATD>
              <ATD><span className="text-xs">{r.artisan ? `${r.artisan.prenom} ${r.artisan.nom}` : "—"}</span></ATD>
              <ATD><span className="flex items-center gap-1 text-xs font-bold"><Star className={`w-3 h-3 ${r.note >= 4 ? "fill-[#e2e221] text-[#e2e221]" : "fill-red-400 text-red-400"}`} />{r.note}</span></ATD>
              <ATD><span className="text-xs text-[#5a5a57] max-w-[180px] block truncate">{r.commentaire ?? "—"}</span></ATD>
              <ATD><span className="text-xs text-[#5a5a57]">{relativeTime(r.created_at)}</span></ATD>
              <ATD><ABadge s={r.statut_moderation} map={A_REV_STATUS} /></ATD>
              <ATD>
                <div className="flex gap-1 items-center">
                  {r.statut_moderation !== "publie" && (
                    <button
                      onClick={() => doAction(r.id_avis, "publie")}
                      disabled={moderating === r.id_avis}
                      className="text-xs text-[#386f21] hover:underline font-semibold disabled:opacity-50">
                      {moderating === r.id_avis ? "..." : "Publier"}
                    </button>
                  )}
                  {r.statut_moderation !== "masque" && (
                    <button
                      onClick={() => doAction(r.id_avis, "masque")}
                      disabled={moderating === r.id_avis}
                      className="text-xs text-red-500 hover:underline font-semibold ml-2 disabled:opacity-50">
                      {moderating === r.id_avis ? "..." : "Masquer"}
                    </button>
                  )}
                </div>
              </ATD>
            </ATR>
          ))}
        </ATable>
      )}
    </div>
  );
}

// 8. SUPPORT ADMIN
function AdminSupportPage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [traiting, setTraiting] = useState<string | null>(null);

  const { data: ticketsRes, loading, error, refetch } = useFetch(
    () => adminSupportApi.list(filter !== "all" ? { statut: filter } : {}),
    [filter]
  );
  const tickets: SupportTicket[] = ticketsRes?.data ?? [];

  const handleTraiter = async (id: string) => {
    if (!window.confirm("Marquer ce ticket comme traité ?")) return;
    setTraiting(id);
    try {
      await adminSupportApi.traiter(id);
      toast.success("Ticket marqué comme traité");
      refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur");
    } finally { setTraiting(null); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
        <h1 className="font-display font-black text-xl text-[#242421]">Support</h1>
        <div className="flex gap-1.5 flex-wrap">
          {["all", "non_lu", "lu", "traite"].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === s ? "bg-[#242421] text-[#b6f022]" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
              {s === "all" ? "Tous" : s === "non_lu" ? "Non lus" : s === "lu" ? "Lus" : "Traités"}
            </button>
          ))}
        </div>
      </div>

      {loading && <LoadingState label="Chargement des tickets..." />}
      {error && <ApiWarning error={error} onRetry={refetch} />}
      {!loading && tickets.length === 0 && <EmptyState title="Aucun ticket" description="Aucun ticket de support pour l'instant." />}

      <div className="space-y-2">
        {tickets.map((t) => {
          const isOpen = openId === t.id_message;
          return (
            <div key={t.id_message} className={`bg-white rounded-2xl shadow-sm border-2 transition-all duration-200 overflow-hidden ${isOpen ? "border-[#b6f022]" : "border-transparent hover:border-[#242421]/10"}`}>
              <button onClick={() => setOpenId(isOpen ? null : t.id_message)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left">
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${t.statut === "non_lu" ? "bg-red-400" : t.statut === "traite" ? "bg-[#6db916]" : "bg-[#5a5a57]"}`} />
                <div className="flex-1 min-w-0">
                  <span className="font-bold text-[#242421] text-sm">{t.nom}</span>
                  <p className="text-xs text-[#5a5a57] truncate mt-0.5">{t.sujet}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <ABadge s={t.statut} map={A_TKT_STATUS} />
                  <span className="text-[10px] text-[#5a5a57] hidden sm:block">{relativeTime(t.created_at)}</span>
                  <ChevronDown className={`w-4 h-4 text-[#b6f022] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-[#e9eae5]">
                  <div className="px-4 py-2 bg-[#f8f9f4] flex flex-wrap items-center gap-3 text-xs text-[#5a5a57]">
                    <span>Ticket <span className="font-mono font-bold text-[#242421]">#{t.id_message.slice(0, 8)}</span></span>
                    <span>·</span>
                    <span>{relativeTime(t.created_at)}</span>
                    {t.statut !== "traite" && (
                      <button
                        onClick={() => handleTraiter(t.id_message)}
                        disabled={traiting === t.id_message}
                        className="ml-auto text-xs bg-[#b6f022]/20 text-[#386f21] font-bold px-2.5 py-1 rounded-lg hover:bg-[#b6f022]/40 transition-colors disabled:opacity-50 flex items-center gap-1">
                        {traiting === t.id_message ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                        Marquer traité
                      </button>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#242421] leading-relaxed bg-[#e9eae5] rounded-xl px-3 py-2.5">{t.message}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 9. BLOG & CONTENU
function AdminBlogPage() {
  const [showForm, setShowForm] = useState(false);
  const [editPost, setEditPost] = useState<BlogPost | null>(null);
  const [saving, setSaving] = useState(false);
  const [af, setAf] = useState({ titre: "", contenu: "", statut: "brouillon" as "brouillon" | "publie" });
  const [statusToggling, setStatusToggling] = useState<string | null>(null);

  const { data: blogRes, loading, error, refetch } = useFetch(() => blogApi.listAdmin(), []);
  const articles: BlogPost[] = blogRes?.data ?? [];

  const openAdd = () => { setAf({ titre: "", contenu: "", statut: "brouillon" }); setEditPost(null); setShowForm(true); };
  const openEdit = (a: BlogPost) => { setAf({ titre: a.titre, contenu: a.contenu ?? "", statut: a.statut === "publie" ? "publie" : "brouillon" }); setEditPost(a); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditPost(null); };

  const save = async () => {
    if (!af.titre.trim()) return;
    setSaving(true);
    try {
      if (editPost) {
        await blogApi.update(editPost.id, { titre: af.titre, contenu: af.contenu });
        toast.success("Article mis à jour");
      } else {
        await blogApi.create({ titre: af.titre, contenu: af.contenu });
        toast.success("Article créé !");
      }
      await refetch();
      closeForm();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de l'enregistrement");
    } finally { setSaving(false); }
  };

  const publish = async (post: BlogPost) => {
    setStatusToggling(post.id);
    try {
      await blogApi.publier(post.id);
      toast.success("Article publié !");
      await refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur");
    } finally { setStatusToggling(null); }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-xl text-[#242421]">Blog & Contenu <span className="text-[#5a5a57] font-normal text-base">({articles.length})</span></h1>
        <button onClick={openAdd} className="text-xs bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-3 py-2 rounded-lg flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" />Nouvel article</button>
      </div>

      {loading && <LoadingState label="Chargement des articles..." />}
      {error && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger les articles" />}
      {!loading && articles.length === 0 && <EmptyState label="Aucun article. Créez le premier !" />}

      <div className="space-y-3">
        {articles.map((a) => (
          <div key={a.id} className="bg-white rounded-xl p-4 shadow-sm border border-[#242421]/5 flex items-center gap-4">
            {a.image_couverture && (
              <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#e9eae5] shrink-0">
                <img src={a.image_couverture} alt="" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[#242421] text-sm truncate">{a.titre}</p>
              <div className="flex items-center gap-3 mt-0.5 text-xs text-[#5a5a57]">
                {a.auteur && <span>{a.auteur.prenom} {a.auteur.nom}</span>}
                {(a.published_at ?? a.created_at) && <><span>·</span><span>{new Date(a.published_at ?? a.created_at).toLocaleDateString("fr-FR")}</span></>}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${a.statut === "publie" ? "bg-[#b6f022]/20 text-[#386f21]" : "bg-yellow-100 text-yellow-800"}`}>
                {a.statut === "publie" ? "Publié" : a.statut === "archive" ? "Archivé" : "Brouillon"}
              </span>
              {a.statut !== "publie" && (
                <button
                  onClick={() => publish(a)}
                  disabled={statusToggling === a.id}
                  className="text-xs text-[#386e69] font-semibold hover:underline disabled:opacity-50">
                  {statusToggling === a.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Publier"}
                </button>
              )}
              <button onClick={() => openEdit(a)} className="text-xs text-[#5a5a57] font-semibold hover:text-[#242421]">Modifier</button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <SimpleModal title={editPost ? "Modifier l'article" : "Nouvel article"} onClose={closeForm} wide>
          <div className="px-6 pb-6 pt-4 space-y-4">
            <FormInput label="Titre de l'article" placeholder="ex: 5 conseils pour choisir un bon électricien" value={af.titre} onChange={(e) => setAf({ ...af, titre: e.target.value })} />
            {!editPost && <p className="text-xs text-[#5a5a57] bg-[#f8f9f4] rounded-lg p-2.5">L'article sera créé en brouillon. Utilisez « Publier » depuis la liste pour le mettre en ligne.</p>}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Contenu</label>
              <textarea value={af.contenu} onChange={(e) => setAf({ ...af, contenu: e.target.value })} rows={7} placeholder="Rédigez le contenu de l'article..." className="w-full border border-[#242421]/15 rounded-xl px-3.5 py-2.5 text-sm text-[#242421] bg-[#f8f9f4] focus:outline-none focus:border-[#386e69] resize-none" />
            </div>
            <div className="flex gap-3">
              <button onClick={closeForm} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm">Annuler</button>
              <button onClick={save} disabled={!af.titre.trim() || saving} className="flex-1 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editPost ? "Enregistrer" : "Créer l'article"}
              </button>
            </div>
          </div>
        </SimpleModal>
      )}
    </div>
  );
}

// 10. SERVICES ADMIN
const TARIF_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: "unitaire", label: "Unitaire (par intervention)" },
  { value: "surface", label: "Surface (au m²)" },
  { value: "distance", label: "Distance" },
  { value: "sur_devis", label: "Sur devis" },
];
const PARCOURS_OPTIONS: { value: string; label: string }[] = [
  { value: "A_standard", label: "A — Standard (mise en relation directe)" },
  { value: "B_grands_travaux", label: "B — Grands travaux (devis)" },
];

function AdminServicesPage() {
  const [editService, setEditService] = useState<Prestation | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sf, setSf] = useState({ nom: "", description: "", unite_mesure: "" });
  const [nf, setNf] = useState({ id_categorie: "", nom: "", description: "", type_tarification: "unitaire", unite_mesure: "", parcours: "A_standard" });
  // "Service" ici = "Prestation" côté base de données (même table/entité,
  // chargée via GET /prestations) — ce n'est pas un doublon ni une donnée
  // fictive séparée.
  const [categoryFilter, setCategoryFilter] = useState("");

  const { data: catsRes } = useFetch(() => categoriesApi.list(), []);
  const categories: Category[] = catsRes?.data ?? [];
  // GET /prestations ne charge pas la relation "catégorie" (contrairement à
  // GET /categories qui imbrique ses prestations) : la colonne Catégorie
  // affichait donc toujours "—". On reconstitue le nom nous-mêmes à partir de
  // `id_categorie` (toujours présent) et de la liste des catégories déjà
  // chargée, plutôt que de dépendre d'une relation absente de la réponse.
  const catNameById: Record<string, string> = {};
  categories.forEach((c) => { catNameById[String(c.id_categorie)] = c.nom; });

  const { data: svcRes, loading, error, refetch } = useFetch(
    () => servicesApi.list(categoryFilter ? { categorie_id: categoryFilter } : undefined),
    [categoryFilter]
  );
  const services: Prestation[] = svcRes?.data ?? [];

  const openEdit = (s: Prestation) => {
    setSf({ nom: s.nom, description: s.description ?? "", unite_mesure: s.unite_mesure ?? "" });
    setEditService(s);
  };
  const closeEdit = () => { setEditService(null); };

  const save = async () => {
    if (!editService) return;
    setSaving(true);
    try {
      await servicesApi.update(editService.id_prestation, { nom: sf.nom, description: sf.description, unite_mesure: sf.unite_mesure || undefined });
      toast.success("Service mis à jour");
      await refetch();
      closeEdit();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de l'enregistrement");
    } finally { setSaving(false); }
  };

  const openAdd = () => { setNf({ id_categorie: categoryFilter || categories[0]?.id_categorie || "", nom: "", description: "", type_tarification: "unitaire", unite_mesure: "", parcours: "A_standard" }); setShowAdd(true); };
  const closeAdd = () => setShowAdd(false);

  const createService = async () => {
    if (!nf.nom.trim() || !nf.id_categorie) return;
    setSaving(true);
    try {
      await adminPrestationsApi.create({
        id_categorie: nf.id_categorie,
        nom: nf.nom,
        description: nf.description || undefined,
        type_tarification: nf.type_tarification as TypeTarification,
        unite_mesure: nf.unite_mesure || undefined,
        parcours: nf.parcours as Parcours,
      });
      toast.success("Service créé !");
      await refetch();
      closeAdd();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de la création");
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="font-display font-black text-xl text-[#242421]">Services <span className="text-[#5a5a57] font-normal text-base">({services.length})</span></h1>
        <div className="flex items-center gap-2">
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs font-medium text-[#242421] bg-white border border-[#242421]/12 rounded-lg px-3 py-2 outline-none focus:border-[#386e69]">
            <option value="">Toutes les catégories</option>
            {categories.map((c) => <option key={c.id_categorie} value={c.id_categorie}>{c.nom}</option>)}
          </select>
          <button onClick={() => refetch()} className="text-xs text-[#386e69] font-semibold hover:underline flex items-center gap-1"><RefreshCw className="w-3 h-3" />Actualiser</button>
          <button onClick={openAdd} className="text-xs bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-3 py-2 rounded-lg flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" />Ajouter</button>
        </div>
      </div>

      {loading && <LoadingState label="Chargement des services..." />}
      {error && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger les services" />}
      {!loading && services.length === 0 && <EmptyState label={categoryFilter ? "Aucun service dans cette catégorie" : "Aucun service disponible"} />}

      {!loading && services.length > 0 && (
        <ATable headers={["Service", "Catégorie", "Type de tarification", "Unité", "Actions"]}>
          {services.map((s) => (
            <ATR key={s.id_prestation}>
              <ATD>
                <div>
                  <p className="font-semibold text-sm text-[#242421]">{s.nom}</p>
                  {s.description && <p className="text-xs text-[#5a5a57] truncate max-w-[180px]">{s.description}</p>}
                </div>
              </ATD>
              <ATD><span className="text-xs text-[#5a5a57]">{s.categorie?.nom ?? catNameById[String(s.id_categorie)] ?? "—"}</span></ATD>
              <ATD><span className="text-xs font-bold capitalize">{s.type_tarification}</span></ATD>
              <ATD><span className="text-xs text-[#5a5a57]">{s.unite_mesure ?? "—"}</span></ATD>
              <ATD>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(s)} className="text-xs text-[#386e69] font-semibold hover:underline flex items-center gap-0.5"><Edit2 className="w-3 h-3" />Modifier</button>
                </div>
              </ATD>
            </ATR>
          ))}
        </ATable>
      )}

      {editService && (
        <SimpleModal title="Modifier le service" onClose={closeEdit}>
          <div className="px-6 pb-6 pt-4 space-y-4">
            <FormInput label="Nom du service" value={sf.nom} onChange={(e) => setSf({ ...sf, nom: e.target.value })} placeholder="ex: Installation électrique" />
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Description</label>
              <textarea value={sf.description} onChange={(e) => setSf({ ...sf, description: e.target.value })} rows={3} placeholder="Description du service..." className="w-full border border-[#242421]/15 rounded-xl px-3.5 py-2.5 text-sm text-[#242421] bg-[#f8f9f4] focus:outline-none focus:border-[#386e69] resize-none" />
            </div>
            <FormInput label="Unité de mesure" value={sf.unite_mesure} onChange={(e) => setSf({ ...sf, unite_mesure: e.target.value })} placeholder="ex: m², heure" />
            <p className="text-xs text-[#5a5a57] bg-[#f8f9f4] rounded-lg p-2.5">La suppression d'un service et la tarification détaillée ne sont pas encore prises en charge par l'API.</p>
            <div className="flex gap-3">
              <button onClick={closeEdit} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm">Annuler</button>
              <button onClick={save} disabled={saving} className="flex-1 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}Enregistrer
              </button>
            </div>
          </div>
        </SimpleModal>
      )}

      {showAdd && (
        <SimpleModal title="Nouveau service" onClose={closeAdd}>
          <div className="px-6 pb-6 pt-4 space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Catégorie</label>
              <select value={nf.id_categorie} onChange={(e) => setNf({ ...nf, id_categorie: e.target.value })}
                className="w-full border border-[#242421]/12 rounded-xl px-3.5 py-2.5 text-sm text-[#242421] bg-white outline-none focus:border-[#386e69]">
                {categories.length === 0 && <option value="">Aucune catégorie — créez-en une d{"'"}abord</option>}
                {categories.map((c) => <option key={c.id_categorie} value={c.id_categorie}>{c.nom}</option>)}
              </select>
            </div>
            <FormInput label="Nom du service" value={nf.nom} onChange={(e) => setNf({ ...nf, nom: e.target.value })} placeholder="ex: Installation électrique" />
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Description</label>
              <textarea value={nf.description} onChange={(e) => setNf({ ...nf, description: e.target.value })} rows={3} placeholder="Description du service..." className="w-full border border-[#242421]/15 rounded-xl px-3.5 py-2.5 text-sm text-[#242421] bg-[#f8f9f4] focus:outline-none focus:border-[#386e69] resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Type de tarification</label>
                <select value={nf.type_tarification} onChange={(e) => setNf({ ...nf, type_tarification: e.target.value })}
                  className="w-full border border-[#242421]/12 rounded-xl px-3.5 py-2.5 text-sm text-[#242421] bg-white outline-none focus:border-[#386e69]">
                  {TARIF_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <FormInput label="Unité de mesure" value={nf.unite_mesure} onChange={(e) => setNf({ ...nf, unite_mesure: e.target.value })} placeholder="ex: m², heure" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Parcours</label>
              <select value={nf.parcours} onChange={(e) => setNf({ ...nf, parcours: e.target.value })}
                className="w-full border border-[#242421]/12 rounded-xl px-3.5 py-2.5 text-sm text-[#242421] bg-white outline-none focus:border-[#386e69]">
                {PARCOURS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="flex gap-3">
              <button onClick={closeAdd} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm">Annuler</button>
              <button onClick={createService} disabled={!nf.nom.trim() || !nf.id_categorie || saving} className="flex-1 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}Créer
              </button>
            </div>
          </div>
        </SimpleModal>
      )}
    </div>
  );
}

// 10bis. MON PROFIL (infos du compte admin connecté — distinct des
// "Paramètres" ci-dessous qui configurent la plateforme, pas le compte).
function AdminProfilePage() {
  const store = useContext(AppContext);
  const { data: meRes, loading: meLoading } = useFetch(() => usersApi.me(), []);
  const me = meRes?.data ?? store?.currentUser ?? null;

  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ password: "", password_confirmation: "" });
  const [pwSaving, setPwSaving] = useState(false);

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

  if (meLoading && !me) return <LoadingState label="Chargement du profil..." />;

  const joinedYear = me ? new Date(me.date_creation).getFullYear() : "—";
  const roleLabel: Record<string, string> = { administrateur: "Administrateur", client: "Client", artisan: "Artisan", societe_partenaire: "Société partenaire" };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="font-display font-black text-xl text-[#242421]">Mon profil</h1>
        <p className="text-[#5a5a57] text-sm mt-0.5">Vos informations de compte administrateur</p>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#e9eae5] flex items-center justify-center shrink-0">
            {me?.photo
              ? <img src={me.photo} alt="" className="w-full h-full object-cover" />
              : <User className="w-7 h-7 text-[#5a5a57]" />}
          </div>
          <div>
            <p className="font-display font-bold text-lg text-[#242421]">{me ? `${me.prenom} ${me.nom}` : "—"}</p>
            <p className="text-[#5a5a57] text-sm">{roleLabel[me?.type_utilisateur ?? ""] ?? "Administrateur"} · Membre depuis {joinedYear}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5 space-y-4">
        <h2 className="font-bold text-[#242421] text-sm">Informations personnelles</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput label="Prénom" value={me?.prenom ?? ""} disabled readOnly />
          <FormInput label="Nom" value={me?.nom ?? ""} disabled readOnly />
          <FormInput label="Email" value={me?.email ?? ""} disabled readOnly />
        </div>
        <p className="text-xs text-[#5a5a57] bg-[#f8f9f4] rounded-lg p-2.5">La modification de ces informations n{"'"}est pas encore prise en charge par l{"'"}API.</p>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <h2 className="font-bold text-[#242421] mb-4 text-sm">Sécurité du compte</h2>
        <button onClick={() => setPwOpen(!pwOpen)}
          className="w-full flex items-center justify-between p-3.5 bg-[#e9eae5] rounded-xl hover:bg-[#e9eae5]/70 transition-colors">
          <span className="font-semibold text-[#242421] text-sm">Modifier le mot de passe</span>
          <ChevronRight className={`w-4 h-4 text-[#5a5a57] transition-transform ${pwOpen ? "rotate-90" : ""}`} />
        </button>
        {pwOpen && (
          <div className="space-y-3 p-4 mt-3 bg-[#f8f9f4] rounded-xl border border-[#242421]/5">
            <FormInput label="Nouveau mot de passe" type="password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} placeholder="••••••••" />
            <FormInput label="Confirmer le mot de passe" type="password" value={pw.password_confirmation} onChange={(e) => setPw({ ...pw, password_confirmation: e.target.value })} placeholder="••••••••" />
            <button onClick={savePassword} disabled={pwSaving}
              className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-50 transition-all flex items-center justify-center gap-2">
              {pwSaving && <Loader2 className="w-4 h-4 animate-spin" />}Enregistrer le mot de passe
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// 11. PARAMÈTRES SYSTÈME
function AdminSettingsPage() {
  const [settingsTab, setSettingsTab] = useState("platform");
  const { data: remote, loading, error, refetch } = useFetch(() => adminParametresApi.get(), []);

  const [pf, setPf] = useState({ nom_plateforme: "", slogan: "", email_contact: "" });
  const [methods, setMethods] = useState({ paiement_mobile_active: false, paiement_carte_active: false });
  const [notif, setNotif] = useState({ notifications_email: true, notifications_push: true, notifications_sms: true });
  const [twoFA, setTwoFA] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!remote) return;
    setPf({ nom_plateforme: remote.nom_plateforme ?? "", slogan: remote.slogan ?? "", email_contact: remote.email_contact ?? "" });
    setMethods({
      paiement_mobile_active: remote.paiement_mobile_active ?? false,
      paiement_carte_active: remote.paiement_carte_active ?? false,
    });
    setNotif({
      notifications_email: remote.notifications_email ?? true,
      notifications_push: remote.notifications_push ?? true,
      notifications_sms: remote.notifications_sms ?? true,
    });
    setTwoFA(remote.double_auth_active ?? false);
  }, [remote]);

  const tabs = [
    { id: "platform", label: "Plateforme" },
    { id: "payments", label: "Paiements" },
    { id: "notifications", label: "Notifications" },
    { id: "security", label: "Sécurité" },
  ];

  // PUT /admin/parametres — les champs non fournis conservent leur valeur
  // actuelle, mais on envoie toujours l'objet complet par simplicité.
  const save = async () => {
    setSaving(true);
    try {
      await adminParametresApi.update({
        nom_plateforme: pf.nom_plateforme,
        slogan: pf.slogan,
        email_contact: pf.email_contact,
        paiement_mobile_active: methods.paiement_mobile_active,
        paiement_carte_active: methods.paiement_carte_active,
        notifications_email: notif.notifications_email,
        notifications_push: notif.notifications_push,
        notifications_sms: notif.notifications_sms,
        double_auth_active: twoFA,
      });
      toast.success("Paramètres enregistrés");
      refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de l'enregistrement");
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <h1 className="font-display font-black text-xl text-[#242421]">Paramètres système</h1>

      <div className="flex gap-1 bg-white rounded-xl border border-[#242421]/8 p-1.5 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setSettingsTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${settingsTab === t.id ? "bg-[#242421] text-[#b6f022]" : "text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading && <LoadingState label="Chargement des paramètres..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger les paramètres" />}

      {!loading && !error && (
        <>
          {settingsTab === "platform" && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5 space-y-4">
              <h2 className="font-bold text-[#242421] text-sm">Informations de la plateforme</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput label="Nom de la plateforme" value={pf.nom_plateforme} onChange={(e) => setPf({ ...pf, nom_plateforme: e.target.value })} />
                <FormInput label="Slogan" value={pf.slogan} onChange={(e) => setPf({ ...pf, slogan: e.target.value })} />
                <FormInput label="Email de contact" type="email" value={pf.email_contact} onChange={(e) => setPf({ ...pf, email_contact: e.target.value })} />
              </div>
              <button onClick={save} disabled={saving} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-6 py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 flex items-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}Enregistrer
              </button>
            </div>
          )}

          {settingsTab === "payments" && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5 space-y-4">
              <h2 className="font-bold text-[#242421] text-sm">Méthodes de paiement</h2>
              <div className="flex items-center justify-between p-3.5 bg-[#f8f9f4] rounded-xl">
                <div><p className="font-semibold text-[#242421] text-sm">Paiement mobile (MTN / Moov)</p><p className="text-xs text-[#5a5a57] mt-0.5">{methods.paiement_mobile_active ? "Actif" : "Inactif"}</p></div>
                <Toggle checked={methods.paiement_mobile_active} onChange={() => setMethods({ ...methods, paiement_mobile_active: !methods.paiement_mobile_active })} label="" />
              </div>
              <div className="flex items-center justify-between p-3.5 bg-[#f8f9f4] rounded-xl">
                <div><p className="font-semibold text-[#242421] text-sm">Carte bancaire</p><p className="text-xs text-[#5a5a57] mt-0.5">{methods.paiement_carte_active ? "Actif" : "Inactif"}</p></div>
                <Toggle checked={methods.paiement_carte_active} onChange={() => setMethods({ ...methods, paiement_carte_active: !methods.paiement_carte_active })} label="" />
              </div>
              <button onClick={save} disabled={saving} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-6 py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 flex items-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}Enregistrer
              </button>
            </div>
          )}

          {settingsTab === "notifications" && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5 space-y-4">
              <h2 className="font-bold text-[#242421] text-sm">Notifications automatiques</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3.5 bg-[#f8f9f4] rounded-xl">
                  <div><p className="font-semibold text-[#242421] text-sm">Notifications email</p><p className="text-xs text-[#5a5a57] mt-0.5">Confirmations, factures, alertes</p></div>
                  <Toggle checked={notif.notifications_email} onChange={() => setNotif({ ...notif, notifications_email: !notif.notifications_email })} label="" />
                </div>
                <div className="flex items-center justify-between p-3.5 bg-[#f8f9f4] rounded-xl">
                  <div><p className="font-semibold text-[#242421] text-sm">Notifications push</p><p className="text-xs text-[#5a5a57] mt-0.5">Alertes dans l'application</p></div>
                  <Toggle checked={notif.notifications_push} onChange={() => setNotif({ ...notif, notifications_push: !notif.notifications_push })} label="" />
                </div>
                <div className="flex items-center justify-between p-3.5 bg-[#f8f9f4] rounded-xl">
                  <div><p className="font-semibold text-[#242421] text-sm">Notifications SMS</p><p className="text-xs text-[#5a5a57] mt-0.5">Alertes par SMS</p></div>
                  <Toggle checked={notif.notifications_sms} onChange={() => setNotif({ ...notif, notifications_sms: !notif.notifications_sms })} label="" />
                </div>
              </div>
              <button onClick={save} disabled={saving} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-6 py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 flex items-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}Enregistrer
              </button>
            </div>
          )}

          {settingsTab === "security" && (
            <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5 space-y-4">
              <h2 className="font-bold text-[#242421] text-sm">Sécurité</h2>
              <div className="flex items-center justify-between p-3.5 bg-[#f8f9f4] rounded-xl">
                <div><p className="font-semibold text-[#242421] text-sm">Double authentification (2FA)</p><p className="text-xs text-[#5a5a57] mt-0.5">Pour tous les comptes administrateurs</p></div>
                <Toggle checked={twoFA} onChange={() => setTwoFA(!twoFA)} label="" />
              </div>
              <button onClick={save} disabled={saving} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-6 py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 flex items-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}Enregistrer
              </button>
              <p className="text-xs text-[#5a5a57]">La gestion des comptes admin par rôle se trouve désormais dans <span className="font-semibold">Rôles & permissions</span>.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// 11. PARTENAIRES
function AdminPartnersPage() {
  const [tab, setTab] = useState<"all" | StatutValidationPartenaire>("all");
  const [detail, setDetail] = useState<Partenaire | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const { data: partnersRes, loading, error, refetch } = useFetch(
    () => adminPartenairesApi.list(tab !== "all" ? tab : undefined), [tab]
  );
  const partners: Partenaire[] = partnersRes?.data ?? [];

  const statutBadge: Record<StatutValidationPartenaire, [string, string]> = {
    en_attente: ["En attente", "bg-yellow-100 text-yellow-800"],
    validee: ["Validé", "bg-[#b6f022]/20 text-[#386f21]"],
    rejetee: ["Rejeté", "bg-red-50 text-red-600"],
  };

  const doAction = async (id: string, statut: "validee" | "rejetee") => {
    setActionLoading(id);
    try {
      await adminPartenairesApi.updateStatus(id, statut);
      toast.success(statut === "validee" ? "Partenaire validé" : "Partenaire rejeté");
      refetch();
      setDetail(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de la mise à jour");
    } finally { setActionLoading(null); }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-xl text-[#242421]">Sociétés Partenaires</h1>
        <button onClick={() => refetch()} className="text-xs text-[#386e69] font-semibold hover:underline flex items-center gap-1"><RefreshCw className="w-3 h-3" />Actualiser</button>
      </div>
      <div className="flex gap-2 flex-wrap">
        {([["all", "Tous"], ["en_attente", "En attente"], ["validee", "Validés"], ["rejetee", "Rejetés"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${tab === id ? "bg-[#242421] text-[#b6f022]" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {label}
          </button>
        ))}
      </div>

      {loading && <LoadingState label="Chargement des sociétés partenaires..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger les partenaires" />}

      {!loading && !error && partners.length === 0 && <EmptyState label="Aucune société partenaire" />}

      {!loading && !error && partners.length > 0 && (
        <ATable headers={["Société", "Contact", "Zone de couverture", "Type d'équipements", "Statut", "Actions"]}>
          {partners.map((p) => (
            <ATR key={p.id}>
              <ATD><button onClick={() => setDetail(p)} className="font-semibold text-[#242421] hover:text-[#386e69] transition-colors">{p.raison_sociale}</button></ATD>
              <ATD><span className="text-xs">{p.email || "—"}{p.telephone ? ` · ${p.telephone}` : ""}</span></ATD>
              <ATD><span className="text-xs text-[#5a5a57]">{p.zone_couverture || "—"}</span></ATD>
              <ATD><span className="text-xs text-[#5a5a57] truncate max-w-[180px] block">{p.type_equipements_fournis || "—"}</span></ATD>
              <ATD><span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${statutBadge[p.statut_validation][1]}`}>{statutBadge[p.statut_validation][0]}</span></ATD>
              <ATD>
                <div className="flex gap-1 flex-wrap">
                  {p.statut_validation === "en_attente" && <>
                    <button onClick={() => doAction(p.id, "validee")} disabled={actionLoading !== null} className="text-xs bg-[#b6f022]/20 hover:bg-[#b6f022]/40 text-[#386f21] font-bold px-2 py-1 rounded transition-colors disabled:opacity-50">
                      {actionLoading === p.id ? <Loader2 className="w-3 h-3 animate-spin inline" /> : "Valider"}
                    </button>
                    <button onClick={() => doAction(p.id, "rejetee")} disabled={actionLoading !== null} className="text-xs bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-2 py-1 rounded transition-colors disabled:opacity-50">Refuser</button>
                  </>}
                  <button onClick={() => setDetail(p)} className="text-xs text-[#386e69] hover:underline font-semibold px-1">Voir</button>
                </div>
              </ATD>
            </ATR>
          ))}
        </ATable>
      )}

      {detail && (
        <SimpleModal title={`Partenaire — ${detail.raison_sociale}`} onClose={() => setDetail(null)} wide>
          <div className="px-6 pb-6 pt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[["Email", detail.email || "—"], ["Téléphone", detail.telephone || "—"], ["Zone de couverture", detail.zone_couverture || "—"], ["Statut", statutBadge[detail.statut_validation][0]]].map(([l, v]) => (
                <div key={l as string} className="bg-[#f8f9f4] rounded-lg p-3">
                  <p className="text-xs text-[#5a5a57]">{l as string}</p>
                  <p className="font-semibold text-[#242421] mt-0.5">{String(v)}</p>
                </div>
              ))}
            </div>
            {detail.type_equipements_fournis && (
              <div>
                <p className="text-xs font-bold text-[#5a5a57] uppercase tracking-wider mb-2">Types d{"'"}équipements fournis</p>
                <p className="text-sm text-[#242421] bg-[#f8f9f4] rounded-lg p-3">{detail.type_equipements_fournis}</p>
              </div>
            )}
            <div className="flex gap-2 pt-2">
              {detail.statut_validation === "en_attente" && <>
                <button onClick={() => doAction(detail.id, "validee")} disabled={actionLoading !== null} className="flex-1 bg-[#b6f022] text-[#242421] font-bold py-2.5 rounded-xl text-sm disabled:opacity-50">Valider</button>
                <button onClick={() => doAction(detail.id, "rejetee")} disabled={actionLoading !== null} className="flex-1 bg-red-500 text-white font-bold py-2.5 rounded-xl text-sm disabled:opacity-50">Refuser</button>
              </>}
              <button onClick={() => setDetail(null)} className="flex-1 border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm">Fermer</button>
            </div>
          </div>
        </SimpleModal>
      )}
    </div>
  );
}

// 12. TARIFICATION
function AdminPricingPage() {
  const pricingData = A_CATS.map((cat) => ({
    ...cat,
    base: parseInt(cat.avgPrice.replace(/\s/g, "")) || 15000,
    depl: 2000,
    urgence: Math.round(parseInt(cat.avgPrice.replace(/\s/g, "")) * 0.3) || 4500,
    fournitures: Math.round(parseInt(cat.avgPrice.replace(/\s/g, "")) * 0.5) || 7500,
  }));

  const [prices, setPrices] = useState(pricingData);
  const [simService, setSimService] = useState(pricingData[0]?.id || 1);
  const [simUrgent, setSimUrgent] = useState(false);
  const [simFournitures, setSimFournitures] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editField, setEditField] = useState("");
  const [editVal, setEditVal] = useState("");

  const simCat = prices.find((p) => p.id === simService) || prices[0];
  const simTotal = simCat ? simCat.base + simCat.depl + (simUrgent ? simCat.urgence : 0) + (simFournitures ? simCat.fournitures : 0) : 0;

  const startEdit = (id: number, field: string, val: number) => {
    setEditId(id); setEditField(field); setEditVal(String(val));
  };
  const saveEdit = () => {
    if (editId === null) return;
    setPrices((prev) => prev.map((p) => p.id === editId ? { ...p, [editField]: parseInt(editVal) || 0 } : p));
    setEditId(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-xl text-[#242421]">Tarification</h1>
        <button onClick={() => toast.success("Tarifs enregistrés")} className="text-xs bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-3 py-2 rounded-lg">Enregistrer tout</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {prices.map((cat) => (
          <div key={cat.id} className="bg-white rounded-xl p-4 shadow-sm border border-[#242421]/5">
            <p className="font-bold text-[#242421] mb-3">{cat.name}</p>
            <div className="space-y-2">
              {[["Prix de base (FCFA/h)", "base", cat.base], ["Déplacement (FCFA)", "depl", cat.depl], ["Urgence (+FCFA)", "urgence", cat.urgence], ["Fournitures (FCFA)", "fournitures", cat.fournitures]].map(([label, field, val]) => (
                <div key={field as string} className="flex items-center justify-between py-1.5 border-b border-[#e9eae5] last:border-0">
                  <span className="text-xs text-[#5a5a57]">{label as string}</span>
                  {editId === cat.id && editField === field ? (
                    <div className="flex items-center gap-1">
                      <input value={editVal} onChange={(e) => setEditVal(e.target.value)} className="w-20 text-xs border border-[#b6f022] rounded px-1.5 py-0.5 outline-none text-right" autoFocus />
                      <button onClick={saveEdit} className="text-[#386f21]"><Check className="w-3 h-3" /></button>
                    </div>
                  ) : (
                    <button onClick={() => startEdit(cat.id, field as string, val as number)} className="text-xs font-bold text-[#242421] hover:text-[#386e69] transition-colors">{(val as number).toLocaleString()} F</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Price simulator */}
      <div className="bg-[#242421] rounded-xl p-5">
        <p className="font-bold text-white mb-4 flex items-center gap-2"><Sliders className="w-4 h-4 text-[#b6f022]" />Simulateur de prix</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <label className="text-xs text-white/50 font-semibold block mb-1.5">Service</label>
              <select value={simService} onChange={(e) => setSimService(Number(e.target.value))} className="w-full text-xs bg-white/10 text-white border border-white/15 rounded-lg px-3 py-2 outline-none">
                {prices.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={simUrgent} onChange={(e) => setSimUrgent(e.target.checked)} className="w-4 h-4 accent-[#b6f022]" />
              <span className="text-xs text-white/70">Intervention urgente</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={simFournitures} onChange={(e) => setSimFournitures(e.target.checked)} className="w-4 h-4 accent-[#b6f022]" />
              <span className="text-xs text-white/70">Fournitures incluses</span>
            </label>
          </div>
          <div className="bg-white/8 rounded-xl p-4 space-y-2">
            <p className="text-xs text-white/50 font-semibold uppercase tracking-wider">Estimation</p>
            {simCat && [
              ["Main-d'œuvre", simCat.base],
              ["Déplacement", simCat.depl],
              ...(simUrgent ? [["Urgence", simCat.urgence]] : []),
              ...(simFournitures ? [["Fournitures", simCat.fournitures]] : []),
            ].map(([l, v]) => (
              <div key={l as string} className="flex justify-between text-xs">
                <span className="text-white/50">{l as string}</span>
                <span className="text-white font-semibold">{(v as number).toLocaleString()} F</span>
              </div>
            ))}
            <div className="border-t border-white/15 pt-2 flex justify-between">
              <span className="text-white font-bold text-sm">Total estimé</span>
              <span className="font-display font-black text-[#b6f022] text-lg">{simTotal.toLocaleString()} F</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 13. ABONNEMENTS
function AdminSubscriptionsPage() {
  const premiumSubscribers = [
    { name: "Sara Konou", email: "sara@gmail.com", since: "1 janv. 2025", expires: "1 janv. 2026", status: "actif" },
    { name: "Jean Ahoton", email: "jean.a@gmail.com", since: "15 mars 2025", expires: "15 mars 2026", status: "actif" },
    { name: "Martin Sossa", email: "martin.s@gmail.com", since: "10 mai 2025", expires: "10 juin 2025", status: "expire" },
  ];
  const mrr = A_SUBSCRIPTIONS_DATA[1].clients * A_SUBSCRIPTIONS_DATA[1].price;
  const total = A_SUBSCRIPTIONS_DATA.reduce((s, p) => s + p.clients, 0);
  const convRate = ((A_SUBSCRIPTIONS_DATA[1].clients / total) * 100).toFixed(1);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <h1 className="font-display font-black text-xl text-[#242421]">Abonnements</h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <AKPI label="Clients Free" value={A_SUBSCRIPTIONS_DATA[0].clients} sub="Plan gratuit" Icon={Users} color="teal" />
        <AKPI label="Clients Premium" value={A_SUBSCRIPTIONS_DATA[1].clients} sub="Plan payant" Icon={Star} color="lime" />
        <AKPI label="MRR" value={`${(mrr / 1000000).toFixed(1)}M F`} sub="Revenu mensuel" Icon={Wallet} color="lime" />
        <AKPI label="Taux conversion" value={`${convRate}%`} sub="Free → Premium" Icon={TrendingUp} color="yellow" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {A_SUBSCRIPTIONS_DATA.map((plan) => (
          <div key={plan.plan} className={`rounded-xl p-5 border-2 ${plan.plan === "Premium" ? "bg-[#242421] border-[#b6f022]/30" : "bg-white border-[#242421]/8"}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className={`font-display font-black text-xl ${plan.plan === "Premium" ? "text-[#b6f022]" : "text-[#242421]"}`}>{plan.plan}</p>
                <p className={`text-xs mt-0.5 ${plan.plan === "Premium" ? "text-white/50" : "text-[#5a5a57]"}`}>
                  {plan.price === 0 ? "Gratuit" : `${plan.price.toLocaleString()} FCFA/mois`}
                </p>
              </div>
              <span className={`font-black text-2xl ${plan.plan === "Premium" ? "text-white" : "text-[#242421]"}`}>{plan.clients.toLocaleString()}</span>
            </div>
            <ul className="space-y-1.5">
              {plan.perks.map((perk) => (
                <li key={perk} className={`flex items-center gap-2 text-xs ${plan.plan === "Premium" ? "text-white/70" : "text-[#5a5a57]"}`}>
                  <Check className={`w-3.5 h-3.5 shrink-0 ${plan.plan === "Premium" ? "text-[#b6f022]" : "text-[#386f21]"}`} />{perk}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div>
        <p className="font-bold text-[#242421] text-sm mb-3">Abonnés Premium récents</p>
        <ATable headers={["Nom", "Email", "Depuis", "Expire le", "Statut"]}>
          {premiumSubscribers.map((s) => (
            <ATR key={s.email}>
              <ATD><span className="font-semibold text-sm">{s.name}</span></ATD>
              <ATD mono>{s.email}</ATD>
              <ATD><span className="text-xs text-[#5a5a57]">{s.since}</span></ATD>
              <ATD><span className="text-xs text-[#5a5a57]">{s.expires}</span></ATD>
              <ATD><span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${s.status === "actif" ? "bg-[#b6f022]/20 text-[#386f21]" : "bg-red-50 text-red-600"}`}>{s.status === "actif" ? "Actif" : "Expiré"}</span></ATD>
            </ATR>
          ))}
        </ATable>
      </div>
    </div>
  );
}

// 14. ÉQUIPEMENTS
function AdminEquipmentPage() {
  const [tab, setTab] = useState("all");
  const [detail, setDetail] = useState<typeof A_EQUIPMENT[0] | null>(null);

  const filtered = tab === "all" ? A_EQUIPMENT : A_EQUIPMENT.filter((e) => e.status === tab);

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <h1 className="font-display font-black text-xl text-[#242421]">Équipements</h1>
      <div className="flex gap-2 flex-wrap">
        {[{ id: "all", label: "Tous" }, { id: "en_attente", label: "En attente" }, { id: "devis_recu", label: "Devis reçu" }, { id: "en_transit", label: "En transit" }, { id: "livre", label: "Livré" }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${tab === t.id ? "bg-[#242421] text-[#b6f022]" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <ATable headers={["ID", "Service", "Artisan", "Article", "Qté", "Partenaire", "Montant", "Statut", "Actions"]}>
        {filtered.map((e) => (
          <ATR key={e.id}>
            <ATD mono>{e.id}</ATD>
            <ATD><span className="text-xs font-semibold">{e.service}</span></ATD>
            <ATD><span className="text-xs">{e.artisan}</span></ATD>
            <ATD><span className="text-xs text-[#5a5a57]">{e.item}</span></ATD>
            <ATD><span className="font-bold text-xs">{e.qty} {e.unit}</span></ATD>
            <ATD><span className="text-xs text-[#5a5a57]">{e.partner}</span></ATD>
            <ATD><span className="font-semibold text-xs">{e.amount.toLocaleString()} F</span></ATD>
            <ATD><ABadge s={e.status} map={A_EQ_STATUS} /></ATD>
            <ATD>
              <div className="flex gap-1">
                {e.status === "devis_recu" && <button onClick={() => toast.success("Devis validé")} className="text-xs bg-[#b6f022]/20 text-[#386f21] font-bold px-2 py-1 rounded hover:bg-[#b6f022]/40 transition-colors">Valider</button>}
                <button onClick={() => setDetail(e)} className="text-xs text-[#386e69] hover:underline font-semibold">Voir</button>
              </div>
            </ATD>
          </ATR>
        ))}
      </ATable>

      {detail && (
        <SimpleModal title={`Équipement — ${detail.id}`} onClose={() => setDetail(null)}>
          <div className="px-6 pb-6 pt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[["Service", detail.service], ["Artisan", detail.artisan], ["Article", detail.item], ["Quantité", `${detail.qty} ${detail.unit}`], ["Partenaire", detail.partner], ["Montant", `${detail.amount.toLocaleString()} FCFA`], ["Date", detail.date], ["Statut", detail.status]].map(([l, v]) => (
                <div key={l as string} className="bg-[#f8f9f4] rounded-lg p-3">
                  <p className="text-xs text-[#5a5a57]">{l as string}</p>
                  <p className="font-semibold text-[#242421] mt-0.5 text-sm">{String(v)}</p>
                </div>
              ))}
            </div>
            <button onClick={() => setDetail(null)} className="w-full border border-[#242421]/15 text-[#242421] font-medium py-2.5 rounded-xl text-sm">Fermer</button>
          </div>
        </SimpleModal>
      )}
    </div>
  );
}

// 15. LIVRAISONS
function AdminDeliveriesPage() {
  const [tab, setTab] = useState("all");
  const filtered = tab === "all" ? A_DELIVERIES : A_DELIVERIES.filter((d) => d.status === tab);
  const steps = ["Commandé", "Préparé", "En transit", "Livré"];
  const stepIndex: Record<string, number> = { planifie: 1, en_transit: 2, livre: 3 };

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <h1 className="font-display font-black text-xl text-[#242421]">Livraisons</h1>
      <div className="flex gap-2 flex-wrap">
        {[{ id: "all", label: "Toutes" }, { id: "planifie", label: "Planifiées" }, { id: "en_transit", label: "En transit" }, { id: "livre", label: "Livrées" }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${tab === t.id ? "bg-[#242421] text-[#b6f022]" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map((d) => (
          <div key={d.id} className="bg-white rounded-xl p-4 shadow-sm border border-[#242421]/5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-[#5a5a57]">{d.id}</span>
                  <ABadge s={d.status} map={A_DEL_STATUS} />
                </div>
                <p className="font-semibold text-[#242421] text-sm">{d.items}</p>
                <p className="text-xs text-[#5a5a57] mt-0.5">{d.partner} → {d.artisan} · {d.address}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-bold text-[#242421]">{d.amount.toLocaleString()} F</p>
                <p className="text-xs text-[#5a5a57]">{d.scheduledDate}</p>
              </div>
            </div>
            {/* Timeline */}
            <div className="flex items-center gap-0">
              {steps.map((step, i) => {
                const current = stepIndex[d.status] ?? 0;
                const done = i <= current;
                return (
                  <React.Fragment key={step}>
                    <div className="flex flex-col items-center">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${done ? "bg-[#b6f022]" : "bg-[#e9eae5]"}`}>
                        {done ? <Check className="w-3 h-3 text-[#242421]" /> : <span className="w-2 h-2 rounded-full bg-[#5a5a57]/30" />}
                      </div>
                      <span className="text-[9px] text-[#5a5a57] mt-0.5 whitespace-nowrap">{step}</span>
                    </div>
                    {i < steps.length - 1 && <div className={`flex-1 h-0.5 mb-4 ${i < current ? "bg-[#b6f022]" : "bg-[#e9eae5]"}`} />}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 16. RÔLES & PERMISSIONS
function AdminRolesPage() {
  const { data: rolesRes, loading: rolesLoading, error: rolesError, refetch: refetchRoles } = useFetch(() => adminRolesApi.list(), []);
  const { data: permsRes, loading: permsLoading } = useFetch(() => adminRolesApi.listPermissions(), []);
  const roles: AdminRole[] = rolesRes?.data ?? [];
  const allPerms: string[] = permsRes?.data ?? [];

  // Comptage des membres par rôle — pas inclus dans GET /admin/roles, on
  // interroge donc /admin/roles/{role}/utilisateurs en parallèle une fois
  // les rôles connus.
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    if (roles.length === 0) return;
    let cancelled = false;
    Promise.all(roles.map((r) => adminRolesApi.listUsers(r.role).then((res) => [r.role, res.data.length] as const).catch(() => [r.role, 0] as const)))
      .then((entries) => { if (!cancelled) setCounts(Object.fromEntries(entries)); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roles.map((r) => r.role).join(",")]);

  const [savingKey, setSavingKey] = useState<string | null>(null);

  const togglePermission = async (role: AdminRole, perm: string) => {
    if (role.role === "super_admin") return; // protégé côté backend, non modifiable
    const key = `${role.role}:${perm}`;
    const next = role.permissions.includes(perm)
      ? role.permissions.filter((p) => p !== perm)
      : [...role.permissions, perm];
    setSavingKey(key);
    try {
      await adminRolesApi.updatePermissions(role.role, next);
      toast.success("Permissions mises à jour");
      refetchRoles();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de la mise à jour");
    } finally { setSavingKey(null); }
  };

  const loading = rolesLoading || permsLoading;

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-xl text-[#242421]">Rôles & Permissions</h1>
      </div>
      <p className="text-xs text-[#5a5a57] -mt-2">Les 3 rôles back-office sont fixes côté backend (pas de création de rôle) — seules leurs permissions sont modifiables. Le rôle <span className="font-semibold">super_admin</span> est protégé.</p>

      {loading && <LoadingState label="Chargement des rôles..." />}
      {rolesError && !loading && <ApiWarning error={rolesError} onRetry={refetchRoles} label="Impossible de charger les rôles" />}

      {!loading && !rolesError && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {roles.map((r) => (
              <div key={r.role} className="bg-white rounded-xl p-4 shadow-sm border border-[#242421]/5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-[#242421] text-sm">{r.role}</p>
                    <p className="text-xs text-[#5a5a57] mt-0.5">{counts[r.role] ?? "…"} membre{(counts[r.role] ?? 0) > 1 ? "s" : ""}</p>
                  </div>
                  {r.role === "super_admin" && <span className="text-[10px] font-bold uppercase text-[#5a5a57] bg-[#e9eae5] px-2 py-1 rounded-full">Protégé</span>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {r.permissions.length === 0
                    ? <span className="text-[10px] text-[#5a5a57] italic">Aucune permission</span>
                    : r.permissions.map((p) => <span key={p} className="text-[10px] bg-[#e9eae5] text-[#5a5a57] px-2 py-0.5 rounded font-medium">{p}</span>)}
                </div>
              </div>
            ))}
          </div>

          {/* Permission matrix */}
          <div className="bg-white rounded-xl shadow-sm border border-[#242421]/5 overflow-hidden">
            <div className="px-4 py-3 border-b border-[#e9eae5]">
              <p className="font-bold text-[#242421] text-sm">Matrice des permissions</p>
              <p className="text-xs text-[#5a5a57] mt-0.5">Cliquez une case pour activer/désactiver la permission — enregistrement instantané, pas de bouton "Enregistrer" séparé.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#f8f9f4]">
                    <th className="px-4 py-2.5 text-left font-bold text-[#5a5a57] whitespace-nowrap">Permission</th>
                    {roles.map((r) => <th key={r.role} className="px-3 py-2.5 text-center font-bold text-[#5a5a57] whitespace-nowrap text-[10px]">{r.role}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9eae5]/50">
                  {allPerms.map((perm) => (
                    <tr key={perm} className="hover:bg-[#f8f9f4]">
                      <td className="px-4 py-2 text-[#242421] font-medium">{perm}</td>
                      {roles.map((r) => {
                        const key = `${r.role}:${perm}`;
                        const has = r.permissions.includes(perm);
                        const isSuperAdmin = r.role === "super_admin";
                        return (
                          <td key={r.role} className="px-3 py-2 text-center">
                            <button
                              onClick={() => togglePermission(r, perm)}
                              disabled={isSuperAdmin || savingKey === key}
                              className={`w-5 h-5 inline-flex items-center justify-center rounded ${isSuperAdmin ? "cursor-not-allowed" : "hover:bg-[#e9eae5]"}`}
                              title={isSuperAdmin ? "Rôle protégé" : has ? "Retirer" : "Accorder"}>
                              {savingKey === key
                                ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5a5a57]" />
                                : has ? <Check className="w-3.5 h-3.5 text-[#386f21]" /> : <span className="text-[#e9eae5]">–</span>}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// 17. JOURNAL D'ACTIVITÉ
function AdminActivityPage() {
  const [search, setSearch] = useState("");
  const [filterEntite, setFilterEntite] = useState("all");
  const [page, setPage] = useState(1);

  const { data: journalRes, loading, error, refetch } = useFetch(
    () => adminJournalApi.list({ entite: filterEntite !== "all" ? filterEntite : undefined, page }),
    [filterEntite, page]
  );
  const entries: JournalEntry[] = journalRes?.data ?? [];
  const entites = Array.from(new Set(entries.map((e) => e.entite).filter(Boolean))) as string[];

  const entiteBadge = (entite: string | null) => {
    if (!entite) return "bg-[#e9eae5] text-[#5a5a57]";
    const map: Record<string, string> = {
      artisan: "bg-[#b6f022]/20 text-[#386f21]",
      paiement: "bg-yellow-100 text-yellow-800",
      partenaire: "bg-blue-50 text-blue-700",
      parametre: "bg-[#e9eae5] text-[#5a5a57]",
      role: "bg-[#386e69]/12 text-[#386e69]",
      utilisateur: "bg-red-50 text-red-600",
    };
    return map[entite] ?? "bg-[#242421]/10 text-[#5a5a57]";
  };

  const filtered = entries.filter((e) =>
    search === "" || e.action.toLowerCase().includes(search.toLowerCase()) ||
    `${e.utilisateur?.prenom ?? ""} ${e.utilisateur?.nom ?? ""}`.toLowerCase().includes(search.toLowerCase())
  );

  const exportCSV = () => {
    const rows = [["Admin", "Action", "Entité", "Date"], ...filtered.map((e) => [
      e.utilisateur ? `${e.utilisateur.prenom ?? ""} ${e.utilisateur.nom ?? ""}`.trim() : "Système",
      e.action, e.entite ?? "", new Date(e.created_at).toLocaleString("fr-FR"),
    ])];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "journal-activite.csv"; a.click();
    toast.success("Export CSV téléchargé");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-xl text-[#242421]">Journal d'activité</h1>
        <button onClick={exportCSV} disabled={filtered.length === 0} className="text-xs bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-3 py-2 rounded-lg flex items-center gap-1.5 disabled:opacity-50"><Download className="w-3.5 h-3.5" />Export CSV</button>
      </div>
      <div className="flex gap-3 flex-wrap items-center">
        <div className="flex items-center gap-2 bg-white border border-[#242421]/10 rounded-lg px-3 py-1.5 flex-1 min-w-48">
          <Search className="w-3.5 h-3.5 text-[#5a5a57]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher une action, un admin..." className="bg-transparent text-xs text-[#242421] outline-none flex-1" />
        </div>
        <select value={filterEntite} onChange={(e) => { setFilterEntite(e.target.value); setPage(1); }} className="text-xs border border-[#242421]/12 rounded-lg px-2.5 py-1.5 bg-white text-[#242421] outline-none">
          <option value="all">Toutes les entités</option>
          {entites.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {loading && <LoadingState label="Chargement du journal..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger le journal" />}

      {!loading && !error && filtered.length === 0 && <EmptyState label="Aucune activité trouvée" />}

      {!loading && !error && filtered.length > 0 && (
        <>
          <ATable headers={["Admin", "Action", "Entité", "Date"]}>
            {filtered.map((e) => (
              <ATR key={e.id_journal}>
                <ATD><span className="font-semibold text-sm">{e.utilisateur ? `${e.utilisateur.prenom ?? ""} ${e.utilisateur.nom ?? ""}`.trim() : "Système"}</span></ATD>
                <ATD><span className="text-xs">{e.action}</span></ATD>
                <ATD>{e.entite && <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${entiteBadge(e.entite)}`}>{e.entite}</span>}</ATD>
                <ATD><span className="text-xs text-[#5a5a57]">{new Date(e.created_at).toLocaleString("fr-FR")}</span></ATD>
              </ATR>
            ))}
          </ATable>
          <div className="flex items-center justify-between">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="text-xs font-semibold text-[#5a5a57] disabled:opacity-40 flex items-center gap-1"><ChevronLeft className="w-3.5 h-3.5" />Précédent</button>
            <span className="text-xs text-[#5a5a57]">Page {page}</span>
            <button onClick={() => setPage((p) => p + 1)} disabled={entries.length === 0} className="text-xs font-semibold text-[#5a5a57] disabled:opacity-40 flex items-center gap-1">Suivant<ChevronRight className="w-3.5 h-3.5" /></button>
          </div>
        </>
      )}
    </div>
  );
}

// 18. DESIGN SYSTEM
function AdminDesignSystemPage() {
  const palette = [
    { name: "Background", hex: "#e9eae5" },
    { name: "Dark", hex: "#242421" },
    { name: "Lime", hex: "#b6f022" },
    { name: "Lime Dark", hex: "#6db916" },
    { name: "Green", hex: "#386f21" },
    { name: "Teal", hex: "#386e69" },
    { name: "Pale", hex: "#cce18c" },
    { name: "Yellow", hex: "#e2e221" },
    { name: "Muted", hex: "#5a5a57" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="font-display font-black text-xl text-[#242421]">Design System — BeninArtisan</h1>

      {/* Colors */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Couleurs</p>
        <div className="flex flex-wrap gap-3">
          {palette.map((c) => (
            <div key={c.hex} className="flex flex-col items-center gap-1.5">
              <div className="w-14 h-14 rounded-xl border border-[#242421]/10 shadow-sm" style={{ backgroundColor: c.hex }} />
              <p className="text-[10px] font-bold text-[#242421]">{c.name}</p>
              <p className="text-[9px] font-mono text-[#5a5a57]">{c.hex}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Typography */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Typographie</p>
        <div className="space-y-3">
          <p className="font-display font-black text-4xl text-[#242421]">Display Black 36px</p>
          <p className="font-display font-bold text-2xl text-[#242421]">Display Bold 24px</p>
          <p className="font-semibold text-lg text-[#242421]">Semibold 18px — Titres</p>
          <p className="text-base text-[#242421]">Regular 16px — Corps de texte principal</p>
          <p className="text-sm text-[#5a5a57]">Small 14px — Descriptions secondaires</p>
          <p className="text-xs text-[#5a5a57]">XSmall 12px — Labels, badges, métadonnées</p>
          <p className="text-[10px] font-mono text-[#5a5a57]">Mono 10px — IDs, codes, timestamps</p>
        </div>
      </div>

      {/* Buttons */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Boutons</p>
        <div className="flex flex-wrap gap-3">
          <button className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-4 py-2 rounded-lg text-sm transition-all">Primaire</button>
          <button className="bg-[#242421] hover:bg-[#1a1a18] text-white font-bold px-4 py-2 rounded-lg text-sm transition-all">Secondaire</button>
          <button className="bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2 rounded-lg text-sm transition-all">Danger</button>
          <button className="border border-[#242421]/15 text-[#242421] hover:bg-[#e9eae5] font-medium px-4 py-2 rounded-lg text-sm transition-all">Ghost</button>
          <button className="bg-[#b6f022]/20 text-[#386f21] hover:bg-[#b6f022]/40 font-bold px-4 py-2 rounded-lg text-sm transition-all">Subtle Lime</button>
          <button disabled className="bg-[#b6f022] text-[#242421] font-bold px-4 py-2 rounded-lg text-sm opacity-40 cursor-not-allowed">Désactivé</button>
        </div>
      </div>

      {/* Badges */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Badges</p>
        <div className="flex flex-wrap gap-2">
          {[["Vérifié", "bg-[#b6f022]/20 text-[#386f21]"], ["En attente", "bg-yellow-100 text-yellow-800"], ["Suspendu", "bg-red-50 text-red-600"], ["En cours", "bg-[#386e69]/12 text-[#386e69]"], ["Inactif", "bg-[#242421]/10 text-[#5a5a57]"], ["Livré", "bg-[#b6f022]/20 text-[#386f21]"], ["Planifié", "bg-yellow-100 text-yellow-800"], ["Signalé", "bg-red-50 text-red-600"]].map(([label, cls]) => (
            <span key={label as string} className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${cls}`}>{label as string}</span>
          ))}
        </div>
      </div>

      {/* Inputs */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Inputs</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1"><label className="text-xs font-bold text-[#5a5a57] uppercase tracking-wider">Normal</label><input className={inputNormal} placeholder="Texte ici..." /></div>
          <div className="space-y-1"><label className="text-xs font-bold text-[#5a5a57] uppercase tracking-wider">Erreur</label><input className={inputError} placeholder="Champ invalide" /></div>
          <div className="space-y-1"><label className="text-xs font-bold text-[#5a5a57] uppercase tracking-wider">Désactivé</label><input className={inputNormal} placeholder="Non modifiable" disabled /></div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Cartes KPI</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <AKPI label="Utilisateurs" value={4820} sub="+124 ce mois" Icon={Users} color="lime" />
          <AKPI label="Artisans" value={312} sub="28 en attente" Icon={Award} color="teal" />
          <AKPI label="Litiges" value={12} sub="À traiter" Icon={AlertTriangle} color="red" />
          <AKPI label="Revenus" value="1.2M" sub="FCFA ce mois" Icon={Wallet} color="yellow" />
        </div>
      </div>

      {/* Empty states */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">États vides</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { Icon: Inbox, title: "Aucun message", sub: "Pas de tickets en attente" },
            { Icon: Package, title: "Aucune demande", sub: "Toutes les demandes ont été traitées" },
            { Icon: Users, title: "Aucun utilisateur", sub: "Aucun résultat pour cette recherche" },
          ].map(({ Icon, title, sub }) => (
            <div key={title} className="flex flex-col items-center py-8 text-center bg-[#f8f9f4] rounded-xl">
              <div className="w-12 h-12 bg-[#e9eae5] rounded-xl flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-[#5a5a57]" />
              </div>
              <p className="font-bold text-[#242421] text-sm">{title}</p>
              <p className="text-xs text-[#5a5a57] mt-1">{sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Loading skeletons */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Chargements (Skeletons)</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          {[1,2,3].map((i) => (
            <div key={i} className="bg-[#f8f9f4] rounded-xl p-4 animate-pulse">
              <div className="w-9 h-9 bg-[#e9eae5] rounded-lg mb-3" />
              <div className="h-6 bg-[#e9eae5] rounded w-2/3 mb-2" />
              <div className="h-3 bg-[#e9eae5] rounded w-1/2" />
            </div>
          ))}
        </div>
        <div className="space-y-2">
          {[1,2,3].map((i) => (
            <div key={i} className="flex gap-4 p-3 bg-[#f8f9f4] rounded-lg animate-pulse">
              <div className="h-4 bg-[#e9eae5] rounded w-24" />
              <div className="h-4 bg-[#e9eae5] rounded flex-1" />
              <div className="h-4 bg-[#e9eae5] rounded w-16" />
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-4">
          <button disabled className="flex items-center gap-2 bg-[#b6f022]/40 text-[#242421]/40 font-bold px-4 py-2 rounded-lg text-sm cursor-not-allowed">
            <Loader2 className="w-4 h-4 animate-spin" />Chargement...
          </button>
        </div>
      </div>
    </div>
  );
}

// 19. MESSAGES SYSTÈME
function AdminSystemMessagesPage() {
  const successMsgs = [
    { icon: CheckCircle, title: "Compte créé", desc: "Votre compte a été créé avec succès." },
    { icon: CheckCircle, title: "Demande envoyée", desc: "Votre demande a bien été transmise aux artisans." },
    { icon: CheckCircle, title: "Paiement réussi", desc: "Le paiement de 18 000 FCFA a été confirmé." },
    { icon: CheckCircle, title: "Profil mis à jour", desc: "Vos informations ont été enregistrées." },
    { icon: CheckCircle, title: "Avis publié", desc: "Votre avis a été soumis et est en cours de vérification." },
    { icon: CheckCircle, title: "Artisan validé", desc: "Le profil de l'artisan a été approuvé." },
  ];

  const errorMsgs = [
    { icon: XCircle, title: "Champ obligatoire", desc: "Veuillez remplir tous les champs requis." },
    { icon: XCircle, title: "Paiement échoué", desc: "Votre paiement n'a pas pu être traité. Réessayez." },
    { icon: XCircle, title: "Session expirée", desc: "Votre session a expiré. Reconnectez-vous." },
    { icon: AlertCircle, title: "Erreur réseau", desc: "Impossible de joindre le serveur. Vérifiez votre connexion." },
  ];

  const emptyStates = [
    { Icon: Inbox, title: "Aucun message", sub: "Pas de tickets en attente", cta: "Rafraîchir" },
    { Icon: Package, title: "Aucune demande", sub: "Toutes les demandes ont été traitées", cta: "Voir historique" },
    { Icon: Users, title: "Aucun artisan", sub: "Aucun artisan ne correspond à vos critères", cta: "Réinitialiser" },
    { Icon: Wallet, title: "Aucun paiement", sub: "Aucune transaction pour cette période", cta: "Changer la période" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="font-display font-black text-xl text-[#242421]">Messages système</h1>

      {/* Succès */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Succès</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {successMsgs.map((m) => (
            <div key={m.title} className="flex items-start gap-3 p-3 bg-[#b6f022]/10 border border-[#b6f022]/25 rounded-xl">
              <m.icon className="w-4 h-4 text-[#386f21] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[#386f21] text-xs">{m.title}</p>
                <p className="text-xs text-[#5a5a57] mt-0.5">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Erreurs */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Erreurs</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {errorMsgs.map((m) => (
            <div key={m.title} className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-xl">
              <m.icon className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-red-600 text-xs">{m.title}</p>
                <p className="text-xs text-[#5a5a57] mt-0.5">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Confirmations */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Confirmations</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { title: "Supprimer cet élément ?", sub: "Cette action est irréversible.", cta: "Supprimer", variant: "danger" as const },
            { title: "Valider l'artisan ?", sub: "Le profil sera visible publiquement.", cta: "Valider", variant: "success" as const },
            { title: "Suspendre le compte ?", sub: "L'utilisateur perdra l'accès.", cta: "Suspendre", variant: "warning" as const },
          ].map((c) => (
            <div key={c.title} className="border border-[#242421]/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className={`w-4 h-4 ${c.variant === "danger" ? "text-red-500" : c.variant === "success" ? "text-[#386f21]" : "text-yellow-600"}`} />
                <p className="font-bold text-[#242421] text-sm">{c.title}</p>
              </div>
              <p className="text-xs text-[#5a5a57] mb-3">{c.sub}</p>
              <div className="flex gap-2">
                <button className="flex-1 border border-[#242421]/12 text-[#5a5a57] text-xs font-medium py-2 rounded-lg">Annuler</button>
                <button className={`flex-1 text-xs font-bold py-2 rounded-lg ${c.variant === "danger" ? "bg-red-500 text-white" : c.variant === "success" ? "bg-[#b6f022] text-[#242421]" : "bg-yellow-500 text-white"}`}>{c.cta}</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* États vides */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">États vides</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {emptyStates.map(({ Icon, title, sub, cta }) => (
            <div key={title} className="flex flex-col items-center py-8 text-center bg-[#f8f9f4] rounded-xl">
              <div className="w-12 h-12 bg-[#e9eae5] rounded-xl flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-[#5a5a57]" />
              </div>
              <p className="font-bold text-[#242421] text-sm">{title}</p>
              <p className="text-xs text-[#5a5a57] mt-1 mb-3">{sub}</p>
              <button className="text-xs font-bold text-[#386e69] border border-[#386e69]/25 px-3 py-1.5 rounded-lg hover:bg-[#386e69]/8 transition-colors">{cta}</button>
            </div>
          ))}
        </div>
      </div>

      {/* Chargements */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-[#242421]/5">
        <p className="font-bold text-[#242421] mb-4 text-sm uppercase tracking-wider">Chargements</p>
        <div className="flex flex-wrap gap-3 mb-4">
          <button disabled className="flex items-center gap-2 bg-[#b6f022]/60 text-[#242421] font-bold px-4 py-2 rounded-lg text-sm cursor-not-allowed">
            <Loader2 className="w-4 h-4 animate-spin" />Envoi en cours...
          </button>
          <button disabled className="flex items-center gap-2 border border-[#242421]/15 text-[#5a5a57] font-medium px-4 py-2 rounded-lg text-sm cursor-not-allowed">
            <Loader2 className="w-4 h-4 animate-spin" />Chargement...
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1,2,3].map((i) => (
            <div key={i} className="bg-[#f8f9f4] rounded-xl p-4 animate-pulse">
              <div className="w-9 h-9 bg-[#e9eae5] rounded-lg mb-3" />
              <div className="h-6 bg-[#e9eae5] rounded w-2/3 mb-2" />
              <div className="h-3 bg-[#e9eae5] rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN EVALUATIONS PAGE ──────────────────────────────────────────────────

function AdminEvaluationsPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <h1 className="font-display font-black text-xl text-[#242421]">Évaluations artisans</h1>
      <div className="bg-white rounded-xl p-10 shadow-sm border border-[#242421]/5 text-center">
        <ClipboardList className="w-8 h-8 text-[#5a5a57] mx-auto mb-3" />
        <p className="font-semibold text-[#242421] mb-1">Fonctionnalité bientôt disponible</p>
        <p className="text-sm text-[#5a5a57] max-w-md mx-auto">Les évaluations internes d'artisans ne sont pas encore prises en charge par l'API.</p>
      </div>
    </div>
  );
}

// ─── ADMIN SPACE ROUTER ──────────────────────────────────────────────────────

export function AdminSpace({ setPage: goHome }: { setPage: (p: Page) => void }) {
  const store = useContext(AppContext);
  const [adminPage, setAdminPage] = useState<AdminPage>("dashboard");
  return (
    <AdminLayout page={adminPage} setPage={setAdminPage} goHome={() => { store?.logout(); goHome("home"); toast.success("Déconnexion réussie"); }}>
      <div className="pb-20 lg:pb-0">
        {adminPage === "dashboard" && <AdminDashPage setPage={setAdminPage} />}
        {adminPage === "users" && <AdminUsersPage />}
        {adminPage === "artisans-admin" && <AdminArtisansPage />}
        {adminPage === "requests-admin" && <AdminRequestsPage />}
        {adminPage === "payments-admin" && <AdminPaymentsPage />}
        {adminPage === "categories" && <AdminCategoriesPage />}
        {adminPage === "services-admin" && <AdminServicesPage />}
        {adminPage === "reviews-admin" && <AdminReviewsPage />}
        {adminPage === "support-admin" && <AdminSupportPage />}
        {adminPage === "blog" && <AdminBlogPage />}
        {adminPage === "settings-admin" && <AdminSettingsPage />}
        {adminPage === "profil-admin" && <AdminProfilePage />}
        {adminPage === "partners-admin" && <AdminPartnersPage />}
        {adminPage === "pricing" && <AdminPricingPage />}
        {adminPage === "subscriptions-admin" && <AdminSubscriptionsPage />}
        {adminPage === "equipment-admin" && <AdminEquipmentPage />}
        {adminPage === "deliveries-admin" && <AdminDeliveriesPage />}
        {adminPage === "roles-admin" && <AdminRolesPage />}
        {adminPage === "activity-log" && <AdminActivityPage />}
        {adminPage === "design-system" && <AdminDesignSystemPage />}
        {adminPage === "system-messages" && <AdminSystemMessagesPage />}
        {adminPage === "evaluations-admin" && <AdminEvaluationsPage />}
      </div>
    </AdminLayout>
  );
}
