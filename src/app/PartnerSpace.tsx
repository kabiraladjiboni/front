import React, { useState, useContext, useEffect, useRef, useCallback } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  AlertCircle, ArrowRight, BadgeCheck, Bell, Boxes, Building2,
  Check, CheckCircle, ChevronLeft, ChevronRight, Clock3, Eye, Factory,
  FileCheck, LayoutDashboard, LifeBuoy, Loader2, LogOut, Mail, MapPin,
  MapPinned, Menu, MessageSquare, Package, PackageCheck, Phone, Plus, Receipt,
  Send, Settings, Upload, User, X, XCircle,
} from "lucide-react";
import { Page, OpenModal, FormInput, FormTextarea } from "./shared";
import { AppContext } from "./useAppStore";
import {
  partenairesApi, equipementsApi,
  Partenaire, EquipementDevis, ApiError,
} from "./api";
import { LoadingState, ApiWarning, useFetch } from "./ui-components";

// ═══════════════════════════════════════════════════════════════════════════════
// PARTNER SPACE — SOCIÉTÉ PARTENAIRE
// ═══════════════════════════════════════════════════════════════════════════════

type PartnerPage = "dashboard" | "equipment-requests" | "partner-quotes" | "deliveries" | "partner-profile" | "partner-docs" | "partner-messages";

// ─── Devis status badge — statuts réels de EquipementDevis (envoye/valide/rejete) ──
function DevisBadge({ status }: { status: EquipementDevis["statut"] }) {
  const cfg: Record<EquipementDevis["statut"], [string, string]> = {
    envoye: ["Envoyé", "bg-yellow-100 text-yellow-800"],
    valide: ["Validé", "bg-[#b6f022]/20 text-[#386f21]"],
    rejete: ["Rejeté", "bg-red-50 text-red-600"],
  };
  const [lbl, cls] = cfg[status] || [status, "bg-gray-100 text-gray-500"];
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${cls}`}>{lbl}</span>;
}

// ─── Partner Layout ──
const PARTNER_NAV: { id: PartnerPage | "_support" | "_logout"; label: string; Icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "equipment-requests", label: "Demandes équipements", Icon: Boxes },
  { id: "partner-quotes", label: "Devis envoyés", Icon: Receipt },
  { id: "deliveries", label: "Livraisons", Icon: PackageCheck },
  { id: "partner-messages", label: "Messages", Icon: MessageSquare },
  { id: "partner-docs", label: "Documents", Icon: FileCheck },
  { id: "partner-profile", label: "Profil société", Icon: Building2 },
];

function PartnerLayout({ partnerPage, setPartnerPage, setPage, openModal, societe, children }: {
  partnerPage: PartnerPage; setPartnerPage: (p: PartnerPage) => void;
  setPage: (p: Page) => void; openModal: OpenModal; societe: Partenaire | null; children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const store = useContext(AppContext);
  const companyName = societe?.raison_sociale || store?.currentUser?.prenom || "Société partenaire";

  const handleNav = (id: string) => {
    if (id === "_logout") { store?.logout(); setPage("home"); toast.info("Déconnexion réussie"); return; }
    if (id === "_support") { openModal("support"); return; }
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
            <p className="text-white font-bold text-sm truncate">{companyName}</p>
            <p className="text-[#b6f022]/70 text-xs truncate">Société partenaire</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {PARTNER_NAV.map(({ id, label, Icon }) => {
          const isActive = partnerPage === id;
          return (
            <button key={id} onClick={() => handleNav(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${isActive ? "bg-[#b6f022] text-[#242421]" : "text-white/55 hover:text-white hover:bg-white/6"}`}>
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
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
function PartnerDashboard({ setPartnerPage, societe }: { setPartnerPage: (p: PartnerPage) => void; societe: Partenaire | null }) {
  const store = useContext(AppContext);
  const companyName = societe?.raison_sociale || store?.currentUser?.prenom || "";
  // GET /partenaires/me/devis — seule source de données réelle disponible :
  // pas d'endpoint de "demandes reçues" ni de chiffre d'affaires mensuel côté
  // partenaire, donc le dashboard est calculé à partir de l'historique des devis.
  const { data: devisRes, loading, error, refetch } = useFetch(() => partenairesApi.mesDevis(), []);
  const devis: EquipementDevis[] = devisRes?.data ?? [];

  const enAttente = devis.filter((d) => d.statut === "envoye").length;
  const valides = devis.filter((d) => d.statut === "valide").length;
  const rejetes = devis.filter((d) => d.statut === "rejete").length;
  const montantValide = devis.filter((d) => d.statut === "valide").reduce((s, d) => s + Number(d.montant || 0), 0);
  const tauxValidation = devis.length ? Math.round((valides / devis.length) * 100) : 0;

  const kpis = [
    { Icon: Receipt, label: "Total devis envoyés", val: String(devis.length), col: "#b6f022" },
    { Icon: Clock3, label: "En attente de réponse", val: String(enAttente), col: "#e2e221" },
    { Icon: CheckCircle, label: "Devis validés", val: String(valides), col: "#6db916" },
    { Icon: XCircle, label: "Devis rejetés", val: String(rejetes), col: "#e56565" },
    { Icon: Package, label: "Montant validé", val: `${montantValide.toLocaleString("fr-FR")} F`, col: "#386f21" },
    { Icon: BadgeCheck, label: "Taux de validation", val: `${tauxValidation}%`, col: "#386e69" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display font-black text-2xl text-[#242421]">Bonjour{companyName ? `, ${companyName}` : ""}</h1>
          <p className="text-sm text-[#5a5a57] mt-0.5">Voici l{"'"}activité de votre espace partenaire</p>
        </div>
        {societe?.statut_validation && (
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${societe.statut_validation === "validee" ? "bg-[#b6f022]/20 text-[#386f21]" : societe.statut_validation === "rejetee" ? "bg-red-50 text-red-600" : "bg-yellow-100 text-yellow-800"}`}>
            <BadgeCheck className="w-3.5 h-3.5" />
            {societe.statut_validation === "validee" ? "Partenaire validé" : societe.statut_validation === "rejetee" ? "Compte rejeté" : "Validation en attente"}
          </span>
        )}
      </div>

      {loading && <LoadingState label="Chargement de votre activité..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger vos devis" />}

      {!loading && !error && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {kpis.map(({ Icon, label, val, col }) => (
              <div key={label} className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: col + "20" }}>
                    <Icon className="w-4 h-4" style={{ color: col }} />
                  </div>
                  <p className="text-xs text-[#5a5a57] font-medium leading-tight">{label}</p>
                </div>
                <p className="font-display font-black text-2xl text-[#242421]">{val}</p>
              </div>
            ))}
          </div>

          {/* Recent quotes */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#e9eae5]">
              <p className="font-bold text-[#242421] text-sm">Derniers devis</p>
              <button onClick={() => setPartnerPage("partner-quotes")} className="text-xs text-[#386f21] font-bold hover:underline">Voir tout</button>
            </div>
            {devis.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <Receipt className="w-8 h-8 text-[#242421]/15 mx-auto mb-2" />
                <p className="text-sm text-[#5a5a57]">Aucun devis envoyé pour le moment</p>
              </div>
            ) : (
              <div className="divide-y divide-[#e9eae5]">
                {devis.slice(0, 5).map((d) => (
                  <div key={d.id_devis_equipement} className="flex items-center gap-3 px-5 py-3">
                    <div className="w-9 h-9 rounded-xl bg-[#e9eae5] flex items-center justify-center shrink-0">
                      <Receipt className="w-4 h-4 text-[#5a5a57]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[#242421] text-sm truncate">{d.montant.toLocaleString("fr-FR")} FCFA</p>
                      <p className="text-xs text-[#5a5a57]">Envoyé le {new Date(d.date_envoi).toLocaleDateString("fr-FR")}</p>
                    </div>
                    <DevisBadge status={d.statut} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Partner Equipment Requests ──
// ─── Partner Equipment Requests ──
// Le backend n'expose aucune route de LISTE des demandes d'équipements côté
// partenaire (seul l'admin a GET /admin/equipements). Le partenaire reçoit
// l'identifiant d'une demande par notification, et peut y répondre par
// POST /equipements/{id}/devis — c'est l'unique action disponible ici.
function PartnerEquipmentRequests() {
  const [equipementId, setEquipementId] = useState("");
  const [montant, setMontant] = useState("");
  const [saving, setSaving] = useState(false);
  const [lastResult, setLastResult] = useState<EquipementDevis | null>(null);

  const submit = async () => {
    const id = equipementId.trim();
    const amount = Number(montant);
    if (!id || !amount || amount <= 0) return;
    setSaving(true);
    try {
      const res = await equipementsApi.submitDevis(id, amount);
      setLastResult(res.data);
      toast.success("Devis envoyé !");
      setEquipementId(""); setMontant("");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible d'envoyer ce devis — vérifiez l'ID de la demande");
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Demandes d{"'"}équipements</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">Répondez à une demande en envoyant un devis</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl p-3">
        Le backend ne fournit pas encore de liste des demandes reçues — vous recevez l{"'"}identifiant de chaque demande par notification, à saisir ci-dessous pour y répondre.
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
        <h2 className="font-bold text-[#242421] text-sm">Envoyer un devis</h2>
        <FormInput label="ID de la demande d'équipement" value={equipementId} onChange={(e) => setEquipementId(e.target.value)} placeholder="ex : 3f9a2e1c-..." />
        <FormInput label="Montant proposé (FCFA)" type="number" value={montant} onChange={(e) => setMontant(e.target.value)} placeholder="ex : 45000" />
        <button onClick={submit} disabled={!equipementId.trim() || !montant || saving}
          className="w-full flex items-center justify-center gap-2 bg-[#386e69] hover:bg-[#2d5a56] text-white font-bold py-3 rounded-xl text-sm transition-all disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Receipt className="w-4 h-4" />} Envoyer le devis
        </button>
      </div>

      {lastResult && (
        <div className="bg-white rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="font-bold text-[#242421] text-sm">{lastResult.montant.toLocaleString("fr-FR")} FCFA</p>
            <p className="text-xs text-[#5a5a57] mt-0.5">Envoyé le {new Date(lastResult.date_envoi).toLocaleDateString("fr-FR")}</p>
          </div>
          <DevisBadge status={lastResult.statut} />
        </div>
      )}
    </div>
  );
}

// ─── Partner Quotes ──
function PartnerQuotesPage() {
  const { data: devisRes, loading, error, refetch } = useFetch(() => partenairesApi.mesDevis(), []);
  const devis: EquipementDevis[] = devisRes?.data ?? [];
  const enAttente = devis.filter((d) => d.statut === "envoye").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Devis envoyés</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">{enAttente} devis en attente de réponse</p>
      </div>

      {loading && <LoadingState label="Chargement de vos devis..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger vos devis" />}

      {!loading && !error && devis.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <Receipt className="w-10 h-10 text-[#242421]/15 mx-auto mb-3" />
          <p className="text-[#5a5a57] font-medium">Aucun devis envoyé pour le moment</p>
        </div>
      )}

      {!loading && !error && devis.length > 0 && (
        <div className="space-y-3">
          {devis.map((d) => (
            <div key={d.id_devis_equipement} className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#e9eae5] flex items-center justify-center shrink-0">
                  <Receipt className="w-5 h-5 text-[#5a5a57]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="font-bold text-[#242421] text-sm">Réf. {d.id_devis_equipement.slice(0, 8)}</p>
                      <p className="text-xs text-[#5a5a57] mt-0.5">Envoyé le {new Date(d.date_envoi).toLocaleDateString("fr-FR")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <DevisBadge status={d.statut} />
                      <span className="font-display font-black text-[#242421] text-lg">{d.montant.toLocaleString("fr-FR")} F</span>
                    </div>
                  </div>
                  {d.date_validation && (
                    <p className="text-xs text-[#5a5a57] mt-2">Répondu le {new Date(d.date_validation).toLocaleDateString("fr-FR")}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Partner Deliveries ──
function PartnerDeliveriesPage() {
  // Pas de route backend dédiée au suivi logistique côté partenaire (le
  // suivi détaillé par étapes n'existe que côté admin). On affiche donc les
  // devis validés — qui correspondent aux commandes à livrer — sans
  // fabriquer une timeline que l'API ne fournit pas.
  const { data: devisRes, loading, error, refetch } = useFetch(() => partenairesApi.mesDevis(), []);
  const enLivraison = (devisRes?.data ?? []).filter((d) => d.statut === "valide");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Livraisons</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">Commandes validées, à livrer</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl p-3">
        Le suivi détaillé des étapes de livraison (préparation, en route, livré) n{"'"}est pas encore exposé côté partenaire — seul l{"'"}admin y a accès pour le moment. Voici vos devis validés, en attente de livraison.
      </div>

      {loading && <LoadingState label="Chargement..." />}
      {error && !loading && <ApiWarning error={error} onRetry={refetch} label="Impossible de charger vos devis" />}

      {!loading && !error && enLivraison.length === 0 && (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <PackageCheck className="w-10 h-10 text-[#242421]/15 mx-auto mb-3" />
          <p className="text-[#5a5a57] font-medium">Aucune livraison en attente</p>
        </div>
      )}

      {!loading && !error && enLivraison.length > 0 && (
        <div className="space-y-3">
          {enLivraison.map((d) => (
            <div key={d.id_devis_equipement} className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#386e69]/10 flex items-center justify-center shrink-0">
                <PackageCheck className="w-5 h-5 text-[#386e69]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[#242421] text-sm">Devis {d.id_devis_equipement.slice(0, 8)}</p>
                <p className="text-xs text-[#5a5a57] mt-0.5">Validé le {d.date_validation ? new Date(d.date_validation).toLocaleDateString("fr-FR") : "—"}</p>
              </div>
              <span className="font-display font-black text-[#242421] text-lg shrink-0">{d.montant.toLocaleString("fr-FR")} F</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Partner Profile ──
function PartnerProfilePage({ societe, refetch }: { societe: Partenaire | null; refetch: () => void }) {
  const [f, setF] = useState({ raison_sociale: "", type_equipements_fournis: "", zone_couverture: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (societe) setF({
      raison_sociale: societe.raison_sociale || "",
      type_equipements_fournis: societe.type_equipements_fournis || "",
      zone_couverture: societe.zone_couverture || "",
    });
  }, [societe]);

  const save = async () => {
    setSaving(true);
    try {
      await partenairesApi.updateMe({
        raison_sociale: f.raison_sociale,
        type_equipements_fournis: f.type_equipements_fournis,
        zone_couverture: f.zone_couverture,
      });
      toast.success("Profil mis à jour !");
      refetch();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de la sauvegarde");
    } finally { setSaving(false); }
  };

  const statutLabel = societe?.statut_validation === "validee" ? ["Validé", "bg-[#b6f022]/20 text-[#386f21]"]
    : societe?.statut_validation === "rejetee" ? ["Rejeté", "bg-red-50 text-red-600"]
    : ["En attente de validation", "bg-yellow-100 text-yellow-800"];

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
              <h2 className="font-display font-black text-xl text-[#242421]">{societe?.raison_sociale || "—"}</h2>
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${statutLabel[1]}`}>
                <BadgeCheck className="w-3 h-3" /> {statutLabel[0]}
              </span>
            </div>
            {(societe?.email || societe?.telephone) && (
              <p className="text-xs text-[#5a5a57] mt-1">{societe?.email}{societe?.email && societe?.telephone ? " · " : ""}{societe?.telephone}</p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <FormInput label="Raison sociale" value={f.raison_sociale} onChange={(e) => setF({ ...f, raison_sociale: e.target.value })} />
          <FormInput label="Zone de couverture" value={f.zone_couverture} onChange={(e) => setF({ ...f, zone_couverture: e.target.value })} placeholder="Cotonou, Porto-Novo, Abomey-Calavi..." />
          <FormTextarea label="Type d'équipements fournis" rows={3} value={f.type_equipements_fournis} onChange={(e) => setF({ ...f, type_equipements_fournis: e.target.value })} placeholder="Matériaux de construction, outillage professionnel..." />
        </div>

        <button onClick={save} disabled={saving}
          className="mt-5 flex items-center gap-2 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-5 py-3 rounded-xl text-sm transition-all disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Settings className="w-4 h-4" />} Enregistrer
        </button>
      </div>
    </div>
  );
}

// ─── Partner Documents ──
// POST /partenaires/me/documents — le backend expose une seule route
// d'upload générique (pas de liste de documents nommés, pas de GET pour
// relister les fichiers déjà envoyés). On garde donc un suivi local des
// envois de la session, en plus de l'upload réel.
function PartnerDocsPage() {
  const [uploaded, setUploaded] = useState<{ name: string; type: string; date: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [typeDocument, setTypeDocument] = useState<"registre_commerce" | "assurance" | "autre">("registre_commerce");
  const fileRef = useRef<HTMLInputElement>(null);

  const TYPES: { val: "registre_commerce" | "assurance" | "autre"; label: string }[] = [
    { val: "registre_commerce", label: "Registre de commerce" },
    { val: "assurance", label: "Assurance" },
    { val: "autre", label: "Autre" },
  ];

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await partenairesApi.addDocument(typeDocument, file);
      toast.success("Document envoyé — en attente de validation par l'équipe BeninArtisan");
      setUploaded((prev) => [{ name: file.name, type: typeDocument, date: new Date().toLocaleDateString("fr-FR") }, ...prev]);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de l'envoi du document");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="font-display font-black text-2xl text-[#242421]">Documents légaux</h1>
        <p className="text-sm text-[#5a5a57] mt-0.5">Vos justificatifs doivent être validés par l{"'"}administration BeninArtisan.</p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <label className="text-xs font-semibold text-[#242421] mb-1.5 block">Type de document</label>
          <div className="flex gap-2">
            {TYPES.map(({ val, label }) => (
              <button key={val} onClick={() => setTypeDocument(val)}
                className={`flex-1 text-xs font-semibold py-2 rounded-lg border transition-all ${typeDocument === val ? "bg-[#242421] text-[#b6f022] border-[#242421]" : "border-[#242421]/15 text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleFile} />
        <button onClick={() => fileRef.current?.click()} disabled={uploading}
          className="w-full flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#242421]/15 hover:border-[#b6f022] rounded-2xl py-10 transition-all disabled:opacity-50">
          {uploading ? <Loader2 className="w-8 h-8 text-[#5a5a57] animate-spin" /> : <Upload className="w-8 h-8 text-[#5a5a57]" />}
          <p className="font-bold text-[#242421] text-sm">{uploading ? "Envoi en cours..." : "Déposer ce document"}</p>
          <p className="text-xs text-[#5a5a57]">PDF, JPG ou PNG</p>
        </button>
      </div>

      {uploaded.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <p className="px-5 py-3 border-b border-[#e9eae5] font-bold text-[#242421] text-sm">Envoyés récemment</p>
          <div className="divide-y divide-[#e9eae5]">
            {uploaded.map((d, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <FileCheck className="w-4 h-4 text-[#386f21] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#242421] font-medium truncate">{d.name}</p>
                  <p className="text-[10px] text-[#5a5a57]">{TYPES.find((t) => t.val === d.type)?.label}</p>
                </div>
                <span className="text-xs text-[#5a5a57] shrink-0">{d.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Partner Messages ──
// Aucun endpoint de messagerie n'est documenté côté partenaire — le système
// de conversations existant (POST /conversations, etc.) est modélisé
// uniquement autour de paires client/artisan (id_client, id_artisan), sans
// équivalent partenaire. Plutôt que de brancher une fausse messagerie, on
// redirige vers le support, seul canal de contact confirmé pour ce rôle.
function PartnerMessagesPage({ openModal }: { openModal: OpenModal }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm h-[600px] flex items-center justify-center">
      <div className="text-center max-w-sm px-6">
        <MessageSquare className="w-12 h-12 text-[#242421]/15 mx-auto mb-3" />
        <p className="font-bold text-[#242421] text-sm mb-1">Messagerie partenaire non disponible</p>
        <p className="text-xs text-[#5a5a57] mb-4">Aucun canal de messagerie dédié n{"'"}est encore exposé pour les comptes partenaires. Pour toute question, contactez l{"'"}équipe BeninArtisan via le support.</p>
        <button onClick={() => openModal("support")} className="inline-flex items-center gap-2 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-4 py-2.5 rounded-xl text-sm transition-all">
          <LifeBuoy className="w-4 h-4" /> Contacter le support
        </button>
      </div>
    </div>
  );
}

// ─── Partner Space Router ──
export function PartnerSpace({ setPage, openModal }: { setPage: (p: Page) => void; openModal: OpenModal }) {
  const [partnerPage, setPartnerPage] = useState<PartnerPage>("dashboard");
  // GET /partenaires/me — chargé une fois ici et redistribué aux pages qui en ont besoin.
  const { data: societeRes, refetch: refetchSociete } = useFetch(() => partenairesApi.me(), []);
  const societe: Partenaire | null = societeRes?.data ?? null;

  return (
    <PartnerLayout partnerPage={partnerPage} setPartnerPage={setPartnerPage} setPage={setPage} openModal={openModal} societe={societe}>
      {partnerPage === "dashboard" && <PartnerDashboard setPartnerPage={setPartnerPage} societe={societe} />}
      {partnerPage === "equipment-requests" && <PartnerEquipmentRequests />}
      {partnerPage === "partner-quotes" && <PartnerQuotesPage />}
      {partnerPage === "deliveries" && <PartnerDeliveriesPage />}
      {partnerPage === "partner-profile" && <PartnerProfilePage societe={societe} refetch={refetchSociete} />}
      {partnerPage === "partner-docs" && <PartnerDocsPage />}
      {partnerPage === "partner-messages" && <PartnerMessagesPage openModal={openModal} />}
    </PartnerLayout>
  );
}
