import React, { useState, useContext } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import {
  AlertCircle, Archive, ArrowRight, BadgeCheck, Banknote, Bell, Boxes, Building2,
  Camera, Check, CheckCircle, ChevronRight, Clock, Clock3, Eye, Factory,
  FileCheck, FileText, Home, LayoutDashboard, LifeBuoy, LogOut, Mail, MapPin,
  MapPinned, Menu, MessageSquare, Package, PackageCheck, Phone, Receipt,
  Settings, TrendingUp, Upload, User, X, XCircle,
} from "lucide-react";
import { Page } from "./shared";
import { AppContext } from "./useAppStore";

// ═══════════════════════════════════════════════════════════════════════════════
// PARTNER SPACE — SOCIÉTÉ PARTENAIRE
// ═══════════════════════════════════════════════════════════════════════════════

type PartnerPage = "dashboard" | "equipment-requests" | "partner-quotes" | "deliveries" | "partner-profile" | "partner-docs" | "partner-messages";

const PARTNER_USER = {
  name: "SOTRABAT SARL", contact: "Aristide Toviho", email: "contact@sotrabat.bj",
  phone: "+229 21 30 45 67", zone: "Cotonou · Porto-Novo · Abomey-Calavi",
  types: ["Matériaux de construction", "Outillage professionnel", "Équipements sanitaires"],
  since: "2023", status: "valide",
};

const PARTNER_EQ_REQUESTS = [
  { id: "EQ-001", artisan: "Koffi Mensah", metier: "Plomberie", equipment: "Kit robinetterie professionnelle", qty: 3, zone: "Cadjehoun, Cotonou", deadline: "7 juil. 2025", status: "nouveau", mission: "DEM-0142" },
  { id: "EQ-002", artisan: "Sylvain Dossou", metier: "Peinture", equipment: "Peinture façade 20L (x5)", qty: 5, zone: "Porto-Novo", deadline: "10 juil. 2025", status: "devis_envoye", mission: "DEM-0138" },
  { id: "EQ-003", artisan: "Francis Adande", metier: "Électricité", equipment: "Câble 2.5mm² 100m + disjoncteurs", qty: 2, zone: "Akpakpa, Cotonou", deadline: "8 juil. 2025", status: "valide", mission: "DEM-0135" },
  { id: "EQ-004", artisan: "Marc Kouton", metier: "Carrelage", equipment: "Colle carrelage 25kg (x10)", qty: 10, zone: "Abomey-Calavi", deadline: "12 juil. 2025", status: "livre", mission: "DEM-0130" },
  { id: "EQ-005", artisan: "Amidou Traoré", metier: "Électricité", equipment: "Tableau électrique + accessoires", qty: 1, zone: "Fidjrossè, Cotonou", deadline: "15 juil. 2025", status: "refuse", mission: "DEM-0128" },
];

const PARTNER_QUOTES_DATA = [
  { id: "PQ-001", reqId: "EQ-001", artisan: "Koffi Mensah", equipment: "Kit robinetterie professionnelle", amount: 45000, delay: "2 jours", conditions: "Livraison sur site incluse", validUntil: "12 juil.", status: "en_attente" },
  { id: "PQ-002", reqId: "EQ-002", artisan: "Sylvain Dossou", equipment: "Peinture façade 20L (x5)", amount: 87500, delay: "3 jours", conditions: "Franco de port > 50 000 F", validUntil: "13 juil.", status: "valide" },
  { id: "PQ-003", reqId: "EQ-003", artisan: "Francis Adande", equipment: "Câble + disjoncteurs", amount: 28000, delay: "1 jour", conditions: "Livraison sous 24h", validUntil: "10 juil.", status: "refuse" },
  { id: "PQ-004", reqId: "EQ-004", artisan: "Marc Kouton", equipment: "Colle carrelage (x10)", amount: 62000, delay: "2 jours", conditions: "Paiement à la livraison", validUntil: "11 juil.", status: "paye" },
];

const PARTNER_DELIVERIES = [
  { id: "LIV-001", quoteId: "PQ-002", artisan: "Sylvain Dossou", equipment: "Peinture façade 20L (x5)", amount: 87500, zone: "Porto-Novo", status: "en_livraison", steps: ["Devis validé", "Préparation commande", "En livraison", "Livré sur site", "Confirmé admin"] as const, currentStep: 2 },
  { id: "LIV-002", quoteId: "PQ-004", artisan: "Marc Kouton", equipment: "Colle carrelage (x10)", amount: 62000, zone: "Abomey-Calavi", status: "confirme", steps: ["Devis validé", "Préparation commande", "En livraison", "Livré sur site", "Confirmé admin"] as const, currentStep: 4 },
];

const PARTNER_CHART = [
  { mois: "Jan", ca: 120 }, { mois: "Fév", ca: 185 }, { mois: "Mar", ca: 145 },
  { mois: "Avr", ca: 210 }, { mois: "Mai", ca: 178 }, { mois: "Juin", ca: 255 }, { mois: "Juil", ca: 95 },
];

// ─── Partner status badges ──
function PEqBadge({ status }: { status: string }) {
  const cfg: Record<string, [string, string]> = {
    nouveau: ["Nouveau", "bg-[#b6f022]/20 text-[#386f21]"],
    devis_envoye: ["Devis envoyé", "bg-yellow-100 text-yellow-800"],
    valide: ["Validé", "bg-[#386e69]/15 text-[#386e69]"],
    livre: ["Livré", "bg-[#242421]/8 text-[#5a5a57]"],
    refuse: ["Refusé", "bg-red-50 text-red-600"],
  };
  const [lbl, cls] = cfg[status] || [status, "bg-gray-100 text-gray-500"];
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${cls}`}>{lbl}</span>;
}

// ─── Partner Layout ──
const PARTNER_NAV: { id: PartnerPage | "_support" | "_logout"; label: string; Icon: React.ElementType; badge?: number }[] = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "equipment-requests", label: "Demandes équipements", Icon: Boxes, badge: 1 },
  { id: "partner-quotes", label: "Devis envoyés", Icon: Receipt },
  { id: "deliveries", label: "Livraisons", Icon: PackageCheck },
  { id: "partner-messages", label: "Messages", Icon: MessageSquare },
  { id: "partner-docs", label: "Documents", Icon: FileCheck },
  { id: "partner-profile", label: "Profil société", Icon: Building2 },
];

function PartnerLayout({ partnerPage, setPartnerPage, setPage, children }: {
  partnerPage: PartnerPage; setPartnerPage: (p: PartnerPage) => void;
  setPage: (p: Page) => void; children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const store = useContext(AppContext);

  const handleNav = (id: string) => {
    // Avant ce correctif, la déconnexion ne vidait jamais la session
    // (token/utilisateur en mémoire) : elle se contentait de ramener à
    // l'accueil, qui affichait alors toujours "Mon tableau de bord" comme si
    // l'utilisateur était encore connecté — exactement le bug remonté.
    if (id === "_logout") { store?.logout(); setPage("home"); toast.info("Déconnexion réussie"); return; }
    if (id === "_support") { toast.info("Support ouvert"); return; }
    setPartnerPage(id as PartnerPage);
    setMobileOpen(false);
  };

  const SidebarContent = () => (
    <>
      <div className="px-5 py-5 border-b border-white/8">
        <button onClick={() => setPage("home")} className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[#b6f022] rounded-lg flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4 text-[#242421]" />
          </div>
          <span className="font-display font-black text-base text-white">Benin<span className="text-[#b6f022]">Artisan</span></span>
        </button>
      </div>
      <div className="px-4 py-4 border-b border-white/8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#b6f022]/20 flex items-center justify-center shrink-0">
            <Factory className="w-5 h-5 text-[#b6f022]" />
          </div>
          <div className="min-w-0">
            <p className="text-white font-bold text-sm truncate">{PARTNER_USER.name}</p>
            <p className="text-[#b6f022]/70 text-xs truncate">Société partenaire</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {PARTNER_NAV.map(({ id, label, Icon, badge }) => {
          const isActive = partnerPage === id;
          return (
            <button key={id} onClick={() => handleNav(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${isActive ? "bg-[#b6f022] text-[#242421]" : "text-white/55 hover:text-white hover:bg-white/6"}`}>
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
              {badge && <span className="ml-auto w-5 h-5 bg-[#b6f022] text-[#242421] text-xs font-black rounded-full flex items-center justify-center"
                style={isActive ? { backgroundColor: "#242421", color: "#b6f022" } : {}}>{badge}</span>}
            </button>
          );
        })}
        <div className="pt-3 mt-3 border-t border-white/8 space-y-0.5">
          <button onClick={() => handleNav("_support")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/50 hover:text-white hover:bg-white/6 transition-all text-sm font-medium">
            <LifeBuoy className="w-4 h-4 shrink-0" /><span>Support</span>
          </button>
          <button onClick={() => handleNav("_logout")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-400 hover:bg-red-400/8 transition-all text-sm font-medium">
            <LogOut className="w-4 h-4 shrink-0" /><span>Déconnexion</span>
          </button>
        </div>
      </nav>
    </>
  );

  return (
    <div className="min-h-screen bg-[#e9eae5] flex">
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-60 bg-[#386e69] z-40">
        <SidebarContent />
      </aside>
      <div className="flex-1 flex flex-col lg:ml-60">
        <header className="sticky top-0 z-30 bg-white border-b border-[#242421]/8 shadow-sm">
          <div className="flex items-center justify-between px-4 sm:px-6 h-14">
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-[#e9eae5] text-[#242421] transition-colors">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-7 h-7 bg-[#b6f022] rounded-lg flex items-center justify-center">
                <Building2 className="w-3.5 h-3.5 text-[#242421]" />
              </div>
              <span className="font-display font-black text-sm text-[#242421]">Benin<span className="text-[#386f21]">Artisan</span></span>
            </div>
            <div className="hidden lg:flex items-center gap-2">
              <span className="text-[#5a5a57] text-sm">Espace Partenaire</span>
              <ChevronRight className="w-4 h-4 text-[#242421]/25" />
              <span className="font-semibold text-[#242421] text-sm">
                {PARTNER_NAV.find((n) => n.id === partnerPage)?.label || "Dashboard"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button className="relative p-2 rounded-xl hover:bg-[#e9eae5] transition-colors">
                <Bell className="w-5 h-5 text-[#5a5a57]" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#b6f022] rounded-full border border-white" />
              </button>
              <div className="w-8 h-8 rounded-xl bg-[#386e69]/20 flex items-center justify-center">
                <Factory className="w-4 h-4 text-[#386e69]" />
              </div>
            </div>
          </div>
        </header>

        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-[#242421]/60" onClick={() => setMobileOpen(false)} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} className="absolute left-0 top-0 bottom-0 w-64 bg-[#386e69] shadow-2xl flex flex-col">
              <div className="px-5 py-5 border-b border-white/8 flex items-center justify-between">
                <span className="font-display font-black text-white">Menu</span>
                <button onClick={() => setMobileOpen(false)} className="text-white/60"><X className="w-5 h-5" /></button>
              </div>
              <SidebarContent />
            </motion.div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-6">{children}</main>

        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#242421]/10 z-30">
          <div className="flex">
            {[
              { id: "dashboard" as PartnerPage, Icon: LayoutDashboard, label: "Home" },
              { id: "equipment-requests" as PartnerPage, Icon: Boxes, label: "Demandes" },
              { id: "partner-quotes" as PartnerPage, Icon: Receipt, label: "Devis" },
              { id: "deliveries" as PartnerPage, Icon: PackageCheck, label: "Livraisons" },
              { id: "partner-profile" as PartnerPage, Icon: Building2, label: "Profil" },
            ].map(({ id, Icon, label }) => (
              <button key={id} onClick={() => setPartnerPage(id)}
                className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 transition-colors ${partnerPage === id ? "text-[#386e69]" : "text-[#242421]/35 hover:text-[#242421]"}`}>
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-semibold leading-tight">{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

// ─── Partner Dashboard ──
function PartnerDashboard({ setPartnerPage }: { setPartnerPage: (p: PartnerPage) => void }) {
  const kpis = [
    { Icon: Boxes, label: "Demandes reçues", val: "24", sub: "+5 ce mois", col: "#b6f022" },
    { Icon: Receipt, label: "Devis en attente", val: "3", sub: "À traiter", col: "#e2e221" },
    { Icon: CheckCircle, label: "Devis validés", val: "18", sub: "Taux 75%", col: "#6db916" },
    { Icon: PackageCheck, label: "Livraisons en cours", val: "2", sub: "Suivi actif", col: "#386e69" },
    { Icon: Banknote, label: "CA juillet", val: "95 000 F", sub: "+12% vs juin", col: "#386f21" },
    { Icon: TrendingUp, label: "Taux validation", val: "75%", sub: "Sur 24 devis", col: "#386e69" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-black text-2xl text-[#242421]">Bonjour, {PARTNER_USER.name}</h1>
          <p className="text-sm text-[#5a5a57] mt-0.5">Voici l{"'"}activité de votre espace partenaire</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#b6f022]/20 text-[#386f21]">
            <BadgeCheck className="w-3.5 h-3.5" /> Partenaire validé
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {kpis.map(({ Icon, label, val, sub, col }) => (
          <div key={label} className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: col + "20" }}>
                <Icon className="w-4 h-4" style={{ color: col }} />
              </div>
              <p className="text-xs text-[#5a5a57] font-medium leading-tight">{label}</p>
            </div>
            <p className="font-display font-black text-2xl text-[#242421]">{val}</p>
            <p className="text-xs text-[#5a5a57] mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <p className="font-display font-bold text-[#242421] text-sm mb-4">Chiffre d{"'"}affaires mensuel (×1000 FCFA)</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={PARTNER_CHART} barSize={28}>
            <XAxis dataKey="mois" tick={{ fontSize: 11, fill: "#5a5a57" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#5a5a57" }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v: number) => [`${(v * 1000).toLocaleString()} F`, "CA"]} />
            <Bar dataKey="ca" fill="#b6f022" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent requests */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#e9eae5]">
          <p className="font-bold text-[#242421] text-sm">Dernières demandes</p>
          <button onClick={() => setPartnerPage("equipment-requests")} className="text-xs text-[#386f21] font-bold hover:underline">Voir tout</button>
        </div>
        <div className="divide-y divide-[#e9eae5]">
          {PARTNER_EQ_REQUESTS.slice(0, 3).map((r) => (
            <div key={r.id} className="flex items-center gap-3 px-5 py-3">
              <div className="w-9 h-9 rounded-xl bg-[#e9eae5] flex items-center justify-center shrink-0">
                <Boxes className="w-4 h-4 text-[#5a5a57]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#242421] text-sm truncate">{r.equipment}</p>
                <p className="text-xs text-[#5a5a57]">{r.artisan} · {r.zone}</p>
              </div>
              <PEqBadge status={r.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Partner Equipment Requests ──
function PartnerEquipmentRequests() {
  const [filter, setFilter] = useState("all");
  const [detail, setDetail] = useState<typeof PARTNER_EQ_REQUESTS[0] | null>(null);

  const filtered = PARTNER_EQ_REQUESTS.filter((r) => filter === "all" || r.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-black text-2xl text-[#242421]">Demandes d{"'"}équipements</h1>
          <p className="text-sm text-[#5a5a57] mt-0.5">{PARTNER_EQ_REQUESTS.filter((r) => r.status === "nouveau").length} nouvelle(s) demande(s) à traiter</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: "all", label: "Toutes" }, { id: "nouveau", label: "Nouvelles" },
          { id: "devis_envoye", label: "Devis envoyé" }, { id: "valide", label: "Validées" },
          { id: "livre", label: "Livrées" }, { id: "refuse", label: "Refusées" },
        ].map((s) => (
          <button key={s.id} onClick={() => setFilter(s.id)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filter === s.id ? "bg-[#386e69] text-white" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#386e69]/10 flex items-center justify-center shrink-0">
                <Boxes className="w-5 h-5 text-[#386e69]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <p className="font-bold text-[#242421] text-sm">{r.equipment}</p>
                    <p className="text-xs text-[#5a5a57] mt-0.5">Artisan : {r.artisan} · {r.metier}</p>
                  </div>
                  <PEqBadge status={r.status} />
                </div>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { Icon: Package, label: "Quantité", val: `×${r.qty}` },
                    { Icon: MapPin, label: "Zone", val: r.zone },
                    { Icon: Clock, label: "Délai", val: r.deadline },
                    { Icon: FileText, label: "Mission", val: r.mission },
                  ].map(({ Icon, label, val }) => (
                    <div key={label} className="bg-[#f8f9f4] rounded-xl p-2">
                      <div className="flex items-center gap-1 mb-0.5">
                        <Icon className="w-3 h-3 text-[#5a5a57]" />
                        <span className="text-[10px] text-[#5a5a57] font-semibold uppercase tracking-wide">{label}</span>
                      </div>
                      <p className="text-xs font-bold text-[#242421] truncate">{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {(r.status === "nouveau" || r.status === "devis_envoye") && (
              <div className="mt-4 flex gap-2 flex-wrap border-t border-[#e9eae5] pt-3">
                <button onClick={() => setDetail(r)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#e9eae5] hover:bg-[#dfe0da] text-[#242421] text-sm font-semibold transition-all">
                  <Eye className="w-4 h-4" /> Détail
                </button>
                {r.status === "nouveau" && (
                  <>
                    <button onClick={() => toast.success("Devis créé")}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#386e69] hover:bg-[#2d5a56] text-white text-sm font-bold transition-all">
                      <Receipt className="w-4 h-4" /> Envoyer un devis
                    </button>
                    <button onClick={() => toast.error("Demande refusée")}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-red-200 text-red-500 text-sm font-semibold hover:bg-red-50 transition-all">
                      <XCircle className="w-4 h-4" /> Refuser
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl">
            <Boxes className="w-10 h-10 text-[#242421]/20 mx-auto mb-3" />
            <p className="text-[#5a5a57] font-medium">Aucune demande dans cette catégorie</p>
          </div>
        )}
      </div>

      {detail && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-[#242421]/60 backdrop-blur-sm" onClick={() => setDetail(null)} />
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            className="relative bg-white w-full sm:max-w-lg rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-[#e9eae5]">
              <h2 className="font-display font-black text-xl text-[#242421]">Détail demande</h2>
              <button onClick={() => setDetail(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              {[
                { label: "Référence", val: detail.id },
                { label: "Artisan", val: `${detail.artisan} (${detail.metier})` },
                { label: "Équipement", val: detail.equipment },
                { label: "Quantité", val: `×${detail.qty}` },
                { label: "Zone de livraison", val: detail.zone },
                { label: "Délai requis", val: detail.deadline },
                { label: "Mission associée", val: detail.mission },
              ].map(({ label, val }) => (
                <div key={label} className="flex gap-4 text-sm border-b border-[#e9eae5] pb-3 last:border-0 last:pb-0">
                  <span className="text-[#5a5a57] w-36 shrink-0 font-semibold">{label}</span>
                  <span className="text-[#242421] font-bold">{val}</span>
                </div>
              ))}
              <button onClick={() => { toast.success("Devis créé"); setDetail(null); }}
                className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2">
                <Receipt className="w-4 h-4" /> Créer le devis
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// ─── Partner Quotes ──
function PartnerQuotesPage() {
  const statusCfg: Record<string, { label: string; cls: string; Icon: React.ElementType }> = {
    en_attente: { label: "En attente", cls: "bg-yellow-100 text-yellow-800", Icon: Clock3 },
    valide: { label: "Validé", cls: "bg-[#b6f022]/20 text-[#386f21]", Icon: CheckCircle },
    refuse: { label: "Refusé", cls: "bg-red-50 text-red-600", Icon: XCircle },
    paye: { label: "Payé", cls: "bg-[#386e69]/15 text-[#386e69]", Icon: BadgeCheck },
    expire: { label: "Expiré", cls: "bg-[#242421]/8 text-[#5a5a57]", Icon: Archive },
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Devis envoyés</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">{PARTNER_QUOTES_DATA.filter((q) => q.status === "en_attente").length} devis en attente de validation</p>
      </div>

      <div className="space-y-3">
        {PARTNER_QUOTES_DATA.map((q) => {
          const sc = statusCfg[q.status];
          return (
            <div key={q.id} className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#e9eae5] flex items-center justify-center shrink-0">
                  <Receipt className="w-5 h-5 text-[#5a5a57]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="font-bold text-[#242421] text-sm">{q.equipment}</p>
                      <p className="text-xs text-[#5a5a57] mt-0.5">Pour : {q.artisan} · Réf. {q.id}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${sc.cls}`}>
                        <sc.Icon className="w-3 h-3" />{sc.label}
                      </span>
                      <span className="font-display font-black text-[#242421] text-lg">{q.amount.toLocaleString()} F</span>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="bg-[#f8f9f4] rounded-xl p-2.5">
                      <p className="text-[10px] text-[#5a5a57] font-semibold uppercase tracking-wide">Délai livraison</p>
                      <p className="font-bold text-[#242421] text-sm">{q.delay}</p>
                    </div>
                    <div className="bg-[#f8f9f4] rounded-xl p-2.5">
                      <p className="text-[10px] text-[#5a5a57] font-semibold uppercase tracking-wide">Valide jusqu{"'"}au</p>
                      <p className="font-bold text-[#242421] text-sm">{q.validUntil}</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#5a5a57] mt-2 italic">{q.conditions}</p>
                </div>
              </div>
              {q.status === "valide" && (
                <div className="mt-3 pt-3 border-t border-[#e9eae5] flex gap-2">
                  <button onClick={() => toast.success("Livraison démarrée")}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-[#386e69] hover:bg-[#2d5a56] text-white font-bold rounded-xl text-sm transition-all">
                    <PackageCheck className="w-4 h-4" /> Démarrer la livraison
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Partner Deliveries ──
function PartnerDeliveriesPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Livraisons</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">Suivi logistique de vos livraisons d{"'"}équipements</p>
      </div>

      <div className="space-y-4">
        {PARTNER_DELIVERIES.map((liv) => (
          <div key={liv.id} className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-start gap-4 mb-5">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${liv.status === "confirme" ? "bg-[#b6f022]/20" : "bg-[#386e69]/10"}`}>
                <PackageCheck className={`w-5 h-5 ${liv.status === "confirme" ? "text-[#386f21]" : "text-[#386e69]"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#242421] text-sm">{liv.equipment}</p>
                    <p className="text-xs text-[#5a5a57] mt-0.5">Pour {liv.artisan} · {liv.zone}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${liv.status === "confirme" ? "bg-[#b6f022]/20 text-[#386f21]" : "bg-[#386e69]/15 text-[#386e69]"}`}>
                    {liv.status === "confirme" ? "Confirmé" : "En livraison"}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#242421] mt-1">{liv.amount.toLocaleString()} FCFA</p>
              </div>
            </div>

            {/* Timeline */}
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-[#e9eae5]" />
              <div className="space-y-3">
                {liv.steps.map((step, i) => {
                  const done = i <= liv.currentStep;
                  const current = i === liv.currentStep;
                  return (
                    <div key={step} className="flex items-center gap-4 relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 relative z-10 transition-all ${done ? "bg-[#b6f022]" : "bg-[#e9eae5]"} ${current ? "ring-4 ring-[#b6f022]/25" : ""}`}>
                        {done ? <Check className="w-4 h-4 text-[#242421]" /> : <span className="w-2 h-2 bg-[#242421]/25 rounded-full" />}
                      </div>
                      <span className={`text-sm transition-colors ${done ? "font-bold text-[#242421]" : "text-[#5a5a57]"} ${current ? "text-[#386e69] font-bold" : ""}`}>
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {liv.status !== "confirme" && (
              <div className="mt-4 pt-4 border-t border-[#e9eae5] flex gap-2">
                <button onClick={() => toast.success("Preuve envoyée")}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#e9eae5] hover:bg-[#dfe0da] text-[#242421] font-semibold rounded-xl text-sm transition-all">
                  <Camera className="w-4 h-4" /> Preuve de livraison
                </button>
                <button onClick={() => toast.success("Statut mis à jour")}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold rounded-xl text-sm transition-all">
                  <ArrowRight className="w-4 h-4" /> Étape suivante
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Partner Profile ──
function PartnerProfilePage() {
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Profil société</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">Informations de votre entreprise partenaire</p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-[#386e69]/15 flex items-center justify-center shrink-0">
            <Factory className="w-8 h-8 text-[#386e69]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display font-black text-xl text-[#242421]">{PARTNER_USER.name}</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-[#b6f022]/20 text-[#386f21]">
                <BadgeCheck className="w-3 h-3" /> Validé
              </span>
            </div>
            <p className="text-[#5a5a57] text-sm mt-0.5">Partenaire depuis {PARTNER_USER.since}</p>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { label: "Contact principal", val: PARTNER_USER.contact, Icon: User },
            { label: "E-mail", val: PARTNER_USER.email, Icon: Mail },
            { label: "Téléphone", val: PARTNER_USER.phone, Icon: Phone },
            { label: "Zone de couverture", val: PARTNER_USER.zone, Icon: MapPinned },
          ].map(({ label, val, Icon }) => (
            <div key={label} className="flex items-start gap-4 py-3 border-b border-[#e9eae5] last:border-0">
              <div className="w-8 h-8 rounded-lg bg-[#e9eae5] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-[#5a5a57]" />
              </div>
              <div>
                <p className="text-xs text-[#5a5a57] font-semibold uppercase tracking-wide">{label}</p>
                <p className="font-bold text-[#242421] text-sm mt-0.5">{val}</p>
              </div>
            </div>
          ))}
          <div className="py-3 border-b border-[#e9eae5]">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-[#e9eae5] flex items-center justify-center">
                <Boxes className="w-4 h-4 text-[#5a5a57]" />
              </div>
              <p className="text-xs text-[#5a5a57] font-semibold uppercase tracking-wide">Types d{"'"}équipements</p>
            </div>
            <div className="flex flex-wrap gap-2 ml-10">
              {PARTNER_USER.types.map((t) => (
                <span key={t} className="text-xs font-semibold bg-[#386e69]/10 text-[#386e69] px-2.5 py-1 rounded-full">{t}</span>
              ))}
            </div>
          </div>
        </div>

        <button onClick={() => toast.success("Modifications enregistrées")}
          className="mt-5 flex items-center gap-2 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-5 py-3 rounded-xl text-sm transition-all">
          <Settings className="w-4 h-4" /> Modifier le profil
        </button>
      </div>
    </div>
  );
}

// ─── Partner Documents ──
function PartnerDocsPage() {
  const DOCS = [
    { id: 1, name: "Registre du Commerce (RCCM)", status: "valide", uploaded: "10 janv. 2025", expires: null },
    { id: 2, name: "Attestation fiscale", status: "valide", uploaded: "10 janv. 2025", expires: "31 déc. 2025" },
    { id: 3, name: "Police d'assurance marchandises", status: "en_attente", uploaded: "3 juil. 2025", expires: "3 juil. 2026" },
    { id: 4, name: "Catalogue produits", status: "valide", uploaded: "15 janv. 2025", expires: null },
    { id: 5, name: "Certification ISO / conformité", status: "manquant", uploaded: null, expires: null },
  ];
  const statusCfg: Record<string, { label: string; cls: string; Icon: React.ElementType }> = {
    valide: { label: "Validé", cls: "bg-[#b6f022]/20 text-[#386f21]", Icon: CheckCircle },
    en_attente: { label: "En attente", cls: "bg-yellow-100 text-yellow-800", Icon: Clock3 },
    manquant: { label: "Manquant", cls: "bg-[#242421]/8 text-[#5a5a57]", Icon: AlertCircle },
  };
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Documents légaux</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">Vos justificatifs doivent être validés par l{"'"}administration BeninArtisan.</p>
      </div>
      <div className="space-y-3">
        {DOCS.map((doc) => {
          const sc = statusCfg[doc.status];
          return (
            <div key={doc.id} className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${doc.status === "valide" ? "bg-[#b6f022]/15" : "bg-[#e9eae5]"}`}>
                <FileCheck className={`w-6 h-6 ${doc.status === "valide" ? "text-[#386f21]" : "text-[#242421]/30"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-bold text-[#242421] text-sm">{doc.name}</p>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${sc.cls}`}>
                    <sc.Icon className="w-3 h-3" />{sc.label}
                  </span>
                </div>
                {doc.uploaded && <p className="text-xs text-[#5a5a57] mt-0.5">Déposé le {doc.uploaded}{doc.expires ? ` · Expire le ${doc.expires}` : ""}</p>}
              </div>
              <button onClick={() => toast.info("Sélectionnez un fichier")}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${doc.status === "manquant" ? "bg-[#b6f022] text-[#242421] hover:bg-[#aadf3a]" : "border border-[#242421]/12 text-[#5a5a57] hover:border-[#b6f022]"}`}>
                <Upload className="w-3.5 h-3.5" />
                {doc.status === "manquant" ? "Ajouter" : "Remplacer"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Partner Messages ──
function PartnerMessagesPage() {
  return (
    <div className="bg-white rounded-2xl shadow-sm h-[600px] flex items-center justify-center">
      <div className="text-center">
        <MessageSquare className="w-12 h-12 text-[#242421]/15 mx-auto mb-3" />
        <p className="font-bold text-[#242421] text-sm">Messagerie partenaire</p>
        <p className="text-xs text-[#5a5a57] mt-1">Communication avec l{"'"}administration BeninArtisan</p>
      </div>
    </div>
  );
}

// ─── Partner Space Router ──
export function PartnerSpace({ setPage }: { setPage: (p: Page) => void }) {
  const [partnerPage, setPartnerPage] = useState<PartnerPage>("dashboard");
  return (
    <PartnerLayout partnerPage={partnerPage} setPartnerPage={setPartnerPage} setPage={setPage}>
      {partnerPage === "dashboard" && <PartnerDashboard setPartnerPage={setPartnerPage} />}
      {partnerPage === "equipment-requests" && <PartnerEquipmentRequests />}
      {partnerPage === "partner-quotes" && <PartnerQuotesPage />}
      {partnerPage === "deliveries" && <PartnerDeliveriesPage />}
      {partnerPage === "partner-profile" && <PartnerProfilePage />}
      {partnerPage === "partner-docs" && <PartnerDocsPage />}
      {partnerPage === "partner-messages" && <PartnerMessagesPage />}
    </PartnerLayout>
  );
}
