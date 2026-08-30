import { useState, useEffect, useRef, useContext } from "react";
import { Toaster, toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";
import { motion } from "motion/react";
import {
  Search, MapPin, Zap, Star, Shield, Clock, ChevronDown, ChevronRight, ChevronLeft,
  Phone, Mail, Facebook, Twitter, Instagram, Linkedin, Youtube,
  Menu, X, Check, ArrowRight, Users, Award, ThumbsUp,
  Wrench, Droplets, Plug, Wind, Paintbrush, Trees, Hammer, Truck, Lock,
  Quote, Filter, Calendar, BadgeCheck, MessageSquare, Heart,
  Play, CheckCircle, TrendingUp, CreditCard, Upload,
  AlertCircle, Loader2, FileText, Camera, Smartphone, HelpCircle,
  MapIcon, LayoutDashboard, User, LifeBuoy, LogOut, Bell, Send, Paperclip,
  Download, Trash2, RefreshCw, Plus, Eye, MoreVertical, ChevronUp, Info, Package,
  Wallet, Settings, Headphones, Tag, AlertTriangle, Newspaper, Percent,
  Sparkles, Bot, Minimize2, BarChart2, Building2, PackageCheck, ClipboardList,
  Boxes, Factory, FileCheck, TrendingDown, CheckSquare, XCircle, Clock3,
  MapPinned, Briefcase, Globe, CalendarCheck, Receipt, Banknote, Archive,
  ArrowUpRight, ArrowDownLeft, Home, Layers,
} from "lucide-react";

import { Page, ClientPage, ModalType, Artisan, OpenModal, inputBase, inputNormal, inputError, FieldError, FormInput, FormTextarea, PrimaryBtn, Checkbox, Toggle, StepBar, SuccessView, StarInput, resolveCategoryIcon } from "./shared";
import { ArtisanSpace } from "./ArtisanSpace";
import { PartnerSpace } from "./PartnerSpace";
import { AdminSpace } from "./AdminSpace";
import { ClientSpace } from "./ClientSpace";
import { authApi, tokenStore, userStore, ApiError, categoriesApi, artisansApi, prestationsApi, blogApi, searchApi, conversationsApi, favorisApi, Category, PublicArtisan, PublicArtisanProfil, ProfilCertification, ProfilRealisation, ProfilBadge, Prestation, PublicReview, BlogPost, SearchResults } from "./api";
import { useFetch, LoadingState, ErrorState, EmptyState } from "./ui-components";
import { AppContext, useAppStoreRoot } from "./useAppStore";
import { ModalRenderer } from "./modals";

// ─── Navigation (liens réels) ─────────────────────────────────────────────
// Les clics de navigation interne (changement de page) utilisent de vraies
// balises <a href="..."> plutôt que des <button onClick> : ça respecte les
// standards du web (l'URL s'affiche au survol, "Ouvrir dans un nouvel
// onglet"/Ctrl+clic/clic milieu fonctionnent, c'est accessible au clavier et
// indexable). On intercepte uniquement le clic gauche simple pour faire une
// navigation SPA sans recharger la page ; tout clic modifié est laissé au
// navigateur pour qu'il l'ouvre normalement (nouvel onglet, etc.).
function handleNavClick(e: React.MouseEvent, action: () => void) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  action();
}

// ─── DATA ────────────────────────────────────────────────────────────────────

const TESTIMONIALS = [
  { id: 1, name: "Fatoumata Diallo", loc: "Cotonou", rating: 5, service: "Plomberie", date: "Il y a 2 jours", text: "Service excellent ! J'ai trouvé un plombier en moins de 30 minutes. Koffi est arrivé à l'heure, a réparé ma fuite rapidement et proprement. Je recommande vivement Benin Artisan !", img: "https://images.unsplash.com/photo-1646980241033-cd7abda2ee88?w=80&h=80&fit=crop&auto=format" },
  { id: 2, name: "Jean-Pierre Agossou", loc: "Porto-Novo", rating: 5, service: "Électricité", date: "Il y a 5 jours", text: "Très bonne expérience avec Benin Artisan. L'électricien Amidou était professionnel, ponctuel et compétent. Le paiement en ligne via Mobile Money est très pratique. Je reviendrai !", img: "https://images.unsplash.com/photo-1614023342667-6f060e9d1e04?w=80&h=80&fit=crop&auto=format" },
  { id: 3, name: "Aïssa Ouedraogo", loc: "Abomey-Calavi", rating: 5, service: "Menuiserie", date: "Il y a 1 semaine", text: "Je cherchais un menuisier pour refaire mes meubles de cuisine. J'ai trouvé Séraphin sur la plateforme, son travail est magnifique. Qualité premium à un prix raisonnable, vraiment satisfaite.", img: "https://images.unsplash.com/photo-1776597172706-08d4ef926a56?w=80&h=80&fit=crop&auto=format" },
];

const FAQ_DATA = [
  { q: "Comment trouver un artisan disponible rapidement ?", a: "Utilisez notre barre de recherche en cochant l'option «Urgence». Vous verrez uniquement les artisans disponibles immédiatement dans votre zone. La plupart des interventions urgentes sont confirmées en moins de 30 minutes." },
  { q: "Les artisans sont-ils vérifiés et certifiés ?", a: "Oui, tous les artisans passent par un processus de vérification rigoureux : contrôle d'identité, vérification des certifications professionnelles et des antécédents. Les badges \"Vérifié\" et \"Certifié\" indiquent le niveau de validation." },
  { q: "Comment fonctionne le paiement en ligne ?", a: "Nous acceptons les paiements via Stripe, PayPal et Mobile Money (MTN, Moov). Le paiement est entièrement sécurisé et n'est libéré à l'artisan qu'après votre validation de la prestation réalisée." },
  { q: "Que faire si je ne suis pas satisfait du service ?", a: "Notre équipe support est disponible 7j/7. En cas de litige, nous disposons d'un mécanisme de médiation équitable. Si le problème persiste, nous procédons au remboursement intégral du montant payé." },
  { q: "Comment devenir artisan sur la plateforme ?", a: "Inscrivez-vous gratuitement, complétez votre profil, fournissez vos documents de certification, et notre équipe valide votre compte sous 48 heures. Vous pouvez ensuite immédiatement commencer à recevoir des demandes." },
];

// ─── CONFIGURATEUR DATA ────────────────────────────────────────────────────────

interface PrestationDef { id: string; name: string; unit: string; pricePerUnit: number; duration: string; popular?: boolean; }

const METIERS_LIST = [
  { name: "Électricité", Icon: Plug, img: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=260&h=180&fit=crop&auto=format", delay: "< 2h", avgPrice: 8000 },
  { name: "Plomberie", Icon: Droplets, img: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=260&h=180&fit=crop&auto=format", delay: "< 3h", avgPrice: 12000 },
  { name: "Peinture", Icon: Paintbrush, img: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=260&h=180&fit=crop&auto=format", delay: "Sur RDV", avgPrice: 15000 },
  { name: "Climatisation", Icon: Wind, img: "https://images.unsplash.com/photo-1527976746453-f363eac4d889?w=260&h=180&fit=crop&auto=format", delay: "< 4h", avgPrice: 20000 },
  { name: "Serrurerie", Icon: Lock, img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=260&h=180&fit=crop&auto=format", delay: "< 1h", avgPrice: 9000 },
  { name: "Menuiserie", Icon: Hammer, img: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=260&h=180&fit=crop&auto=format", delay: "Sur RDV", avgPrice: 18000 },
  { name: "Maçonnerie", Icon: Wrench, img: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=260&h=180&fit=crop&auto=format", delay: "Sur RDV", avgPrice: 25000 },
  { name: "Carrelage", Icon: Package, img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=260&h=180&fit=crop&auto=format", delay: "Sur RDV", avgPrice: 20000 },
  { name: "Jardinage", Icon: Trees, img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=260&h=180&fit=crop&auto=format", delay: "< 24h", avgPrice: 7000 },
  { name: "Informatique", Icon: Smartphone, img: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=260&h=180&fit=crop&auto=format", delay: "< 2h", avgPrice: 10000 },
  { name: "Nettoyage", Icon: Sparkles, img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=260&h=180&fit=crop&auto=format", delay: "< 24h", avgPrice: 8000 },
];

const PRICE_FACTORS: Record<string, { base: number; urgence: number; deplacement: number; fournitures: number }> = {
  "Électricité":  { base: 5000, urgence: 3000, deplacement: 2000, fournitures: 2500 },
  "Plomberie":    { base: 8000, urgence: 4000, deplacement: 2500, fournitures: 5000 },
  "Peinture":     { base: 3000, urgence: 5000, deplacement: 2000, fournitures: 8000 },
  "Climatisation":{ base: 10000, urgence: 6000, deplacement: 3000, fournitures: 15000 },
  "Serrurerie":   { base: 5000, urgence: 4000, deplacement: 2000, fournitures: 5000 },
  "Menuiserie":   { base: 8000, urgence: 5000, deplacement: 2500, fournitures: 10000 },
  "Maçonnerie":   { base: 10000, urgence: 6000, deplacement: 3000, fournitures: 12000 },
  "Carrelage":    { base: 5000, urgence: 5000, deplacement: 2500, fournitures: 15000 },
  "Jardinage":    { base: 5000, urgence: 3000, deplacement: 2000, fournitures: 3000 },
  "Informatique": { base: 8000, urgence: 5000, deplacement: 2000, fournitures: 0 },
  "Nettoyage":    { base: 5000, urgence: 3000, deplacement: 2000, fournitures: 4000 },
};

const PRESTATIONS_DATA: Record<string, PrestationDef[]> = {
  "Électricité": [
    { id: "prise", name: "Installer une prise", unit: "prise", pricePerUnit: 3000, duration: "30 min", popular: true },
    { id: "interrupteur", name: "Installer un interrupteur", unit: "interrupteur", pricePerUnit: 2500, duration: "20 min" },
    { id: "ampoule", name: "Remplacer une ampoule", unit: "ampoule", pricePerUnit: 1500, duration: "10 min" },
    { id: "luminaire", name: "Installer un luminaire", unit: "luminaire", pricePerUnit: 5000, duration: "1h", popular: true },
    { id: "cable", name: "Tirer un câble", unit: "ml", pricePerUnit: 2000, duration: "30 min/ml" },
    { id: "disjoncteur", name: "Installer un disjoncteur", unit: "disjoncteur", pricePerUnit: 6000, duration: "1h" },
  ],
  "Plomberie": [
    { id: "fuite", name: "Réparer une fuite", unit: "fuite", pricePerUnit: 8000, duration: "1-2h", popular: true },
    { id: "robinet", name: "Remplacer un robinet", unit: "robinet", pricePerUnit: 6000, duration: "1h" },
    { id: "wc", name: "Installer un WC", unit: "WC", pricePerUnit: 15000, duration: "2-3h" },
    { id: "debouchage", name: "Débouchage canalisation", unit: "canalisation", pricePerUnit: 10000, duration: "1-2h", popular: true },
    { id: "cumulus", name: "Installer un chauffe-eau", unit: "unité", pricePerUnit: 20000, duration: "3-4h" },
    { id: "tuyau", name: "Remplacement tuyauterie", unit: "ml", pricePerUnit: 5000, duration: "2h/ml" },
  ],
  "Peinture": [
    { id: "1couche", name: "Peinture 1 couche", unit: "m²", pricePerUnit: 1500, duration: "rapide", popular: true },
    { id: "2couches", name: "Peinture 2 couches", unit: "m²", pricePerUnit: 2500, duration: "standard" },
    { id: "3couches", name: "Peinture 3 couches", unit: "m²", pricePerUnit: 3500, duration: "premium" },
    { id: "rebouchage", name: "Rebouchage", unit: "m²", pricePerUnit: 1000, duration: "variable" },
    { id: "enduit", name: "Enduit", unit: "m²", pricePerUnit: 2000, duration: "variable" },
    { id: "preparation", name: "Préparation du mur", unit: "m²", pricePerUnit: 1200, duration: "variable" },
  ],
  "Carrelage": [
    { id: "paves", name: "Pose de pavés", unit: "m²", pricePerUnit: 4000, duration: "variable", popular: true },
    { id: "carreaux", name: "Pose de carreaux", unit: "m²", pricePerUnit: 4500, duration: "variable" },
    { id: "depose", name: "Dépose ancien carrelage", unit: "m²", pricePerUnit: 2000, duration: "variable" },
    { id: "joint", name: "Rejointoiement", unit: "m²", pricePerUnit: 1500, duration: "variable" },
  ],
  "Climatisation": [
    { id: "installation", name: "Installation climatiseur", unit: "unité", pricePerUnit: 25000, duration: "3-5h", popular: true },
    { id: "entretien", name: "Entretien / nettoyage", unit: "unité", pricePerUnit: 8000, duration: "1-2h" },
    { id: "reparation", name: "Réparation panne", unit: "intervention", pricePerUnit: 15000, duration: "2-4h" },
    { id: "recharge", name: "Recharge gaz", unit: "unité", pricePerUnit: 12000, duration: "1-2h" },
    { id: "depose-repose", name: "Dépose + repose", unit: "unité", pricePerUnit: 20000, duration: "4-6h" },
  ],
  "Serrurerie": [
    { id: "serrure", name: "Changer une serrure", unit: "serrure", pricePerUnit: 8000, duration: "30-45 min", popular: true },
    { id: "ouverture", name: "Ouverture porte claquée", unit: "intervention", pricePerUnit: 10000, duration: "30 min" },
    { id: "verrou", name: "Installer un verrou", unit: "verrou", pricePerUnit: 5000, duration: "30 min" },
    { id: "barres", name: "Pose barres de sécurité", unit: "fenêtre", pricePerUnit: 20000, duration: "2-3h" },
    { id: "coffre", name: "Installation coffre-fort", unit: "unité", pricePerUnit: 15000, duration: "2h" },
  ],
  "Menuiserie": [
    { id: "porte", name: "Poser une porte", unit: "porte", pricePerUnit: 25000, duration: "3-4h", popular: true },
    { id: "fenetre", name: "Poser une fenêtre", unit: "fenêtre", pricePerUnit: 20000, duration: "3h" },
    { id: "etagere", name: "Fabriquer une étagère", unit: "étagère", pricePerUnit: 15000, duration: "2-3h" },
    { id: "meuble", name: "Meuble sur mesure", unit: "meuble", pricePerUnit: 40000, duration: "1-3 jours" },
    { id: "repare", name: "Réparation porte/fenêtre", unit: "intervention", pricePerUnit: 8000, duration: "1-2h" },
  ],
  "Maçonnerie": [
    { id: "cloison", name: "Construire une cloison", unit: "m²", pricePerUnit: 8000, duration: "variable", popular: true },
    { id: "enduit-fac", name: "Enduit façade", unit: "m²", pricePerUnit: 5000, duration: "variable" },
    { id: "dalle", name: "Couler une dalle", unit: "m²", pricePerUnit: 12000, duration: "variable" },
    { id: "demol", name: "Démolition cloison", unit: "m²", pricePerUnit: 4000, duration: "variable" },
    { id: "terrasse", name: "Aménagement terrasse", unit: "m²", pricePerUnit: 10000, duration: "variable" },
  ],
  "Jardinage": [
    { id: "tonte", name: "Tonte pelouse", unit: "m²", pricePerUnit: 500, duration: "variable", popular: true },
    { id: "taille", name: "Taille haies/arbustes", unit: "heure", pricePerUnit: 3000, duration: "variable" },
    { id: "plantation", name: "Plantation", unit: "plant", pricePerUnit: 5000, duration: "variable" },
    { id: "desherbage", name: "Désherbage", unit: "m²", pricePerUnit: 500, duration: "variable" },
    { id: "arrosage", name: "Système arrosage auto", unit: "zone", pricePerUnit: 25000, duration: "1-2 jours" },
  ],
  "Informatique": [
    { id: "depannage", name: "Dépannage PC/Mac", unit: "intervention", pricePerUnit: 8000, duration: "1-2h", popular: true },
    { id: "virus", name: "Suppression virus", unit: "appareil", pricePerUnit: 6000, duration: "1-2h" },
    { id: "reseau", name: "Configuration réseau", unit: "installation", pricePerUnit: 10000, duration: "1-2h" },
    { id: "logiciels", name: "Installation logiciels", unit: "appareil", pricePerUnit: 5000, duration: "1h" },
    { id: "recuperation", name: "Récupération données", unit: "appareil", pricePerUnit: 15000, duration: "2-4h" },
  ],
  "Nettoyage": [
    { id: "domicile", name: "Nettoyage domicile", unit: "m²", pricePerUnit: 1000, duration: "variable", popular: true },
    { id: "bureau", name: "Nettoyage bureau", unit: "m²", pricePerUnit: 800, duration: "variable" },
    { id: "travaux", name: "Nettoyage après travaux", unit: "m²", pricePerUnit: 1500, duration: "variable" },
    { id: "moquette", name: "Nettoyage moquette/canapé", unit: "pièce", pricePerUnit: 5000, duration: "1-2h" },
    { id: "vitres", name: "Nettoyage vitres", unit: "m²", pricePerUnit: 1200, duration: "variable" },
  ],
};

// ─── (SERVICES_CATALOGUE mock removed — ServicesPage uses real prestationsApi) ─

// ─── SHARED UI ───────────────────────────────────────────────────────────────

function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} style={{ width: size, height: size }} className={s <= Math.round(rating) ? "fill-[#e2e221] text-[#e2e221]" : "fill-[#242421]/10 text-[#242421]/10"} />
      ))}
    </div>
  );
}

function Badge({ label }: { label: string }) {
  const styles: Record<string, string> = {
    "Certifié": "bg-[#386e69]/10 text-[#386e69] border border-[#386e69]/25",
    "Urgent": "bg-[#e2e221]/15 text-[#4a4a00] border border-[#e2e221]/40",
    "Top Artisan": "bg-[#b6f022]/15 text-[#386f21] border border-[#b6f022]/30",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${styles[label] || "bg-[#e9eae5] text-[#5a5a57]"}`}>
      {label === "Certifié" && <BadgeCheck className="w-3 h-3" />}
      {label === "Urgent" && <Zap className="w-3 h-3" />}
      {label}
    </span>
  );
}

function ArtisanCard({ artisan, onClick, openModal }: { artisan: Artisan; onClick: () => void; openModal: OpenModal }) {
  const [liked, setLiked] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group border border-[#242421]/5 flex flex-col">
      <div className="relative">
        <div className="h-44 bg-[#e9eae5] overflow-hidden">
          <img src={artisan.img} alt={artisan.name} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
        </div>
        {/* Favorite button */}
        <button onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform">
          <Heart className={`w-4 h-4 transition-colors ${liked ? "fill-red-500 text-red-500" : "text-[#242421]/40"}`} />
        </button>
        {/* Availability indicator */}
        <div className={`absolute top-3 left-3 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-sm`}>
          <div className={`w-2 h-2 rounded-full ${artisan.avail ? "bg-[#6db916] animate-pulse" : "bg-[#242421]/30"}`} />
          <span className="text-[10px] font-bold text-[#242421]">{artisan.avail ? "Disponible" : "Indisponible"}</span>
        </div>
        {artisan.verified && (
          <div className="absolute -bottom-3 left-4 bg-white rounded-full px-2 py-0.5 flex items-center gap-1 shadow-sm border border-[#b6f022]/40">
            <BadgeCheck className="w-3.5 h-3.5 text-[#386f21]" /><span className="text-xs font-semibold text-[#386f21]">Vérifié</span>
          </div>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1 pt-6">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0 mr-3">
            <h3 className="font-display font-bold text-[#242421] text-base leading-tight truncate">{artisan.name}</h3>
            <p className="text-[#5a5a57] text-sm mt-0.5">{artisan.job}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-bold text-[#386f21] text-sm">{artisan.price} F</p>
            <p className="text-[#5a5a57] text-[10px]">/ heure</p>
          </div>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <StarRating rating={artisan.rating} />
          <span className="text-sm font-semibold text-[#242421]">{artisan.rating}</span>
          <span className="text-[#5a5a57] text-xs">({artisan.reviews} avis)</span>
        </div>
        <div className="flex items-center gap-1.5 mb-3">
          <MapPin className="w-3.5 h-3.5 text-[#386e69] shrink-0" />
          <span className="text-xs text-[#5a5a57] truncate">{artisan.loc}</span>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {artisan.badges.map((b) => <Badge key={b} label={b} />)}
        </div>
        {/* Business-rule-compliant CTAs */}
        <div className="mt-auto space-y-2">
          <button onClick={onClick}
            className="w-full bg-[#242421] hover:bg-[#386f21] text-white text-sm font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
            <User className="w-3.5 h-3.5" /> Voir le profil
          </button>
          <button onClick={() => openModal("post-request")}
            className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] text-sm font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
            <Zap className="w-3.5 h-3.5" /> Demander via Benin Artisan
          </button>
        </div>
        {/* No contact info shown — business rule */}
      </div>
    </motion.div>
  );
}

// ─── HEADER ──────────────────────────────────────────────────────────────────

// Espace ("tableau de bord") vers lequel renvoyer chaque type d'utilisateur
// connecté — utilisé par le header public et par le raccourci de navigation.
const SPACE_PAGE_BY_ROLE: Record<string, Page> = {
  client: "client-space",
  artisan: "artisan-space",
  societe_partenaire: "partner-space",
  administrateur: "admin-space",
};

// GET /search — recherche unifiée (catégories, prestations, artisans) exposée
// dans la nav principale, avec résultats en direct sous forme de menu déroulant.
function GlobalSearch({ setPage, setServiceCategoryId, setProfileId }: {
  setPage: (p: Page) => void; setServiceCategoryId?: (id: string | null) => void; setProfileId?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => { if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) { setResults(null); return; }
    setLoading(true);
    const timeout = setTimeout(() => {
      searchApi.search(q.trim(), undefined, 5)
        .then((res) => setResults(res.data))
        .catch(() => setResults(null))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timeout);
  }, [q]);

  const close = () => { setOpen(false); setQ(""); setResults(null); };
  const goCategory = (id: string) => { setServiceCategoryId?.(id); setPage("services"); close(); };
  const goPrestation = (idCategorie: string) => { setServiceCategoryId?.(idCategorie); setPage("services"); close(); };
  const goArtisan = (id: string) => { setProfileId?.(id); setPage("profile"); close(); };

  const hasResults = results && ((results.categories?.length ?? 0) + (results.prestations?.length ?? 0) + (results.artisans?.length ?? 0) > 0);

  return (
    <div ref={boxRef} className="relative ml-1">
      <button onClick={() => setOpen((o) => !o)} className={`p-2 rounded-lg transition-all ${open ? "bg-white/10 text-white" : "text-white/75 hover:text-white hover:bg-white/5"}`} title="Rechercher">
        <Search className="w-4 h-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-[#242421]/8 overflow-hidden z-50">
          <div className="flex items-center gap-2 px-3.5 py-3 border-b border-[#242421]/8">
            <Search className="w-4 h-4 text-[#5a5a57] shrink-0" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Catégorie, prestation, artisan..." className="flex-1 bg-transparent text-sm text-[#242421] outline-none" />
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#5a5a57]" />}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {q.trim().length < 2 && <p className="text-xs text-[#5a5a57] px-3.5 py-4 text-center">Tapez au moins 2 caractères...</p>}
            {q.trim().length >= 2 && !loading && !hasResults && <p className="text-xs text-[#5a5a57] px-3.5 py-4 text-center">Aucun résultat pour "{q}"</p>}

            {results?.categories && results.categories.length > 0 && (
              <div className="py-1.5">
                <p className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#5a5a57]">Catégories</p>
                {results.categories.map((c) => (
                  <button key={c.id_categorie} onClick={() => goCategory(c.id_categorie)} className="w-full text-left px-3.5 py-2 hover:bg-[#f8f9f4] flex items-center gap-2.5">
                    <Tag className="w-3.5 h-3.5 text-[#386f21] shrink-0" /><span className="text-sm text-[#242421] font-medium truncate">{c.nom}</span>
                  </button>
                ))}
              </div>
            )}
            {results?.prestations && results.prestations.length > 0 && (
              <div className="py-1.5 border-t border-[#242421]/5">
                <p className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#5a5a57]">Prestations</p>
                {results.prestations.map((p) => (
                  <button key={p.id_prestation} onClick={() => goPrestation(p.id_categorie)} className="w-full text-left px-3.5 py-2 hover:bg-[#f8f9f4] flex items-center gap-2.5">
                    <Wrench className="w-3.5 h-3.5 text-[#386e69] shrink-0" /><span className="text-sm text-[#242421] font-medium truncate">{p.nom}</span>
                  </button>
                ))}
              </div>
            )}
            {results?.artisans && results.artisans.length > 0 && (
              <div className="py-1.5 border-t border-[#242421]/5">
                <p className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#5a5a57]">Artisans</p>
                {results.artisans.map((a) => (
                  <button key={a.id} onClick={() => goArtisan(a.id)} className="w-full text-left px-3.5 py-2 hover:bg-[#f8f9f4] flex items-center gap-2.5">
                    <User className="w-3.5 h-3.5 text-[#5a5a57] shrink-0" /><span className="text-sm text-[#242421] font-medium truncate">{a.prenom} {a.nom}</span>
                    {a.ville && <span className="text-xs text-[#5a5a57] shrink-0 ml-auto">{a.ville}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Header({ page, setPage, setServiceCategoryId, setProfileId, openModal }: { page: Page; setPage: (p: Page) => void; setServiceCategoryId?: (id: string | null) => void; setProfileId?: (id: string) => void; openModal: OpenModal }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const store = useContext(AppContext);
  const currentUser = store?.currentUser;
  // Une fois connecté, on n'affiche plus "Connexion" : un raccourci compact
  // amène directement au tableau de bord correspondant au rôle (client,
  // artisan, société partenaire ou admin) au lieu de rouvrir le modal de
  // connexion.
  const dashboardPage: Page = currentUser ? (SPACE_PAGE_BY_ROLE[currentUser.type_utilisateur] ?? "client-space") : "home";
  const goToDashboard = () => setPage(dashboardPage);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  const dark = scrolled || page !== "home";
  const navLinks = [
    { label: "Accueil", pg: "home" as Page },
    { label: "Services", pg: "services" as Page },
    { label: "Artisans", pg: "artisans" as Page },
    { label: "Comment ça marche", pg: "home" as Page },
    { label: "Abonnements", pg: "abonnements" as Page },
    { label: "Blog", pg: "blog" as Page },
    { label: "Aide", pg: "aide" as Page },
  ];
  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${dark ? "bg-[#242421]/96 backdrop-blur-md shadow-xl" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <a href="/" onClick={(e) => handleNavClick(e, () => setPage("home"))} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-[#b6f022] rounded-xl flex items-center justify-center group-hover:bg-[#aadf3a] transition-colors">
              <Wrench className="w-4 h-4 text-[#242421]" />
            </div>
            <span className="font-display font-black text-xl text-white tracking-tight">Benin<span className="text-[#b6f022]">Artisan</span></span>
          </a>
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a key={link.label} href={PAGE_TO_PATH[link.pg]} onClick={(e) => handleNavClick(e, () => { setServiceCategoryId?.(null); setPage(link.pg); })}
                className={`text-sm font-medium px-3 py-2 rounded-lg transition-all ${page === link.pg && link.pg !== "home" ? "text-[#b6f022] bg-[#b6f022]/10" : "text-white/75 hover:text-white hover:bg-white/5"}`}>
                {link.label}
              </a>
            ))}
            <GlobalSearch setPage={setPage} setServiceCategoryId={setServiceCategoryId} setProfileId={setProfileId} />
          </nav>
          <div className="hidden lg:flex items-center gap-2">
            {currentUser ? (
              <a href={PAGE_TO_PATH[dashboardPage]} onClick={(e) => handleNavClick(e, goToDashboard)}
                className="flex items-center gap-1.5 text-white/85 hover:text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-white/5 transition-all">
                <LayoutDashboard className="w-3.5 h-3.5" /> Mon tableau de bord
              </a>
            ) : (
              <>
                <button onClick={() => openModal("login")} className="text-white/70 hover:text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-white/5 transition-all">Connexion</button>
                <button onClick={() => openModal("register-artisan")} className="border border-white/25 hover:border-[#b6f022]/60 text-white/80 hover:text-[#b6f022] text-sm font-medium px-4 py-2 rounded-lg transition-all">Devenir artisan</button>
              </>
            )}
            <button onClick={() => openModal("post-request")} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] text-sm font-black px-5 py-2.5 rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> J{"'"}ai besoin d{"'"}un artisan
            </button>
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="lg:hidden bg-[#242421] border-t border-white/10 px-4 pb-6 pt-2">
          {navLinks.map((link) => (
            <a key={link.label} href={PAGE_TO_PATH[link.pg]} onClick={(e) => handleNavClick(e, () => { setServiceCategoryId?.(null); setPage(link.pg); setMobileOpen(false); })}
              className="block w-full text-left text-white/80 hover:text-[#b6f022] text-sm font-medium py-3 border-b border-white/5 last:border-0 transition-colors">{link.label}</a>
          ))}
          <div className="flex flex-col gap-3 pt-4">
            {currentUser ? (
              <button onClick={() => { goToDashboard(); setMobileOpen(false); }} className="border border-white/20 text-white text-sm font-medium py-3 rounded-xl flex items-center justify-center gap-1.5">
                <LayoutDashboard className="w-3.5 h-3.5" /> Mon tableau de bord
              </button>
            ) : (
              <>
                <button onClick={() => { openModal("login"); setMobileOpen(false); }} className="border border-white/20 text-white text-sm font-medium py-3 rounded-xl">Connexion</button>
                <button onClick={() => { openModal("register-artisan"); setMobileOpen(false); }} className="border border-white/20 text-white text-sm font-medium py-3 rounded-xl">Devenir artisan</button>
              </>
            )}
            <button onClick={() => { openModal("post-request"); setMobileOpen(false); }} className="bg-[#b6f022] text-[#242421] text-sm font-black py-3 rounded-xl flex items-center justify-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> J{"'"}ai besoin d{"'"}un artisan
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

// ─── FOOTER ──────────────────────────────────────────────────────────────────

// Seuls ces intitulés du footer correspondent à une vraie page de l'app — les
// autres (services individuels, "À propos", légal...) n'ont pas de page
// dédiée pour l'instant et restent des boutons inertes, inchangé.
const FOOTER_LINK_PAGE: Partial<Record<string, Page>> = {
  "Blog": "blog",
  "Abonnements": "abonnements",
  "Centre d'aide": "aide",
  "FAQ": "aide",
  "Comment ça marche": "home",
};

function Footer({ setPage, openModal }: { setPage: (p: Page) => void; openModal: OpenModal }) {
  const cols = [
    { title: "Services", links: ["Plomberie", "Électricité", "Climatisation", "Peinture", "Jardinage", "Menuiserie", "Nettoyage", "Déménagement"] },
    { title: "BeninArtisan", links: ["À propos de nous", "Comment ça marche", "Abonnements", "Blog", "Presse", "Carrières"] },
    { title: "Support", links: ["Centre d'aide", "FAQ", "Nous contacter", "Signaler un problème", "Devenir artisan", "Espace artisan"] },
    { title: "Légal", links: ["CGU", "Confidentialité", "Cookies", "Mentions légales", "Remboursements"] },
  ];
  return (
    <footer className="bg-[#242421] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12 border-b border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display font-bold text-2xl mb-2">Besoin d{"'"}un artisan maintenant ?</h3>
            <p className="text-white/60">Des milliers d{"'"}artisans vérifiés disponibles au Bénin.</p>
          </div>
          <div className="flex gap-3">
            <a href="/artisans" onClick={(e) => handleNavClick(e, () => setPage("artisans"))} className="bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold px-6 py-3 rounded-xl transition-all">Trouver un artisan</a>
            <button onClick={() => openModal("post-request")} className="border border-white/30 hover:border-[#b6f022] text-white px-6 py-3 rounded-xl transition-all font-medium">Publier une demande</button>
          </div>
        </div>
        <div className="py-14 grid grid-cols-2 md:grid-cols-4 gap-8 border-b border-white/10">
          {cols.map((col) => (
            <div key={col.title}>
              <h4 className="font-display font-bold text-xs uppercase tracking-widest text-[#b6f022] mb-5">{col.title}</h4>
              <ul className="space-y-3">
                {col.links.map((link) => {
                  const targetPage = FOOTER_LINK_PAGE[link];
                  if (targetPage) {
                    return (
                      <li key={link}>
                        <a href={PAGE_TO_PATH[targetPage]} onClick={(e) => handleNavClick(e, () => setPage(targetPage))}
                          className="text-white/55 hover:text-white text-sm transition-colors text-left">{link}</a>
                      </li>
                    );
                  }
                  return (
                    <li key={link}>
                      <button onClick={() => {
                        if (link === "Nous contacter" || link === "Signaler un problème") openModal("support");
                        else if (link === "Devenir artisan") openModal("register-artisan");
                        else if (link === "Espace artisan") openModal("login");
                      }}
                        className="text-white/55 hover:text-white text-sm transition-colors text-left">{link}</button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#b6f022] rounded-lg flex items-center justify-center"><Wrench className="w-4 h-4 text-[#242421]" /></div>
            <span className="font-display font-black text-lg">Benin<span className="text-[#b6f022]">Artisan</span></span>
          </div>
          <p className="text-white/40 text-sm">© 2025 BeninArtisan · Tous droits réservés · Made in Bénin 🇧🇯</p>
          <div className="flex items-center gap-4">
            {[Facebook, Twitter, Instagram, Linkedin, Youtube].map((Icon, i) => (
              <button key={i} className="text-white/40 hover:text-[#b6f022] transition-colors"><Icon className="w-5 h-5" /></button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── HOME SECTIONS ────────────────────────────────────────────────────────────

function HeroSection({ setPage, openModal }: { setPage: (p: Page) => void; openModal: OpenModal }) {
  const [svc, setSvc] = useState("");
  const [city, setCity] = useState("");
  const [interventionType, setInterventionType] = useState("");
  const [urgent, setUrgent] = useState(false);

  const INTERVENTION_TYPES = ["Domicile", "Bureau / entreprise", "Chantier", "En urgence"];
  const QUICK_SERVICES = ["Plomberie", "Électricité", "Peinture", "Climatisation", "Carrelage", "Nettoyage"];

  const floatingCards = [
    { Icon: BadgeCheck, bg: "#b6f022", ic: "#242421", title: "Artisans vérifiés", sub: "Identité & certifications contrôlées", delay: 0.5 },
    { Icon: CreditCard, bg: "#386e69", ic: "#fff", title: "Paiement sécurisé", sub: "Stripe · PayPal · MTN Money", delay: 0.7 },
    { Icon: Shield, bg: "#386f21", ic: "#fff", title: "Admin garante", sub: "Chaque mission est encadrée", delay: 0.9 },
    { Icon: Clock, bg: "#242421", ic: "#b6f022", title: "Urgence ou RDV", sub: "Intervention < 30 min ou planifiée", delay: 1.1 },
  ];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[#1a1a18]">
        <img
          src="https://images.unsplash.com/photo-1688241320695-6ca991df8818?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=1920&q=80"
          alt="Artisan béninois au travail"
          className="w-full h-full object-cover opacity-55"
          style={{ objectPosition: "60% center" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a1a18] via-[#1a1a18]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a18]/45 via-transparent to-transparent" />
        {/* Decorative orbs */}
        <div className="absolute top-32 right-[15%] w-72 h-72 bg-[#b6f022]/6 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-[30%] w-48 h-48 bg-[#386e69]/10 rounded-full blur-2xl" />
      </div>

      {/* Floating trust cards — right side */}
      <div className="absolute top-32 right-6 lg:right-16 hidden md:flex flex-col gap-3 z-10">
        {floatingCards.map(({ Icon, bg, ic, title, sub, delay }, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay, type: "spring", stiffness: 260, damping: 22 }}
            className="flex items-center gap-3 bg-white/8 backdrop-blur-xl border border-white/12 rounded-2xl px-4 py-3 shadow-xl"
            style={{ minWidth: 230 }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: bg }}>
              <Icon className="w-5 h-5" style={{ color: ic }} />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight">{title}</p>
              <p className="text-white/50 text-xs mt-0.5">{sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 lg:pt-40 z-10">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }} className="max-w-2xl xl:max-w-3xl">

          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="inline-flex items-center gap-2.5 bg-[#b6f022]/12 border border-[#b6f022]/30 rounded-full px-4 py-1.5 mb-8">
            <span className="w-2 h-2 bg-[#b6f022] rounded-full animate-pulse shrink-0" />
            <span className="text-[#b6f022] text-sm font-semibold">+2 400 artisans vérifiés disponibles au Bénin</span>
          </motion.div>

          {/* Title */}
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="font-display font-black text-white leading-[1.05] tracking-tight mb-6"
            style={{ fontSize: "clamp(2.4rem, 5.5vw, 4.2rem)" }}>
            Commandez un artisan
            <span className="text-[#b6f022] block">fiable, vérifié</span>
            et encadré.
          </motion.h1>

          {/* Subtitle */}
          <motion.p initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}
            className="text-white/60 text-lg mb-3 max-w-xl leading-relaxed">
            Configurez votre prestation, recevez une estimation claire, choisissez un artisan validé et payez en toute sécurité.
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="text-white/35 text-sm mb-10 max-w-md leading-relaxed">
            Plomberie · Électricité · Peinture · Carrelage · Climatisation · Menuiserie · Maçonnerie · Nettoyage
          </motion.p>

          {/* Search box */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
            className="bg-white rounded-2xl p-2 shadow-2xl max-w-2xl mb-5">
            {/* Row 1 */}
            <div className="flex flex-col sm:flex-row gap-2 mb-2">
              <div className="flex-1 flex items-center gap-3 bg-[#f0f1ec] rounded-xl px-4 py-3">
                <Search className="w-4 h-4 text-[#386f21] shrink-0" />
                <input type="text" placeholder="Service recherché : plombier, peintre..." value={svc} onChange={(e) => setSvc(e.target.value)}
                  className="flex-1 bg-transparent text-[#242421] placeholder-[#242421]/35 text-sm outline-none font-medium" />
              </div>
              <div className="sm:w-44 flex items-center gap-2.5 bg-[#f0f1ec] rounded-xl px-4 py-3">
                <MapPin className="w-4 h-4 text-[#386f21] shrink-0" />
                <input type="text" placeholder="Ville / Quartier..." value={city} onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-transparent text-[#242421] placeholder-[#242421]/35 text-sm outline-none font-medium" />
              </div>
            </div>
            {/* Row 2 */}
            <div className="flex flex-col sm:flex-row gap-2 mb-2">
              <div className="flex-1 flex items-center gap-2 bg-[#f0f1ec] rounded-xl px-4 py-2.5">
                <Package className="w-4 h-4 text-[#386f21] shrink-0" />
                <select value={interventionType} onChange={(e) => setInterventionType(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-[#242421] outline-none font-medium">
                  <option value="">Type d{"'"}intervention...</option>
                  {INTERVENTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <button onClick={() => openModal("post-request")}
                className="bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black text-sm px-7 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-2">
                <Search className="w-4 h-4" /> Trouver un artisan
              </button>
            </div>
            {/* Chips row */}
            <div className="flex flex-wrap items-center gap-2 px-2 pt-1 pb-0.5">
              <label className="flex items-center gap-1.5 cursor-pointer shrink-0">
                <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} className="w-3.5 h-3.5 rounded accent-[#b6f022]" />
                <span className="text-xs text-[#242421]/55 flex items-center gap-1 font-medium"><Zap className="w-3 h-3 text-[#e2e221]" /> Urgence aujourd{"'"}hui</span>
              </label>
              <span className="text-[#242421]/15">|</span>
              {QUICK_SERVICES.map((s) => (
                <button key={s} onClick={() => setSvc(s)}
                  className="text-[11px] font-semibold text-[#386f21] hover:text-[#242421] bg-[#b6f022]/10 hover:bg-[#b6f022]/30 px-2.5 py-1 rounded-full transition-all">
                  {s}
                </button>
              ))}
            </div>
          </motion.div>

          {/* CTAs */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
            className="flex flex-wrap gap-3 mb-10">
            <button onClick={() => openModal("post-request")}
              className="bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black px-7 py-3.5 rounded-xl transition-all text-sm shadow-lg shadow-[#b6f022]/20 flex items-center gap-2">
              <Zap className="w-4 h-4" /> J{"'"}ai besoin d{"'"}un artisan
            </button>
            <a href="/services" onClick={(e) => handleNavClick(e, () => setPage("services"))}
              className="border border-white/25 hover:border-[#b6f022]/50 text-white/80 hover:text-white font-semibold px-7 py-3.5 rounded-xl transition-all text-sm backdrop-blur-sm flex items-center gap-2">
              Explorer les services <ChevronRight className="w-4 h-4" />
            </a>
          </motion.div>

          {/* Stats bar */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.85 }}
            className="flex flex-wrap items-center gap-8 pt-8 border-t border-white/10">
            {[
              { val: "2 400+", label: "Artisans vérifiés" },
              { val: "18 000+", label: "Missions réalisées" },
              { val: "4.8/5", label: "Note moyenne" },
              { val: "< 30 min", label: "Réponse urgente" },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-display font-black text-[#b6f022]" style={{ fontSize: "1.2rem" }}>{s.val}</p>
                <p className="text-white/45 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function HowItWorksSection({ openModal }: { openModal: OpenModal }) {
  const steps = [
    {
      num: "01",
      col: "#b6f022",
      colText: "#242421",
      Icon: Search,
      title: "Décrivez votre besoin",
      tagline: "Service, lieu, urgence — 2 minutes suffisent.",
      img: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
      imgAlt: "Électricien africain au travail",
    },
    {
      num: "02",
      col: "#386e69",
      colText: "#fff",
      Icon: Shield,
      title: "Nous validons et proposons",
      tagline: "Artisans certifiés sélectionnés sous 15 min.",
      img: "https://images.unsplash.com/photo-1773844389459-110d2b5e18e2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
      imgAlt: "Professionnels africains en casques de sécurité",
    },
    {
      num: "03",
      col: "#386f21",
      colText: "#fff",
      Icon: CheckCircle,
      title: "Choisissez et payez",
      tagline: "Suivi en temps réel, paiement sécurisé.",
      img: "https://images.unsplash.com/photo-1697383904932-94304530a3dd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=800&q=80",
      imgAlt: "Femme africaine avec téléphone mobile",
    },
  ];

  return (
    <section className="py-20 lg:py-28 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-[#6db916] font-bold text-sm uppercase tracking-widest mb-3">Simple &amp; transparent</p>
          <h2 className="font-display font-black text-3xl md:text-5xl text-[#242421] mb-4">Comment ça marche ?</h2>
          <p className="text-[#5a5a57] text-base max-w-xl mx-auto leading-relaxed">
            Une plateforme encadrée, sécurisée et garantie — pas un simple annuaire.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7">
          {steps.map(({ num, col, colText, Icon, title, tagline, img, imgAlt }, i) => (
            <motion.div key={num} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.13 }}
              className="group rounded-3xl overflow-hidden border border-[#e9eae5] hover:border-[#b6f022]/40 hover:shadow-xl transition-all duration-300 bg-white">

              {/* Image — visible, light gradient only at bottom */}
              <div className="relative aspect-[16/9] overflow-hidden">
                <img
                  src={img}
                  alt={imgAlt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {/* Subtle bottom gradient — only for step badge readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#242421]/55 via-transparent to-transparent" />
                {/* Step badge bottom-left */}
                <div className="absolute bottom-4 left-4 flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: col }}>
                    <Icon className="w-4 h-4" style={{ color: colText }} />
                  </div>
                  <span className="font-display font-black text-white text-sm tracking-wide">Étape {num}</span>
                </div>
              </div>

              {/* Text block — short and punchy */}
              <div className="px-6 py-5">
                <h3 className="font-display font-bold text-lg text-[#242421] mb-1.5 leading-tight">{title}</h3>
                <p className="text-[#5a5a57] text-sm leading-relaxed">{tagline}</p>
              </div>
            </motion.div>
          ))}
        </div>


        {/* CTA row */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button onClick={() => openModal("post-request")}
            className="bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black px-8 py-4 rounded-xl transition-all text-sm inline-flex items-center gap-2 shadow-lg shadow-[#b6f022]/20">
            <Zap className="w-4 h-4" /> Faire ma première demande
          </button>
          <div className="text-[#5a5a57] text-sm flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#386f21]" />
            Aucun paiement avant votre validation
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ServiceCategoriesSection({ setPage, setServiceCategoryId }: { setPage: (p: Page) => void; setServiceCategoryId: (id: string | null) => void }) {
  const { data, loading, error, refetch: retry } = useFetch(() => categoriesApi.list(), []);
  const categories: Category[] = (data?.data || []).slice(0, 6);
  return (
    <section className="py-20 lg:py-28 bg-[#e9eae5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-[#6db916] font-bold text-sm uppercase tracking-widest mb-3">Nos expertises</p>
            <h2 className="font-display font-black text-3xl md:text-5xl text-[#242421]">Catégories de services</h2>
          </div>
          <a href="/services" onClick={(e) => handleNavClick(e, () => { setServiceCategoryId(null); setPage("services"); })} className="text-[#386f21] hover:text-[#6db916] font-semibold text-sm flex items-center gap-1.5 transition-colors">Voir tous les services <ChevronRight className="w-4 h-4" /></a>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:gap-5">
            {[...Array(6)].map((_, i) => <div key={i} className="rounded-2xl aspect-[4/3] bg-[#d0d1cc] animate-pulse" />)}
          </div>
        ) : error ? (
          <ErrorState error={error} label="Impossible de charger les catégories." onRetry={retry} />
        ) : categories.length === 0 ? (
          <EmptyState icon={Layers} title="Aucune catégorie" description="Les catégories seront disponibles prochainement." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:gap-5">
            {categories.map((cat, i) => {
              const CatIcon = resolveCategoryIcon(cat.icone);
              return (
              <motion.a key={cat.id_categorie} href={`/services?categorie=${encodeURIComponent(String(cat.id_categorie))}`} onClick={(e) => handleNavClick(e, () => { setServiceCategoryId(String(cat.id_categorie)); setPage("services"); })} initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="relative group overflow-hidden rounded-2xl aspect-[4/3] bg-[#242421] text-left block">
                {cat.illustration
                  ? <img src={cat.illustration} alt={cat.nom} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500" />
                  : <div className="absolute inset-0 bg-gradient-to-br from-[#386f21]/60 to-[#242421]" />}
                <div className="absolute inset-0 bg-gradient-to-t from-[#242421]/85 via-[#242421]/15 to-transparent" />
                <div className="absolute inset-0 p-5 flex flex-col justify-between">
                  <div className="w-10 h-10 bg-[#b6f022] rounded-xl flex items-center justify-center opacity-90 group-hover:scale-110 transition-all">
                    <CatIcon className="w-5 h-5 text-[#242421]" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-white text-base lg:text-lg mb-1">{cat.nom}</h3>
                    {cat.description && <p className="text-white/60 text-xs line-clamp-1">{cat.description}</p>}
                  </div>
                </div>
                <div className="absolute inset-0 border-2 border-[#b6f022]/0 group-hover:border-[#b6f022]/40 rounded-2xl transition-all duration-300" />
              </motion.a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function PopularArtisansSection({ setPage, setProfileId }: { setPage: (p: Page) => void; setProfileId: (id: string) => void }) {
  const { data, loading, error, refetch: retry } = useFetch(() => artisansApi.list(), []);
  const artisans: PublicArtisan[] = (data?.data || []).slice(0, 4);
  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-[#6db916] font-bold text-sm uppercase tracking-widest mb-3">Les meilleurs</p>
            <h2 className="font-display font-black text-3xl md:text-5xl text-[#242421]">Artisans populaires</h2>
            <p className="text-[#5a5a57] mt-3 text-lg">Sélectionnés pour leur excellence et leurs avis clients.</p>
          </div>
          <a href="/artisans" onClick={(e) => handleNavClick(e, () => setPage("artisans"))} className="text-[#386f21] hover:text-[#6db916] font-semibold text-sm flex items-center gap-1.5 transition-colors">Voir tous les artisans <ChevronRight className="w-4 h-4" /></a>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => <div key={i} className="h-72 rounded-2xl bg-[#e9eae5] animate-pulse" />)}
          </div>
        ) : error ? (
          <ErrorState error={error} label="Impossible de charger les artisans." onRetry={retry} />
        ) : artisans.length === 0 ? (
          <EmptyState icon={Users} title="Aucun artisan" description="Les artisans seront bientôt disponibles." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {artisans.map((a, i) => (
              <motion.a key={a.id} href={`/artisans/${a.id}`} onClick={(e) => handleNavClick(e, () => { setProfileId(a.id); setPage("profile"); })}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="bg-white border border-[#e9eae5] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left group block">
                <div className="relative h-44 bg-[#e9eae5] overflow-hidden">
                  {a.photo
                    ? <img src={a.photo} alt={`${a.prenom} ${a.nom}`} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                    : <div className="w-full h-full flex items-center justify-center"><User className="w-12 h-12 text-[#5a5a57]/40" /></div>}
                </div>
                <div className="p-4">
                  <p className="font-bold text-[#242421] text-sm truncate">{a.prenom} {a.nom}</p>
                  {a.categories?.[0] && <p className="text-[#386f21] text-xs font-semibold mt-0.5">{a.categories[0].nom}</p>}
                  {a.ville && <p className="text-[#5a5a57] text-xs flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3 shrink-0" />{a.ville}</p>}
                  {a.note_moyenne && (
                    <div className="flex items-center gap-1.5 mt-2">
                      <Star className="w-3.5 h-3.5 fill-[#e2e221] text-[#e2e221] shrink-0" />
                      <span className="font-bold text-[#242421] text-xs">{parseFloat(a.note_moyenne).toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </motion.a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function StatsSection() {
  const stats = [
    { val: "2 400+", label: "Artisans inscrits", Icon: Users },
    { val: "18 000+", label: "Missions réalisées", Icon: CheckCircle },
    { val: "4.8 / 5", label: "Note moyenne", Icon: Star },
    { val: "< 30 min", label: "Réponse urgente", Icon: Clock },
    { val: "12", label: "Villes couvertes", Icon: MapIcon },
    { val: "98%", label: "Satisfaction client", Icon: ThumbsUp },
  ];
  return (
    <section className="py-20 lg:py-28 bg-[#242421] relative overflow-hidden">
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#b6f022] rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-[#386e69] rounded-full blur-2xl" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-14">
          <p className="text-[#b6f022] font-bold text-sm uppercase tracking-widest mb-3">En chiffres</p>
          <h2 className="font-display font-black text-3xl md:text-5xl text-white">La confiance, ça se mesure</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {stats.map(({ val, label, Icon }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="text-center group">
              <div className="w-12 h-12 bg-[#b6f022]/10 border border-[#b6f022]/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-[#b6f022]/20 transition-colors">
                <Icon className="w-6 h-6 text-[#b6f022]" />
              </div>
              <p className="font-display font-black text-2xl md:text-3xl text-[#b6f022] mb-1">{val}</p>
              <p className="text-white/50 text-xs leading-tight">{label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection({ openModal }: { openModal: OpenModal }) {
  const [active, setActive] = useState(0);
  return (
    <section className="py-20 lg:py-28 bg-[#e9eae5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-[#6db916] font-bold text-sm uppercase tracking-widest mb-3">Témoignages</p>
          <h2 className="font-display font-black text-3xl md:text-5xl text-[#242421]">Ce que disent nos clients</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}
              onClick={() => setActive(i)}
              className={`bg-white rounded-3xl p-8 relative border-2 transition-all duration-300 cursor-pointer ${active === i ? "border-[#b6f022] shadow-xl" : "border-transparent shadow-sm hover:shadow-md"}`}>
              <Quote className="w-10 h-10 text-[#b6f022] mb-5 opacity-60" />
              <p className="text-[#242421]/80 leading-relaxed mb-6 text-[0.95rem]">{t.text}</p>
              <div className="flex items-center gap-3 pt-5 border-t border-[#e9eae5]">
                <div className="w-11 h-11 rounded-full bg-[#e9eae5] overflow-hidden shrink-0">
                  <img src={t.img} alt={t.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#242421] text-sm truncate">{t.name}</p>
                  <div className="flex items-center gap-2">
                    <StarRating rating={t.rating} size={12} />
                    <span className="text-[#5a5a57] text-xs">{t.service} · {t.date}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="flex justify-center gap-2 mt-8">
          {TESTIMONIALS.map((_, i) => (
            <button key={i} onClick={() => setActive(i)} className={`rounded-full transition-all duration-300 ${active === i ? "w-8 h-2.5 bg-[#b6f022]" : "w-2.5 h-2.5 bg-[#242421]/20 hover:bg-[#242421]/40"}`} />
          ))}
        </div>
        <div className="text-center mt-10">
          <button onClick={() => openModal("post-request")} className="border-2 border-[#242421]/15 hover:border-[#b6f022] text-[#242421] hover:text-[#386f21] font-semibold px-6 py-3 rounded-xl transition-all text-sm inline-flex items-center gap-2">
            <Star className="w-4 h-4 fill-[#e2e221] text-[#e2e221]" /> Laisser un avis
          </button>
        </div>
      </div>
    </section>
  );
}

function BecomeArtisanSection({ openModal }: { openModal: OpenModal }) {
  const perks = [
    { Icon: TrendingUp, title: "Augmentez vos revenus", desc: "Accédez à des milliers de clients dans votre zone et développez votre activité." },
    { Icon: Calendar, title: "Gérez vos disponibilités", desc: "Définissez vos horaires, acceptez ou refusez des demandes selon vos préférences." },
    { Icon: Shield, title: "Paiement garanti", desc: "Sécurité totale des transactions. Recevez vos paiements rapidement et en toute confiance." },
    { Icon: Award, title: "Valorisez votre expertise", desc: "Profil professionnel, badges de certification et mise en avant des meilleures notes." },
  ];
  return (
    <section className="py-20 lg:py-28 bg-[#242421] relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none select-none">
        <img src="https://images.unsplash.com/photo-1729006186028-defa9bb2bbcb?w=1920&h=800&fit=crop&auto=format" alt="" className="w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#242421] via-[#242421]/90 to-[#386e69]/30" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <p className="text-[#b6f022] font-bold text-sm uppercase tracking-widest mb-4">Rejoignez notre réseau</p>
            <h2 className="font-display font-black text-3xl md:text-5xl text-white mb-6 leading-[1.1]">Devenez artisan<span className="text-[#b6f022] block">BeninArtisan</span></h2>
            <p className="text-white/60 text-lg mb-8 leading-relaxed">Inscrivez-vous gratuitement et rejoignez notre réseau de plus de 2 400 artisans professionnels. Développez votre clientèle et augmentez vos revenus.</p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => openModal("register-artisan")} className="bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-bold px-8 py-4 rounded-xl transition-all inline-flex items-center gap-2">
                Créer mon profil artisan <ArrowRight className="w-4 h-4" />
              </button>
              <button className="border border-white/30 hover:border-[#b6f022]/60 text-white font-medium px-8 py-4 rounded-xl transition-all inline-flex items-center gap-2">
                <Play className="w-4 h-4" /> En savoir plus
              </button>
            </div>
          </motion.div>
          <div className="grid grid-cols-2 gap-4">
            {perks.map(({ Icon, title, desc }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-white/6 border border-white/10 rounded-2xl p-5 hover:bg-white/10 hover:border-[#b6f022]/30 transition-all duration-300 group">
                <div className="w-10 h-10 bg-[#b6f022]/15 rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#b6f022]/25 transition-colors">
                  <Icon className="w-5 h-5 text-[#b6f022]" />
                </div>
                <h3 className="font-bold text-white text-sm mb-2">{title}</h3>
                <p className="text-white/45 text-xs leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FAQSection({ openModal }: { openModal: OpenModal }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-[#6db916] font-bold text-sm uppercase tracking-widest mb-3">Vos questions</p>
          <h2 className="font-display font-black text-3xl md:text-5xl text-[#242421] mb-4">Questions fréquentes</h2>
          <p className="text-[#5a5a57] text-lg">Vous ne trouvez pas la réponse ? Contactez notre support.</p>
        </div>
        <div className="space-y-3">
          {FAQ_DATA.map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
              className={`border rounded-2xl overflow-hidden transition-all duration-200 ${open === i ? "border-[#b6f022] bg-[#b6f022]/5" : "border-[#242421]/10 bg-white hover:border-[#242421]/25"}`}>
              <button className="w-full flex items-center justify-between p-6 text-left gap-4" onClick={() => setOpen(open === i ? null : i)}>
                <span className={`font-semibold text-sm md:text-base ${open === i ? "text-[#242421]" : "text-[#242421]/80"}`}>{item.q}</span>
                <ChevronDown className={`w-5 h-5 text-[#386f21] shrink-0 transition-transform duration-300 ${open === i ? "rotate-180" : ""}`} />
              </button>
              {open === i && <div className="px-6 pb-6 -mt-2"><p className="text-[#5a5a57] leading-relaxed text-sm">{item.a}</p></div>}
            </motion.div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <p className="text-[#5a5a57] mb-4">Vous avez d{"'"}autres questions ?</p>
          <button onClick={() => openModal("support")} className="border-2 border-[#242421] hover:bg-[#242421] text-[#242421] hover:text-white font-bold px-8 py-3.5 rounded-xl transition-all inline-flex items-center gap-2">
            <MessageSquare className="w-4 h-4" /> Contacter le support
          </button>
        </div>
      </div>
    </section>
  );
}

function BlogSection({ setPage }: { setPage: (p: Page) => void }) {
  const { data, loading } = useFetch(() => blogApi.list(), []);
  const posts: BlogPost[] = (data?.data || []).slice(0, 3);
  return (
    <section className="py-20 lg:py-28 bg-[#e9eae5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-[#6db916] font-bold text-sm uppercase tracking-widest mb-3">Actualités</p>
            <h2 className="font-display font-black text-3xl md:text-5xl text-[#242421]">Notre blog</h2>
          </div>
          <a href="/blog" onClick={(e) => handleNavClick(e, () => setPage("blog"))} className="text-[#386f21] hover:text-[#6db916] font-semibold text-sm flex items-center gap-1.5 transition-colors">Voir tous les articles <ChevronRight className="w-4 h-4" /></a>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <div key={i} className="rounded-2xl bg-white h-80 animate-pulse" />)}
          </div>
        ) : posts.length === 0 ? (
          <EmptyState icon={Newspaper} title="Aucun article" description="Les articles du blog seront publiés prochainement." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.map((post, i) => {
              const img = post.image_couverture || post.image;
              const excerpt = post.extrait || post.contenu?.slice(0, 120);
              return (
                <motion.a key={post.id} href="/blog" onClick={(e) => handleNavClick(e, () => setPage("blog"))} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer block">
                  <div className="aspect-[16/10] bg-[#e9eae5] overflow-hidden">
                    {img
                      ? <img src={img} alt={post.titre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      : <div className="w-full h-full flex items-center justify-center"><Newspaper className="w-10 h-10 text-[#5a5a57]/30" /></div>}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      {post.categorie && <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#b6f022]/20 text-[#386f21]">{post.categorie}</span>}
                      <span className="text-[#5a5a57] text-xs">{(post.published_at || post.created_at).slice(0, 10)}</span>
                    </div>
                    <h3 className="font-display font-bold text-[#242421] text-lg mb-3 leading-snug group-hover:text-[#386f21] transition-colors">{post.titre}</h3>
                    {excerpt && <p className="text-[#5a5a57] text-sm leading-relaxed mb-5 line-clamp-2">{excerpt}</p>}
                    <span className="text-[#386f21] font-semibold text-sm inline-flex items-center gap-1 group-hover:gap-2 transition-all">Lire l{"'"}article <ChevronRight className="w-4 h-4" /></span>
                  </div>
                </motion.a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── SUBSCRIPTION SECTION ─────────────────────────────────────────────────────

function SubscriptionSection({ openModal }: { openModal: OpenModal }) {
  const plans = [
    {
      id: "free", name: "Free", price: "0", period: "Gratuit",
      col: "#e9eae5", colText: "#242421", btnBg: "#242421", btnText: "#b6f022",
      tagline: "Pour tester la plateforme",
      features: [
        { text: "Publier une demande", ok: true },
        { text: "Recevoir des devis d'artisans", ok: true },
        { text: "Messagerie après engagement", ok: true },
        { text: "Paiement sécurisé via la plateforme", ok: true },
        { text: "Contacter directement un artisan", ok: false },
        { text: "Accès aux artisans Premium", ok: false },
        { text: "Support prioritaire", ok: false },
        { text: "Historique et rapports de missions", ok: false },
      ]
    },
    {
      id: "premium", name: "Premium", price: "4 900", period: "/ mois",
      col: "#b6f022", colText: "#242421", btnBg: "#386f21", btnText: "#fff",
      tagline: "Pour particuliers et PME actives",
      badge: "Recommandé",
      features: [
        { text: "Tout le plan Free", ok: true },
        { text: "Soliciter directement un artisan validé", ok: true },
        { text: "Artisans Premium (certifiés + notés 4.8+)", ok: true },
        { text: "Support prioritaire 7j/7", ok: true },
        { text: "Historique complet de missions", ok: true },
        { text: "Factures et rapports PDF", ok: true },
        { text: "Plusieurs adresses / sites", ok: true },
        { text: "Gestionnaire de compte dédié", ok: true },
      ]
    },
    {
      id: "entreprise", name: "Entreprise", price: "Sur devis", period: "",
      col: "#242421", colText: "#e9eae5", btnBg: "#b6f022", btnText: "#242421",
      tagline: "Pour sociétés et grands comptes",
      features: [
        { text: "Tout le plan Premium", ok: true },
        { text: "Équipe dédiée de gestionnaires", ok: true },
        { text: "Contrats cadre artisans attitrés", ok: true },
        { text: "Tableau de bord multi-sites", ok: true },
        { text: "API et intégrations ERP", ok: true },
        { text: "SLA garantis sur interventions", ok: true },
        { text: "Formation et onboarding équipe", ok: true },
        { text: "Facturation mensuelle consolidée", ok: true },
      ]
    },
  ];

  return (
    <section className="py-20 lg:py-28 bg-[#e9eae5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-[#6db916] font-bold text-sm uppercase tracking-widest mb-3">Abonnements</p>
          <h2 className="font-display font-black text-3xl md:text-5xl text-[#242421] mb-4">Choisissez votre formule</h2>
          <p className="text-[#5a5a57] text-lg max-w-2xl mx-auto">
            Accès libre pour tester, formule Premium pour aller plus loin. Toutes les missions restent encadrées et sécurisées par Benin Artisan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div key={plan.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`rounded-3xl overflow-hidden border-2 transition-all duration-300 ${plan.id === "premium" ? "border-[#b6f022] shadow-2xl shadow-[#b6f022]/15 scale-105" : "border-transparent shadow-sm hover:shadow-md"}`}>
              {/* Header */}
              <div className="px-8 pt-8 pb-6 relative" style={{ backgroundColor: plan.col }}>
                {plan.badge && (
                  <div className="absolute top-5 right-5 bg-[#386f21] text-white text-xs font-black px-3 py-1 rounded-full">
                    {plan.badge}
                  </div>
                )}
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: plan.colText, opacity: 0.5 }}>{plan.tagline}</p>
                <h3 className="font-display font-black text-2xl mb-4" style={{ color: plan.colText }}>{plan.name}</h3>
                <div className="flex items-end gap-1">
                  <span className="font-display font-black text-4xl" style={{ color: plan.colText }}>{plan.price}</span>
                  {plan.period && <span className="text-sm font-medium mb-1" style={{ color: plan.colText, opacity: 0.6 }}>{plan.period}</span>}
                </div>
              </div>
              {/* Features */}
              <div className="bg-white px-8 py-6 flex flex-col flex-1">
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f.text} className={`flex items-start gap-3 text-sm ${f.ok ? "text-[#242421]" : "text-[#242421]/30"}`}>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${f.ok ? "bg-[#b6f022]" : "bg-[#e9eae5]"}`}>
                        {f.ok ? <Check className="w-3 h-3 text-[#242421]" /> : <X className="w-3 h-3 text-[#242421]/30" />}
                      </div>
                      {f.text}
                    </li>
                  ))}
                </ul>
                <button onClick={() => openModal(plan.id === "free" ? "register-client" : "register-client")}
                  className="w-full py-3.5 rounded-xl font-black text-sm transition-all hover:opacity-90 active:scale-95"
                  style={{ backgroundColor: plan.btnBg, color: plan.btnText }}>
                  {plan.id === "free" ? "Commencer gratuitement" : plan.id === "premium" ? "Choisir Premium" : "Nous contacter"}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Note de bas */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-12 text-center">
          <div className="inline-flex items-center gap-3 bg-white rounded-2xl px-6 py-4 shadow-sm border border-[#242421]/5">
            <Shield className="w-5 h-5 text-[#386f21] shrink-0" />
            <p className="text-sm text-[#5a5a57]">
              <strong className="text-[#242421]">Paiement sécurisé dans tous les plans.</strong> Benin Artisan est tiers de confiance — aucun argent ne part directement à l{"'"}artisan avant votre validation.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── GRANDS TRAVAUX SECTION ───────────────────────────────────────────────────

function GrandsTravauxSection({ openModal }: { openModal: OpenModal }) {
  const projects: { Icon: React.ElementType; title: string; desc: string; tags: string[] }[] = [
    { Icon: Hammer, title: "Rénovation complète", desc: "Cuisine, salle de bain, salon — réfection totale de votre espace de vie avec coordination complète des corps de métier.", tags: ["Maçonnerie", "Carrelage", "Peinture", "Électricité"] },
    { Icon: Home, title: "Construction neuve", desc: "Accompagnement de A à Z pour votre projet de construction : fondations, gros œuvre, second œuvre, finitions.", tags: ["Gros œuvre", "Charpente", "Menuiserie", "Finitions"] },
    { Icon: Briefcase, title: "Aménagement de bureau", desc: "Transformation d'espaces professionnels : open space, salles de réunion, accueil, partitions et réseau informatique.", tags: ["Cloisons", "Électricité", "Peinture", "Réseau"] },
    { Icon: Building2, title: "Local commercial", desc: "Réfection ou création de boutiques, restaurants, showrooms avec respect des normes ERP et d'accessibilité.", tags: ["Façade", "Signalétique", "Climatisation", "Sécurité"] },
  ];

  return (
    <section className="py-20 lg:py-28 bg-[#242421] relative overflow-hidden">
      <div className="absolute inset-0 opacity-8 pointer-events-none">
        <img src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1920&h=600&fit=crop&auto=format" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#242421]/85" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div>
            <p className="text-[#b6f022] font-bold text-sm uppercase tracking-widest mb-3">Projets d{"'"}envergure</p>
            <h2 className="font-display font-black text-3xl md:text-5xl text-white mb-4 leading-tight">
              Grands travaux &<br className="hidden sm:block" /> Rénovations
            </h2>
            <p className="text-white/55 text-lg max-w-xl">
              Pour vos projets complexes, notre assistant de projet vous accompagne : devis groupé, coordination des artisans, suivi de chantier.
            </p>
          </div>
          <button onClick={() => openModal("post-request")}
            className="bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black px-8 py-4 rounded-xl transition-all text-sm inline-flex items-center gap-2 shrink-0 self-start lg:self-auto">
            <Sparkles className="w-4 h-4" /> Décrire mon projet
          </button>
        </div>

        {/* Project cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-12">
          {projects.map((proj, i) => (
            <motion.div key={proj.title} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="bg-white/6 border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-[#b6f022]/30 transition-all duration-300 group cursor-pointer"
              onClick={() => openModal("post-request")}>
              <div className="flex items-start gap-4 mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#b6f022]/15 flex items-center justify-center shrink-0">
                  <proj.Icon className="w-5 h-5 text-[#b6f022]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-white text-lg mb-1 group-hover:text-[#b6f022] transition-colors">{proj.title}</h3>
                  <p className="text-white/45 text-sm leading-relaxed">{proj.desc}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-[#b6f022] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="flex flex-wrap gap-2">
                {proj.tags.map((tag) => (
                  <span key={tag} className="text-xs font-semibold text-white/50 bg-white/8 border border-white/12 px-2.5 py-1 rounded-full">{tag}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Process steps */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
          <p className="text-[#b6f022] font-bold text-xs uppercase tracking-widest mb-5">Notre accompagnement grands travaux</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {[
              { n: "01", t: "Analyse du projet", d: "Visite et estimation gratuite" },
              { n: "02", t: "Devis groupé", d: "Tous corps de métier inclus" },
              { n: "03", t: "Coordination", d: "Chef de projet dédié" },
              { n: "04", t: "Livraison garantie", d: "Réception et retouches" },
            ].map((s) => (
              <div key={s.n} className="text-center">
                <div className="w-10 h-10 bg-[#b6f022]/15 border border-[#b6f022]/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <span className="text-[#b6f022] font-black text-xs">{s.n}</span>
                </div>
                <p className="text-white font-semibold text-sm mb-1">{s.t}</p>
                <p className="text-white/40 text-xs">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────

function HomePage({ setPage, setProfileId, setServiceCategoryId, openModal }: { setPage: (p: Page) => void; setProfileId: (id: string) => void; setServiceCategoryId: (id: string | null) => void; openModal: OpenModal }) {
  return (
    <>
      <HeroSection setPage={setPage} openModal={openModal} />
      <HowItWorksSection openModal={openModal} />
      <ServiceCategoriesSection setPage={setPage} setServiceCategoryId={setServiceCategoryId} />
      <PopularArtisansSection setPage={setPage} setProfileId={setProfileId} />
      <StatsSection />
      <SubscriptionSection openModal={openModal} />
      <TestimonialsSection openModal={openModal} />
      <GrandsTravauxSection openModal={openModal} />
      <BecomeArtisanSection openModal={openModal} />
      <FAQSection openModal={openModal} />
      <BlogSection setPage={setPage} />
    </>
  );
}

// ─── SERVICES PAGE ────────────────────────────────────────────────────────────

function ServicesPage({ setPage, initialCategoryId, openModal }: { setPage: (p: Page) => void; initialCategoryId?: string | null; openModal: OpenModal }) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"catalogue" | "grands-travaux">("catalogue");
  const [activeCatId, setActiveCatId] = useState<string | null>(initialCategoryId ?? null);
  const [expandedCatId, setExpandedCatId] = useState<string | null>(initialCategoryId ?? null);
  const [filterUrgent, setFilterUrgent] = useState(false);
  const [filterVille, setFilterVille] = useState("");
  const [selectedPrestationIds, setSelectedPrestationIds] = useState<string[]>([]);

  const VILLES_FILTER = ["Cotonou", "Porto-Novo", "Abomey-Calavi", "Parakou", "Ouidah"];

  // GET /categories renvoie déjà chaque prestation imbriquée dans sa catégorie
  // (voir Category.prestations dans api.ts) — pas besoin d'un second appel ni
  // d'un regroupement manuel, ce qui évitait un bug : les prestations de
  // GET /prestations exposent `id_categorie` en clé plate, pas un objet
  // `categorie.id_categorie` imbriqué comme le code précédent le supposait.
  const { data: catsRes, loading: catsLoading, error: prestError, refetch: prestRetry } = useFetch(() => categoriesApi.list(), []);

  const categories: Category[] = catsRes?.data || [];
  const prestations: Prestation[] = categories.flatMap((c) => c.prestations ?? []);

  const prestationsByCategory: Record<string, Prestation[]> = {};
  categories.forEach((cat) => {
    prestationsByCategory[String(cat.id_categorie)] = cat.prestations ?? [];
  });

  // Normalise (minuscules + accents retirés) pour que la recherche trouve
  // "electricite" aussi bien que "Électricité", et ignore les espaces
  // superflus tapés par erreur — sans ça beaucoup de recherches légitimes ne
  // remontaient aucun résultat.
  const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const searchQuery = normalize(search);

  const filteredCategories = categories.filter((cat) => {
    const catId = String(cat.id_categorie);
    const catPrests = prestationsByCategory[catId] || [];
    const matchSearch = searchQuery === "" ||
      normalize(cat.nom).includes(searchQuery) ||
      (cat.description && normalize(cat.description).includes(searchQuery)) ||
      catPrests.some((p) => normalize(p.nom).includes(searchQuery));
    const matchCat = activeCatId === null || catId === activeCatId;
    return matchSearch && matchCat;
  });

  const togglePrestation = (id: string) => {
    setSelectedPrestationIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const activeCatData = categories.find((c) => String(c.id_categorie) === activeCatId);
  const TARIF_LABEL: Record<string, string> = { unitaire: "Tarif à l'intervention", surface: "Tarif au m²", sur_devis: "Prix sur devis", distance: "Tarif à la distance" };

  // Le configurateur "J'ai besoin d'un artisan" ne gère qu'une seule
  // catégorie/prestation à la fois : si les prestations cochées dans le
  // panier appartiennent à une seule catégorie, on la pré-remplit ; sinon on
  // ouvre le configurateur sans présélection plutôt que de deviner.
  const openConfigurator = () => {
    const catIdsWithSelection = new Set(
      categories.filter((c) => (c.prestations ?? []).some((p) => selectedPrestationIds.includes(p.id_prestation))).map((c) => c.id_categorie)
    );
    if (catIdsWithSelection.size === 1) {
      const catId = Array.from(catIdsWithSelection)[0];
      openModal("post-request", { prefillCategoryId: catId, prefillPrestationIds: selectedPrestationIds });
    } else {
      openModal("post-request");
    }
  };

  return (
    <div className="min-h-screen bg-[#e9eae5] pt-20 lg:pt-24">
      {/* ── HERO BANNER ── */}
      <div className="bg-[#242421] relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <img src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1920&h=400&fit=crop&auto=format" alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#242421]/80" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-[#b6f022] font-bold text-sm uppercase tracking-widest mb-3">Catalogue de prestations</p>
            <h1 className="font-display font-black text-3xl md:text-5xl text-white mb-3">Commandez une prestation</h1>
            <p className="text-white/55 text-base max-w-xl mb-8">
              {catsLoading ? "Chargement..." : `${categories.length} catégories · ${prestations.length} prestations disponibles`}
            </p>
            {/* Search + filter row */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-3xl">
              <div className="flex-1 flex items-center gap-3 bg-white/10 border border-white/20 rounded-xl px-4 py-3 focus-within:border-[#b6f022]/60 transition-colors">
                <Search className="w-4 h-4 text-[#b6f022]/60 shrink-0" />
                <input type="text" placeholder="Rechercher une prestation : poser prise, réparer fuite, taille haie..." value={search} onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 bg-transparent text-white placeholder-white/35 text-sm outline-none" />
              </div>
              <select value={filterVille} onChange={(e) => setFilterVille(e.target.value)}
                className="bg-white/10 border border-white/20 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#b6f022]/60 sm:w-44">
                <option value="" className="bg-[#242421]">Toutes les villes</option>
                {VILLES_FILTER.map((v) => <option key={v} value={v} className="bg-[#242421]">{v}</option>)}
              </select>
              <label className="flex items-center gap-2.5 bg-white/8 border border-white/15 rounded-xl px-4 py-3 cursor-pointer hover:border-[#b6f022]/40 transition-colors">
                <input type="checkbox" checked={filterUrgent} onChange={(e) => setFilterUrgent(e.target.checked)} className="w-4 h-4 rounded accent-[#b6f022]" />
                <Zap className="w-4 h-4 text-[#e2e221]" />
                <span className="text-white/70 text-sm font-medium whitespace-nowrap">Urgence</span>
              </label>
            </div>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-2 mt-8">
            {[
              { id: "catalogue", label: "Prestations standardisées", Icon: Package },
              { id: "grands-travaux", label: "Grands travaux & Rénovation", Icon: Hammer },
            ].map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setActiveTab(id as "catalogue" | "grands-travaux")}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === id ? "bg-[#b6f022] text-[#242421]" : "border border-white/20 text-white/60 hover:text-white hover:border-white/40"}`}>
                <Icon className="w-4 h-4" />{label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── CATALOGUE TAB ── */}
      {activeTab === "catalogue" && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* ── Sidebar categories ── */}
            <aside className="lg:w-64 shrink-0">
              <div className="bg-white rounded-2xl shadow-sm border border-[#242421]/5 sticky top-24 overflow-hidden">
                <div className="px-5 py-4 border-b border-[#e9eae5] flex items-center justify-between">
                  <h3 className="font-display font-bold text-[#242421] text-sm">Catégories</h3>
                  {activeCatId !== null && (
                    <button onClick={() => setActiveCatId(null)} className="text-xs text-[#386f21] font-semibold hover:text-[#6db916]">Toutes →</button>
                  )}
                </div>
                <div className="py-2">
                  {catsLoading ? (
                    [...Array(6)].map((_, i) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-3">
                        <div className="w-8 h-8 rounded-xl bg-[#e9eae5] animate-pulse shrink-0" />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-3 bg-[#e9eae5] animate-pulse rounded" />
                          <div className="h-2.5 bg-[#e9eae5] animate-pulse rounded w-2/3" />
                        </div>
                      </div>
                    ))
                  ) : categories.map((cat) => {
                    const catId = String(cat.id_categorie);
                    const isActive = activeCatId === catId;
                    const catPrestCount = (prestationsByCategory[catId] || []).length;
                    const CatIcon = resolveCategoryIcon(cat.icone);
                    return (
                      <button key={catId} onClick={() => { const next = isActive ? null : catId; setActiveCatId(next); setExpandedCatId(next); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all group ${isActive ? "bg-[#b6f022]/10 border-r-2 border-[#b6f022]" : "hover:bg-[#f0f1ec]"}`}>
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${isActive ? "bg-[#386f21]" : "bg-[#e9eae5]"}`}>
                          <CatIcon className={`w-4 h-4 ${isActive ? "text-white" : "text-[#386f21]"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate ${isActive ? "text-[#242421]" : "text-[#5a5a57] group-hover:text-[#242421]"}`}>{cat.nom}</p>
                          <p className="text-xs text-[#5a5a57]/60">{catPrestCount} prestation{catPrestCount !== 1 ? "s" : ""}</p>
                        </div>
                        {isActive && <div className="w-2 h-2 bg-[#b6f022] rounded-full shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* ── Main content ── */}
            <div className="flex-1 min-w-0 space-y-5">
              {/* Active filters summary */}
              {(search || activeCatId || filterVille || filterUrgent) && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#5a5a57] font-medium">Filtres actifs :</span>
                  {search && <span className="bg-[#b6f022]/15 text-[#386f21] text-xs font-semibold px-3 py-1 rounded-full border border-[#b6f022]/30">"{search}"</span>}
                  {activeCatData && <span className="bg-[#b6f022]/15 text-[#386f21] text-xs font-semibold px-3 py-1 rounded-full border border-[#b6f022]/30">{activeCatData.nom}</span>}
                  {filterVille && <span className="bg-[#b6f022]/15 text-[#386f21] text-xs font-semibold px-3 py-1 rounded-full border border-[#b6f022]/30">{filterVille}</span>}
                  {filterUrgent && <span className="bg-[#e2e221]/20 text-[#4a4a00] text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 border border-[#e2e221]/40"><Zap className="w-3 h-3" />Urgence</span>}
                  <button onClick={() => { setSearch(""); setActiveCatId(null); setFilterVille(""); setFilterUrgent(false); }} className="text-xs text-[#5a5a57] hover:text-red-600 font-medium underline">Effacer tout</button>
                </div>
              )}

              {/* Error state */}
              {prestError && (
                <ErrorState error={prestError} label="Impossible de charger le catalogue de prestations." onRetry={prestRetry} />
              )}

              {/* Loading skeleton */}
              {catsLoading && !prestError && (
                <div className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-white rounded-2xl shadow-sm border border-[#242421]/5 p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-[#e9eae5] animate-pulse shrink-0" />
                        <div className="flex-1 space-y-2">
                          <div className="h-5 bg-[#e9eae5] animate-pulse rounded w-1/3" />
                          <div className="h-3.5 bg-[#e9eae5] animate-pulse rounded w-2/3" />
                          <div className="h-3 bg-[#e9eae5] animate-pulse rounded w-1/4" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Category cards */}
              {!catsLoading && !prestError && (
                filteredCategories.length === 0 ? (
                  <EmptyState icon={Search} title="Aucune prestation trouvée" description='Essayez un autre mot-clé ou réinitialisez les filtres.' />
                ) : (
                  filteredCategories.map((cat, ci) => {
                    const catId = String(cat.id_categorie);
                    // Pendant une recherche, on déplie automatiquement les catégories
                    // qui matchent pour que la prestation trouvée soit visible tout de
                    // suite, sans clic manuel supplémentaire de l'utilisateur.
                    const isExpanded = searchQuery !== "" ? true : expandedCatId === catId;
                    const catPrests = (prestationsByCategory[catId] || []).filter((p) =>
                      searchQuery === "" || normalize(p.nom).includes(searchQuery)
                    );
                    const selectedInCat = catPrests.filter((p) => selectedPrestationIds.includes(p.id_prestation));
                    const HeaderCatIcon = resolveCategoryIcon(cat.icone);
                    return (
                      <motion.div key={catId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ci * 0.06 }}
                        className="bg-white rounded-2xl shadow-sm border border-[#242421]/5 overflow-hidden">
                        {/* Category header */}
                        <button onClick={() => setExpandedCatId(isExpanded ? null : catId)}
                          className="w-full flex items-center gap-4 p-5 sm:p-6 text-left hover:bg-[#f8f9f4] transition-colors group">
                          <div className="w-14 h-14 rounded-2xl bg-[#e9eae5] flex items-center justify-center shrink-0 overflow-hidden">
                            {cat.illustration
                              ? <img src={cat.illustration} alt={cat.nom} className="w-full h-full object-cover" />
                              : <HeaderCatIcon className="w-6 h-6 text-[#386f21]" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <h3 className="font-display font-bold text-[#242421] text-lg">{cat.nom}</h3>
                              <span className="text-xs font-semibold text-[#5a5a57] bg-[#e9eae5] px-2 py-0.5 rounded-full">{catPrests.length} prestation{catPrests.length !== 1 ? "s" : ""}</span>
                            </div>
                            {cat.description && <p className="text-[#5a5a57] text-sm line-clamp-1">{cat.description}</p>}
                            {cat.delai_moyen_intervention && (
                              <div className="flex items-center gap-1 mt-1.5">
                                <Clock className="w-3 h-3 text-[#386f21]" />
                                <span className="text-xs text-[#5a5a57]">Délai moyen : {cat.delai_moyen_intervention}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-2 shrink-0">
                            <ChevronDown className={`w-5 h-5 text-[#b6f022] transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
                            <span className="text-xs text-[#386f21] font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Voir les prestations</span>
                          </div>
                        </button>

                        {/* Prestations list */}
                        {isExpanded && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="border-t border-[#e9eae5]">
                            {catPrests.length === 0 ? (
                              <div className="p-8 text-center text-[#5a5a57] text-sm">Aucune prestation disponible dans cette catégorie.</div>
                            ) : (
                              <div className="p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                                {catPrests.map((p) => {
                                  const isSelected = selectedPrestationIds.includes(p.id_prestation);
                                  const CatIcon = resolveCategoryIcon(cat.icone);
                                  return (
                                    <button key={p.id_prestation} onClick={() => togglePrestation(p.id_prestation)}
                                      className={`relative flex flex-col gap-2 p-3.5 rounded-2xl border-2 text-left transition-all group ${isSelected ? "border-[#b6f022] bg-[#b6f022]/8 shadow-md" : "border-[#e9eae5] bg-white hover:border-[#b6f022]/50 hover:shadow-sm"}`}>
                                      {isSelected && (
                                        <div className="absolute top-2.5 right-2.5 w-5 h-5 bg-[#b6f022] rounded-full flex items-center justify-center">
                                          <Check className="w-3 h-3 text-[#242421]" />
                                        </div>
                                      )}
                                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${isSelected ? "bg-[#b6f022]" : "bg-[#e9eae5] group-hover:bg-[#b6f022]/20"}`}>
                                        <CatIcon className="w-4 h-4 text-[#386f21]" />
                                      </div>
                                      <p className="font-bold text-[#242421] text-xs leading-snug pr-5">{p.nom}</p>
                                      <p className="text-[10px] text-[#5a5a57]">
                                        {TARIF_LABEL[p.type_tarification] ?? "Prix sur devis"}
                                        {p.unite_mesure && <span> · {p.unite_mesure}</span>}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Footer of expanded card */}
                            <div className="px-5 sm:px-6 py-4 bg-[#f8f9f4] border-t border-[#e9eae5] flex flex-col sm:flex-row items-start sm:items-center gap-3">
                              <div className="flex-1 text-xs text-[#5a5a57]">
                                {selectedInCat.length > 0 ? (
                                  <span className="text-[#386f21] font-bold">{selectedInCat.length} prestation(s) sélectionnée(s) pour {cat.nom}</span>
                                ) : "Sélectionnez une ou plusieurs prestations à configurer"}
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <a href="/artisans" onClick={(e) => handleNavClick(e, () => setPage("artisans"))}
                                  className="border border-[#242421]/15 hover:border-[#b6f022] text-[#242421] text-xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5">
                                  <Users className="w-3.5 h-3.5 text-[#386f21]" /> Voir les artisans
                                </a>
                                <button onClick={() => openModal("post-request", { prefillCategoryId: catId, prefillPrestationIds: selectedInCat.map((p) => p.id_prestation) })}
                                  className="bg-[#242421] hover:bg-[#386f21] text-[#b6f022] text-xs font-black px-5 py-2 rounded-xl transition-all flex items-center gap-1.5">
                                  <ArrowRight className="w-3.5 h-3.5" /> Configurer ma demande
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })
                )
              )}

              {/* Cart summary if selected */}
              {selectedPrestationIds.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="sticky bottom-6 bg-[#242421] border border-[#b6f022]/30 rounded-2xl p-5 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white text-sm">{selectedPrestationIds.length} prestation(s) sélectionnée(s)</p>
                    <p className="text-white/50 text-xs mt-0.5">Configurez votre demande et recevez une estimation</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => setSelectedPrestationIds([])} className="text-white/40 hover:text-white text-xs font-medium transition-colors">Vider</button>
                    <button onClick={openConfigurator} className="bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black text-sm px-6 py-2.5 rounded-xl transition-all flex items-center gap-2">
                      <Zap className="w-4 h-4" /> Configurer ma demande
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── GRANDS TRAVAUX TAB ── */}
      {activeTab === "grands-travaux" && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <div className="w-16 h-16 bg-[#b6f022] rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Hammer className="w-8 h-8 text-[#242421]" />
            </div>
            <h2 className="font-display font-black text-3xl text-[#242421] mb-3">Assistant Grands Travaux</h2>
            <p className="text-[#5a5a57] text-lg leading-relaxed">
              Pour vos projets complexes (rénovation complète, construction, aménagement de bureau), notre assistant projet vous guide étape par étape et coordonne plusieurs corps de métier.
            </p>
          </div>

          {/* Project types */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {([
              { Icon: Home, title: "Rénovation intérieure", desc: "Refaire votre cuisine, salle de bain, salon ou chambre — coordination multi-artisans incluse.", budget: "500 000 – 5 000 000 F", duration: "1 semaine – 2 mois" },
              { Icon: Hammer, title: "Construction neuve", desc: "Accompagnement complet de la fondation jusqu'aux finitions pour votre maison ou bureau.", budget: "5 000 000 F+", duration: "3 – 18 mois" },
              { Icon: Briefcase, title: "Aménagement bureau", desc: "Cloisonnement, réseau informatique, peinture, mobilier — votre espace pro clé en main.", budget: "1 000 000 – 8 000 000 F", duration: "2 semaines – 2 mois" },
              { Icon: Building2, title: "Local commercial", desc: "Boutique, restaurant, showroom — respect des normes ERP et des délais d'ouverture.", budget: "2 000 000 F+", duration: "1 – 4 mois" },
              { Icon: Paintbrush, title: "Ravalement de façade", desc: "Crépissage, peinture extérieure, imperméabilisation — façade comme neuve.", budget: "300 000 – 2 000 000 F", duration: "3 – 10 jours" },
              { Icon: Wrench, title: "Remise aux normes", desc: "Mise aux normes électrique, plomberie et sécurité incendie pour habitation ou local pro.", budget: "200 000 – 1 500 000 F", duration: "1 – 3 semaines" },
            ] as { Icon: React.ElementType; title: string; desc: string; budget: string; duration: string }[]).map((proj, i) => (
              <motion.div key={proj.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5 hover:shadow-lg hover:border-[#b6f022]/30 transition-all group cursor-pointer">
                <div className="w-11 h-11 rounded-xl bg-[#b6f022]/15 flex items-center justify-center mb-4">
                  <proj.Icon className="w-5 h-5 text-[#386f21]" />
                </div>
                <h3 className="font-display font-bold text-[#242421] text-lg mb-2 group-hover:text-[#386f21] transition-colors">{proj.title}</h3>
                <p className="text-[#5a5a57] text-sm leading-relaxed mb-4">{proj.desc}</p>
                <div className="space-y-1.5 mb-5">
                  <div className="flex items-center gap-2 text-xs text-[#5a5a57]">
                    <Wallet className="w-3.5 h-3.5 text-[#386f21]" />
                    <span>Budget estimé : <strong className="text-[#242421]">{proj.budget}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#5a5a57]">
                    <Clock className="w-3.5 h-3.5 text-[#386f21]" />
                    <span>Durée : <strong className="text-[#242421]">{proj.duration}</strong></span>
                  </div>
                </div>
                <button className="w-full bg-[#e9eae5] hover:bg-[#b6f022] text-[#242421] font-bold text-xs py-2.5 rounded-xl transition-all group-hover:bg-[#b6f022]">
                  Décrire ce projet →
                </button>
              </motion.div>
            ))}
          </div>

          {/* Contact CTA */}
          <div className="bg-[#242421] rounded-3xl p-8 sm:p-10 text-center">
            <Sparkles className="w-10 h-10 text-[#b6f022] mx-auto mb-4" />
            <h3 className="font-display font-black text-2xl text-white mb-3">Décrivez votre projet librement</h3>
            <p className="text-white/55 max-w-xl mx-auto mb-8 leading-relaxed">
              Notre équipe analyse votre projet sous 24h, coordonne les corps de métier nécessaires et vous propose un devis global détaillé — sans engagement.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                className="bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black px-8 py-4 rounded-xl transition-all text-sm inline-flex items-center gap-2 shadow-lg">
                <Sparkles className="w-4 h-4" /> Décrire mon projet grands travaux
              </button>
              <button className="border border-white/25 hover:border-[#b6f022]/50 text-white/80 hover:text-white text-sm font-semibold px-8 py-4 rounded-xl transition-all inline-flex items-center gap-2">
                <Phone className="w-4 h-4" /> Demander un rappel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ARTISANS PAGE ────────────────────────────────────────────────────────────

function ArtisansPage({ setPage, setProfileId }: { setPage: (p: Page) => void; setProfileId: (id: string) => void }) {
  const [selectedCatId, setSelectedCatId] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [filterVille, setFilterVille] = useState("");
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);

  const { data: catsData } = useFetch(() => categoriesApi.list(), []);
  const categories: Category[] = catsData?.data || [];

  const { data, loading, error, refetch: retry } = useFetch(
    () => artisansApi.list({ categorie_id: selectedCatId || undefined }),
    [selectedCatId]
  );

  const allArtisans: PublicArtisan[] = data?.data || [];

  // Villes disponibles calculées dynamiquement à partir des artisans réellement
  // renvoyés par l'API (pas de liste de villes en dur, ni d'endpoint dédié côté
  // backend pour ça).
  const VILLES = Array.from(new Set(allArtisans.map((a) => a.ville).filter((v): v is string => !!v))).sort((a, b) => a.localeCompare(b));

  const filtered = allArtisans
    .filter((a) => !minRating || (a.note_moyenne != null && parseFloat(String(a.note_moyenne)) >= minRating))
    .filter((a) => !filterVille || a.ville === filterVille)
    .filter((a) => !search || `${a.prenom} ${a.nom}`.toLowerCase().includes(search.toLowerCase()));

  const resetFilters = () => { setSelectedCatId(""); setMinRating(0); setFilterVille(""); setSearch(""); };

  return (
    <div className="min-h-screen bg-[#e9eae5] pt-20 lg:pt-24">
      <div className="bg-[#242421] py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-[#b6f022] font-bold text-sm uppercase tracking-widest mb-2">Résultats</p>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h1 className="font-display font-black text-2xl md:text-4xl text-white">
                {loading ? "Chargement..." : `${filtered.length} artisan${filtered.length > 1 ? "s" : ""}`}
              </h1>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-xl px-3 py-2.5">
                  <Search className="w-4 h-4 text-white/40 shrink-0" />
                  <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent text-white placeholder-white/35 text-sm outline-none w-32" />
                </div>
                <button onClick={() => setFilterOpen(!filterOpen)} className="lg:hidden bg-[#b6f022] text-[#242421] font-bold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2">
                  <Filter className="w-4 h-4" /> Filtres
                </button>
              </div>
            </div>
            {categories.length > 0 && (
              <div className="flex gap-2 flex-wrap mt-5">
                <button onClick={() => setSelectedCatId("")}
                  className={`text-sm px-4 py-2 rounded-full font-medium transition-all ${!selectedCatId ? "bg-[#b6f022] text-[#242421]" : "border border-white/25 text-white/70 hover:text-white hover:border-white/50"}`}>
                  Tous
                </button>
                {categories.map((cat) => (
                  <button key={cat.id_categorie} onClick={() => setSelectedCatId(selectedCatId === cat.id_categorie ? "" : cat.id_categorie)}
                    className={`text-sm px-4 py-2 rounded-full font-medium transition-all ${selectedCatId === cat.id_categorie ? "bg-[#b6f022] text-[#242421]" : "border border-white/25 text-white/70 hover:text-white hover:border-white/50"}`}>
                    {cat.nom}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex gap-8">
          <aside className={`${filterOpen ? "block" : "hidden"} lg:block w-full lg:w-64 shrink-0`}>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-bold text-[#242421]">Filtres</h3>
                <button onClick={() => { resetFilters(); }} className="text-xs text-[#386f21] font-semibold hover:text-[#6db916]">Réinitialiser</button>
              </div>
              {categories.length > 0 && (
                <div className="mb-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#5a5a57] mb-3">Catégorie</p>
                  <div className="space-y-1.5">
                    <button onClick={() => setSelectedCatId("")}
                      className={`w-full text-left text-sm px-3 py-2 rounded-xl transition-all ${!selectedCatId ? "bg-[#b6f022] text-[#242421] font-bold" : "text-[#5a5a57] hover:bg-[#e9eae5] hover:text-[#242421]"}`}>
                      Tous
                    </button>
                    {categories.map((cat) => (
                      <button key={cat.id_categorie} onClick={() => setSelectedCatId(cat.id_categorie)}
                        className={`w-full text-left text-sm px-3 py-2 rounded-xl transition-all ${selectedCatId === cat.id_categorie ? "bg-[#b6f022] text-[#242421] font-bold" : "text-[#5a5a57] hover:bg-[#e9eae5] hover:text-[#242421]"}`}>
                        {cat.nom}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-widest text-[#5a5a57] mb-3">Note minimum</p>
                <div className="space-y-1.5">
                  {[0, 3, 4, 4.5].map((r) => (
                    <button key={r} onClick={() => setMinRating(r)}
                      className={`w-full text-left text-sm px-3 py-2 rounded-xl transition-all flex items-center gap-2 ${minRating === r ? "bg-[#b6f022] text-[#242421] font-bold" : "text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
                      {r === 0 ? "Toutes les notes" : <><Star className="w-3.5 h-3.5 fill-[#e2e221] text-[#e2e221]" /> {r}+</>}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#5a5a57] mb-3">Ville</p>
                <div className="space-y-1.5">
                  {VILLES.length === 0 ? (
                    <p className="text-xs text-[#5a5a57]/60 italic">Aucune ville disponible</p>
                  ) : (
                    <>
                      <button onClick={() => setFilterVille("")}
                        className={`w-full text-left text-sm px-3 py-2 rounded-xl transition-all ${!filterVille ? "bg-[#b6f022] text-[#242421] font-bold" : "text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
                        Toutes les villes
                      </button>
                      {VILLES.map((v) => (
                        <button key={v} onClick={() => setFilterVille(filterVille === v ? "" : v)}
                          className={`w-full text-left text-sm px-3 py-2 rounded-xl transition-all ${filterVille === v ? "bg-[#b6f022] text-[#242421] font-bold" : "text-[#5a5a57] hover:bg-[#e9eae5]"}`}>
                          {v}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          </aside>
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => <div key={i} className="h-72 rounded-2xl bg-white animate-pulse" />)}
              </div>
            ) : error ? (
              <ErrorState error={error} label="Impossible de charger les artisans." onRetry={retry} />
            ) : filtered.length === 0 ? (
              <EmptyState icon={Users} title="Aucun artisan trouvé" description="Essayez d'ajuster vos filtres ou votre recherche."
                action={{ label: "Réinitialiser les filtres", onClick: () => { resetFilters(); } }} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((a) => (
                  <motion.a key={a.id} href={`/artisans/${a.id}`} onClick={(e) => handleNavClick(e, () => { setProfileId(a.id); setPage("profile"); })}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-[#e9eae5] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left group block">
                    <div className="relative h-44 bg-[#e9eae5] overflow-hidden">
                      {a.photo
                        ? <img src={a.photo} alt={`${a.prenom} ${a.nom}`} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                        : <div className="w-full h-full flex items-center justify-center"><User className="w-12 h-12 text-[#5a5a57]/40" /></div>}
                    </div>
                    <div className="p-4">
                      <p className="font-bold text-[#242421] text-sm truncate">{a.prenom} {a.nom}</p>
                      {a.categories?.[0] && <p className="text-[#386f21] text-xs font-semibold mt-0.5">{a.categories[0].nom}</p>}
                      {a.ville && <p className="text-[#5a5a57] text-xs flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3 shrink-0" />{a.ville}</p>}
                      {a.biographie && <p className="text-[#5a5a57] text-xs mt-2 line-clamp-2">{a.biographie}</p>}
                      <div className="flex items-center justify-between mt-3">
                        {a.note_moyenne != null
                          ? <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-[#e2e221] text-[#e2e221]" /><span className="font-bold text-[#242421] text-xs">{parseFloat(a.note_moyenne).toFixed(1)}</span></div>
                          : <span />}
                        {a.annees_experience != null && <span className="text-xs text-[#5a5a57]">{a.annees_experience} ans exp.</span>}
                      </div>
                    </div>
                  </motion.a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PROFILE PAGE ─────────────────────────────────────────────────────────────

function ProfilePage({ artisanId, setPage, setClientPage, openModal }: { artisanId: string; setPage: (p: Page) => void; setClientPage?: (p: ClientPage) => void; openModal: OpenModal }) {
  const [tab, setTab] = useState("presentation");
  const [liked, setLiked] = useState(false);
  const [likeSaving, setLikeSaving] = useState(false);
  const [contacting, setContacting] = useState(false);
  const store = useContext(AppContext);
  const currentUser = store?.currentUser;
  const isClient = currentUser?.type_utilisateur === "client";

  const { data: artisanRes, loading: artisanLoading, error: artisanError, refetch: artisanRetry } = useFetch(
    () => artisansApi.getProfil(artisanId), [artisanId]);
  const { data: reviewsRes, loading: reviewsLoading } = useFetch(
    () => artisansApi.getReviews(artisanId), [artisanId]);
  // GET /favoris — pour savoir si CET artisan est déjà en favoris (seulement utile côté client connecté)
  useEffect(() => {
    if (!isClient) return;
    favorisApi.list().then((res) => setLiked(res.data.some((a) => a.id === artisanId))).catch(() => {});
  }, [isClient, artisanId]);

  const toggleLike = async () => {
    if (!currentUser) { openModal("login"); return; }
    if (!isClient) { toast.error("Seul un compte client peut ajouter des favoris"); return; }
    setLikeSaving(true);
    try {
      if (liked) { await favorisApi.remove(artisanId); toast.success("Retiré des favoris"); }
      else { await favorisApi.add(artisanId); toast.success("Ajouté aux favoris"); }
      setLiked(!liked);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur — réessayez");
    } finally { setLikeSaving(false); }
  };

  // POST /conversations — idempotent : si la conversation existe déjà, elle est renvoyée.
  const contact = async () => {
    if (!currentUser) { openModal("login"); return; }
    if (!isClient) { toast.error("Seul un compte client peut contacter un artisan"); return; }
    setContacting(true);
    try {
      await conversationsApi.create(artisanId);
      toast.success("Conversation ouverte !");
      setClientPage?.("messages");
      setPage("client-space");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de démarrer la conversation");
    } finally { setContacting(false); }
  };

  const currentArtisan: PublicArtisanProfil | null = artisanRes?.data || null;
  const realisations: ProfilRealisation[] = currentArtisan?.realisations || [];
  const certs: ProfilCertification[] = currentArtisan?.certifications || [];
  const badges: ProfilBadge[] = currentArtisan?.badges || [];
  const reviews: PublicReview[] = reviewsRes?.data || [];
  const artisanName = currentArtisan ? `${currentArtisan.prenom ?? ""} ${currentArtisan.nom ?? ""}`.trim() : "";
  const noteNum = currentArtisan?.note_moyenne != null ? parseFloat(String(currentArtisan.note_moyenne)) : null;

  const tabs = [
    { id: "presentation", label: "Présentation" },
    { id: "realisations", label: "Réalisations" },
    { id: "avis", label: `Avis${reviews.length ? ` (${reviews.length})` : ""}` },
    { id: "certifications", label: "Certifications" },
    { id: "badges", label: `Badges${badges.length ? ` (${badges.length})` : ""}` },
    { id: "garanties", label: "Garanties" },
  ];

  if (artisanLoading) return (
    <div className="min-h-screen bg-[#e9eae5] pt-20 flex items-center justify-center">
      <LoadingState label="Chargement du profil..." />
    </div>
  );

  if (artisanError || !currentArtisan) return (
    <div className="min-h-screen bg-[#e9eae5] pt-20 flex items-center justify-center">
      <ErrorState error={artisanError} label="Impossible de charger ce profil." onRetry={artisanRetry} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#e9eae5] pt-20 lg:pt-24">
      {/* Breadcrumb */}
      <div className="bg-[#242421] border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <a href="/artisans" onClick={(e) => handleNavClick(e, () => setPage("artisans"))} className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-[#b6f022] font-medium transition-colors">
            <ChevronLeft className="w-3.5 h-3.5" /> Retour aux artisans
          </a>
        </div>
      </div>

      {/* Profile Header */}
      <div className="bg-[#242421]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-0">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex flex-col md:flex-row gap-7 items-start md:items-end pb-8">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-28 h-28 md:w-36 md:h-36 rounded-3xl bg-[#e9eae5] overflow-hidden border-4 border-[#b6f022]/40 shadow-2xl">
                  {currentArtisan.photo
                    ? <img src={currentArtisan.photo} alt={artisanName} className="w-full h-full object-cover object-top" />
                    : <div className="w-full h-full flex items-center justify-center"><User className="w-14 h-14 text-[#5a5a57]/40" /></div>}
                </div>
                {currentArtisan.disponibilite && (
                  <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full border-2 border-[#242421] bg-[#6db916] flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse" />
                  </div>
                )}
              </div>

              {/* Info block */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#b6f022] text-[#242421]">
                    <BadgeCheck className="w-3 h-3" /> Profil vérifié
                  </span>
                  {(currentArtisan.categories ?? []).map((c) => (
                    <span key={c.id} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-white/80">{c.nom}</span>
                  ))}
                </div>
                <h1 className="font-display font-black text-2xl md:text-4xl text-white mb-1 leading-tight">{artisanName}</h1>
                {currentArtisan.categories?.[0] && <p className="text-[#b6f022] font-bold text-base mb-4">{currentArtisan.categories[0].nom}</p>}
                <div className="flex flex-wrap items-center gap-4 lg:gap-6">
                  {currentArtisan.ville && (
                    <span className="flex items-center gap-1.5 text-white/55 text-sm">
                      <MapPin className="w-4 h-4 text-[#b6f022]/50" /> {currentArtisan.ville}
                    </span>
                  )}
                  {noteNum != null && (
                    <span className="flex items-center gap-1.5 text-white/55 text-sm">
                      <Star className="w-4 h-4 fill-[#e2e221] text-[#e2e221]" />
                      <strong className="text-white">{noteNum.toFixed(1)}</strong>/5
                    </span>
                  )}
                  {currentArtisan.disponibilite && (
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-[#6db916]">
                      <div className="w-2 h-2 rounded-full bg-[#6db916] animate-pulse" />
                      Disponible
                    </span>
                  )}
                </div>
              </div>

              {/* Actions block */}
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={toggleLike} disabled={likeSaving}
                  className="w-11 h-11 bg-white/8 hover:bg-white/15 border border-white/15 rounded-xl flex items-center justify-center transition-all disabled:opacity-50"
                  title="Ajouter aux favoris">
                  {likeSaving ? <Loader2 className="w-4 h-4 animate-spin text-white/50" /> : <Heart className={`w-5 h-5 ${liked ? "fill-red-400 text-red-400" : "text-white/50"}`} />}
                </button>
                <button onClick={contact} disabled={contacting}
                  className="bg-white/10 hover:bg-white/18 border border-white/15 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 disabled:opacity-50">
                  {contacting ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />} Contacter
                </button>
                <button onClick={() => openModal("post-request")}
                  className="bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 shadow-lg shadow-[#b6f022]/20">
                  <Zap className="w-4 h-4" /> Créer une demande
                </button>
              </div>
            </div>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-0 border-t border-white/10 overflow-x-auto scrollbar-none">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`px-5 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${tab === t.id ? "border-[#b6f022] text-[#b6f022]" : "border-transparent text-white/45 hover:text-white/75"}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-5">

            {/* Tab: Présentation */}
            {tab === "presentation" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                <div className="bg-white rounded-2xl p-7 shadow-sm border border-[#242421]/5">
                  <h2 className="font-display font-bold text-xl text-[#242421] mb-4">À propos de {currentArtisan.prenom}</h2>
                  {currentArtisan.biographie
                    ? <p className="text-[#5a5a57] leading-relaxed">{currentArtisan.biographie}</p>
                    : <p className="text-[#5a5a57] italic">Aucune biographie renseignée.</p>}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-7">
                    {currentArtisan.annees_experience != null && (
                      <div className="bg-[#f0f1ec] rounded-xl p-4">
                        <Award className="w-4 h-4 text-[#386f21] mb-2" />
                        <p className="text-xs text-[#5a5a57] font-medium">Expérience</p>
                        <p className="font-bold text-[#242421] text-sm mt-0.5">{currentArtisan.annees_experience} ans</p>
                      </div>
                    )}
                    {currentArtisan.nombre_travaux_realises != null && (
                      <div className="bg-[#f0f1ec] rounded-xl p-4">
                        <CheckCircle className="w-4 h-4 text-[#386f21] mb-2" />
                        <p className="text-xs text-[#5a5a57] font-medium">Missions réalisées</p>
                        <p className="font-bold text-[#242421] text-sm mt-0.5">{currentArtisan.nombre_travaux_realises}+</p>
                      </div>
                    )}
                    {currentArtisan.zone_intervention && (
                      <div className="bg-[#f0f1ec] rounded-xl p-4">
                        <MapPin className="w-4 h-4 text-[#386f21] mb-2" />
                        <p className="text-xs text-[#5a5a57] font-medium">Zone d{"'"}intervention</p>
                        <p className="font-bold text-[#242421] text-sm mt-0.5">{currentArtisan.zone_intervention}</p>
                      </div>
                    )}
                    {currentArtisan.disponibilite && (
                      <div className="bg-[#f0f1ec] rounded-xl p-4">
                        <Calendar className="w-4 h-4 text-[#386f21] mb-2" />
                        <p className="text-xs text-[#5a5a57] font-medium">Disponibilité</p>
                        <p className="font-bold text-[#242421] text-sm mt-0.5">Disponible</p>
                      </div>
                    )}
                  </div>
                </div>
                {(currentArtisan.categories ?? []).length > 0 && (
                  <div className="bg-white rounded-2xl p-7 shadow-sm border border-[#242421]/5">
                    <h3 className="font-display font-bold text-[#242421] mb-4">Catégories de services</h3>
                    <div className="flex flex-wrap gap-2">
                      {(currentArtisan.categories ?? []).map((c) => (
                        <span key={c.id} className="px-3 py-1.5 bg-[#b6f022]/12 text-[#386f21] text-xs font-semibold rounded-full border border-[#b6f022]/30">{c.nom}</span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab: Réalisations */}
            {tab === "realisations" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl p-7 shadow-sm border border-[#242421]/5">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display font-bold text-xl text-[#242421]">Portfolio de réalisations</h2>
                  <span className="text-xs text-[#5a5a57]">{realisations.length} réalisation{realisations.length !== 1 ? "s" : ""}</span>
                </div>
                {artisanLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[...Array(6)].map((_, i) => <div key={i} className="aspect-[4/3] rounded-xl bg-[#e9eae5] animate-pulse" />)}
                  </div>
                ) : realisations.length === 0 ? (
                  <EmptyState icon={Camera} title="Aucune réalisation" description={`${currentArtisan.prenom ?? "Cet artisan"} n'a pas encore ajouté de photos.`} />
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {realisations.map((item, i) => {
                      const coverPhoto = item.photos && item.photos.length > 0 ? item.photos[0] : null;
                      return (
                        <div key={item.id || i} className="aspect-[4/3] bg-[#e9eae5] rounded-xl overflow-hidden group cursor-pointer relative">
                          {coverPhoto
                            ? <img src={coverPhoto} alt={item.titre || `Réalisation ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            : <div className="w-full h-full flex items-center justify-center"><Camera className="w-8 h-8 text-[#5a5a57]/30" /></div>}
                          <div className="absolute inset-0 bg-[#242421]/0 group-hover:bg-[#242421]/30 transition-colors duration-300 flex items-center justify-center">
                            <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          {item.photos && item.photos.length > 1 && (
                            <div className="absolute top-2 right-2 bg-[#242421]/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              {item.photos.length} photos
                            </div>
                          )}
                          {item.titre && (
                            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#242421]/70 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <p className="text-white text-xs font-semibold truncate">{item.titre}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab: Avis */}
            {tab === "avis" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                {noteNum != null && (
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5 flex items-center gap-6">
                    <div className="text-center shrink-0">
                      <p className="font-display font-black text-5xl text-[#242421]">{noteNum.toFixed(1)}</p>
                      <StarRating rating={noteNum} size={20} />
                      <p className="text-xs text-[#5a5a57] mt-1">{reviews.length} avis</p>
                    </div>
                  </div>
                )}
                {reviewsLoading ? (
                  <LoadingState label="Chargement des avis..." />
                ) : reviews.length === 0 ? (
                  <EmptyState icon={Star} title="Aucun avis" description={`${currentArtisan.prenom} n'a pas encore reçu d'avis.`} />
                ) : (
                  reviews.map((r) => (
                    <div key={r.id_avis} className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-[#e9eae5] overflow-hidden shrink-0 flex items-center justify-center">
                          <User className="w-5 h-5 text-[#5a5a57]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-[#242421] text-sm">{r.client?.prenom} {r.client?.nom}</p>
                          <StarRating rating={r.note} size={12} />
                        </div>
                        <span className="text-xs bg-[#b6f022]/15 text-[#386f21] font-semibold px-2 py-0.5 rounded-full shrink-0">Vérifié</span>
                      </div>
                      {r.commentaire && <p className="text-[#5a5a57] text-sm leading-relaxed">{r.commentaire}</p>}
                    </div>
                  ))
                )}
                <button onClick={() => openModal("post-request")}
                  className="w-full border-2 border-dashed border-[#242421]/15 hover:border-[#b6f022] text-[#5a5a57] hover:text-[#386f21] font-medium py-4 rounded-2xl text-sm transition-all flex items-center justify-center gap-2">
                  <Star className="w-4 h-4 fill-[#e2e221] text-[#e2e221]" /> Créer une demande pour laisser un avis
                </button>
              </motion.div>
            )}

            {/* Tab: Certifications */}
            {tab === "certifications" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl p-7 shadow-sm border border-[#242421]/5">
                <h2 className="font-display font-bold text-xl text-[#242421] mb-2">Certifications & qualifications</h2>
                <p className="text-[#5a5a57] text-sm mb-6">Toutes les certifications ont été vérifiées et validées par l{"'"}équipe BeninArtisan.</p>
                {certs.length === 0 ? (
                  <EmptyState icon={Award} title="Aucune certification" description={`${currentArtisan.prenom ?? "Cet artisan"} n'a pas encore ajouté de certifications.`} />
                ) : (
                  <div className="space-y-4">
                    {certs.map((cert) => (
                      <div key={cert.id} className="flex items-start gap-4 p-5 rounded-2xl border bg-[#f8f9f4] border-[#e9eae5]">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-[#e9eae5]">
                          <Award className="w-5 h-5 text-[#386f21]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-[#242421] text-sm">{cert.intitule}</p>
                          {cert.organisme && <p className="text-[#5a5a57] text-xs mt-0.5">{cert.organisme}{cert.date_obtention ? ` · ${cert.date_obtention}` : ""}</p>}
                        </div>
                        <span className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-[#6db916]/15 text-[#386f21]">Validé</span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab: Badges */}
            {tab === "badges" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl p-7 shadow-sm border border-[#242421]/5">
                <h2 className="font-display font-bold text-xl text-[#242421] mb-2">Badges & distinctions</h2>
                <p className="text-[#5a5a57] text-sm mb-6">Badges attribués par BeninArtisan en reconnaissance du niveau de qualité et d{"'"}engagement.</p>
                {badges.length === 0 ? (
                  <EmptyState icon={BadgeCheck} title="Aucun badge" description={`${currentArtisan.prenom ?? "Cet artisan"} n'a pas encore reçu de badges.`} />
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {badges.map((b) => (
                      <div key={b.id} className="flex flex-col items-center gap-3 p-5 bg-[#f8f9f4] rounded-2xl border border-[#e9eae5] text-center">
                        <div className="w-14 h-14 rounded-2xl bg-[#b6f022]/15 flex items-center justify-center text-2xl">
                          {b.icone ? <span>{b.icone}</span> : <BadgeCheck className="w-7 h-7 text-[#386f21]" />}
                        </div>
                        <div>
                          <p className="font-bold text-[#242421] text-sm">{b.libelle}</p>
                          {b.date_attribution && (
                            <p className="text-[#5a5a57] text-xs mt-0.5">Obtenu le {b.date_attribution}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Tab: Garanties */}
            {tab === "garanties" && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                <div className="bg-white rounded-2xl p-7 shadow-sm border border-[#242421]/5">
                  <h2 className="font-display font-bold text-xl text-[#242421] mb-2">Garanties BeninArtisan</h2>
                  <p className="text-[#5a5a57] text-sm mb-6">En passant par BeninArtisan, vous bénéficiez de toutes ces protections, quel que soit l{"'"}artisan choisi.</p>
                  <div className="space-y-4">
                    {[
                      { Icon: Shield, title: "Paiement sécurisé", desc: "Votre argent est retenu par BeninArtisan jusqu'à votre validation. Il n'est jamais versé directement à l'artisan avant la fin de la mission.", col: "#b6f022" },
                      { Icon: BadgeCheck, title: "Artisan vérifié", desc: "Identité contrôlée, certifications vérifiées, antécédents examinés. Chaque artisan est validé par notre équipe avant d'apparaître sur la plateforme.", col: "#6db916" },
                      { Icon: MessageSquare, title: "Messagerie supervisée", desc: "Toutes les communications passent par notre messagerie intégrée. Aucun échange direct non supervisé n'est possible.", col: "#386e69" },
                      { Icon: RefreshCw, title: "Médiation en cas de litige", desc: "En cas de désaccord, notre équipe intervient pour une médiation équitable. Remboursement intégral si la prestation n'est pas réalisée.", col: "#386f21" },
                      { Icon: Star, title: "Avis authentiques", desc: "Seuls les clients ayant réellement commandé via la plateforme peuvent laisser un avis. Aucune note factice.", col: "#e2e221" },
                    ].map(({ Icon, title, desc, col }) => (
                      <div key={title} className="flex items-start gap-4 p-5 bg-[#f8f9f4] rounded-2xl hover:bg-white border border-transparent hover:border-[#e9eae5] transition-all">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: col + "20" }}>
                          <Icon className="w-5 h-5" style={{ color: col === "#e2e221" ? "#4a4a00" : col }} />
                        </div>
                        <div>
                          <p className="font-bold text-[#242421] text-sm mb-1">{title}</p>
                          <p className="text-[#5a5a57] text-xs leading-relaxed">{desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Main CTA card */}
            <div className="bg-[#242421] rounded-2xl p-6 text-white shadow-lg">
              <div className="space-y-2.5">
                <button onClick={() => openModal("post-request")}
                  className="w-full bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2">
                  <Zap className="w-4 h-4" /> Créer une demande
                </button>
                <button onClick={() => openModal("request-quote", { artisan: undefined })}
                  className="w-full bg-white/8 hover:bg-white/15 border border-white/15 text-white font-semibold py-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2">
                  <FileText className="w-4 h-4" /> Demander un devis gratuit
                </button>
              </div>
              <div className="mt-5 pt-4 border-t border-white/10 space-y-2">
                {[
                  { Icon: Shield, label: "Paiement 100% sécurisé" },
                  { Icon: BadgeCheck, label: "Profil vérifié par BeninArtisan" },
                  { Icon: Clock, label: "Réponse sous 1h en moyenne" },
                ].map(({ Icon, label }) => (
                  <div key={label} className="flex items-center gap-2.5 text-white/50 text-xs">
                    <Icon className="w-3.5 h-3.5 text-[#b6f022]/60 shrink-0" />{label}
                  </div>
                ))}
              </div>
            </div>

            {/* Premium info box */}
            <div className="bg-gradient-to-br from-[#386f21]/10 to-[#b6f022]/8 border border-[#b6f022]/25 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 bg-[#b6f022] rounded-lg flex items-center justify-center">
                  <Star className="w-3.5 h-3.5 text-[#242421]" />
                </div>
                <span className="font-bold text-[#242421] text-sm">Accès Premium</span>
              </div>
              <p className="text-[#5a5a57] text-xs leading-relaxed mb-4">
                Les clients <strong className="text-[#386f21]">Premium</strong> peuvent solliciter directement cet artisan depuis leur espace personnel — tout reste supervisé par BeninArtisan.
              </p>
              <a href="/abonnements" onClick={(e) => handleNavClick(e, () => setPage("abonnements"))}
                className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-black text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5">
                <ArrowRight className="w-3.5 h-3.5" /> Découvrir Premium
              </a>
            </div>

            {/* No direct contact — security notice */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
              <div className="flex items-start gap-3 mb-3">
                <Info className="w-4 h-4 text-[#386f21] shrink-0 mt-0.5" />
                <p className="text-xs text-[#5a5a57] leading-relaxed">
                  <strong className="text-[#242421]">Coordonnées non communiquées.</strong> Pour la protection de tous, les coordonnées directes (téléphone, email, WhatsApp) des artisans ne sont jamais visibles sur la plateforme.
                </p>
              </div>
              <p className="text-xs text-[#5a5a57] leading-relaxed">
                Toute communication se fait via la messagerie intégrée BeninArtisan, après création ou engagement d{"'"}une mission.
              </p>
            </div>

            {/* Artisan info */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#242421]/5">
              <h3 className="font-display font-bold text-[#242421] text-sm mb-4">Informations</h3>
              <div className="space-y-3">
                {currentArtisan.annees_experience != null && (
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-[#386f21] shrink-0" />
                    <span className="text-xs text-[#5a5a57]">{currentArtisan.annees_experience} ans d{"'"}expérience</span>
                  </div>
                )}
                {currentArtisan.nombre_travaux_realises != null && (
                  <div className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#386f21] shrink-0" />
                    <span className="text-xs text-[#5a5a57]">{currentArtisan.nombre_travaux_realises} missions réalisées</span>
                  </div>
                )}
                {currentArtisan.zone_intervention && (
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#386f21] shrink-0" />
                    <span className="text-xs text-[#5a5a57]">{currentArtisan.zone_intervention}</span>
                  </div>
                )}
              </div>
              <a href="/artisans" onClick={(e) => handleNavClick(e, () => setPage("artisans"))}
                className="mt-4 w-full text-xs text-[#386f21] font-semibold hover:text-[#6db916] transition-colors text-center py-1 block">
                Voir tous les artisans →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN PLACEHOLDER ───────────────────────────────────────────────────────

function AdminPlaceholder({ setPage }: { setPage: (p: Page) => void }) {
  return (
    <div className="min-h-screen bg-[#e9eae5] flex flex-col items-center justify-center p-8">
      <div className="bg-white rounded-3xl p-12 max-w-md w-full text-center shadow-sm border border-[#242421]/5">
        <div className="w-20 h-20 bg-[#242421] rounded-3xl flex items-center justify-center mx-auto mb-6">
          <LayoutDashboard className="w-10 h-10 text-[#b6f022]" />
        </div>
        <h1 className="font-display font-black text-3xl text-[#242421] mb-3">Dashboard Admin</h1>
        <p className="text-[#5a5a57] mb-2">Bienvenue dans l{"'"}espace administration de BeninArtisan.</p>
        <p className="text-[#5a5a57] text-sm mb-8">Cet espace sera prochainement complété avec la gestion des utilisateurs, la modération des profils artisans, les statistiques globales et les outils de support.</p>
        <div className="grid grid-cols-2 gap-3 mb-8 text-left">
          {["Gestion utilisateurs", "Validation artisans", "Statistiques globales", "Modération avis", "Gestion paiements", "Support client"].map((item) => (
            <div key={item} className="flex items-center gap-2 bg-[#e9eae5] rounded-xl px-3 py-2.5">
              <div className="w-2 h-2 rounded-full bg-[#b6f022]" />
              <span className="text-xs font-semibold text-[#5a5a57]">{item}</span>
            </div>
          ))}
        </div>
        <a href="/" onClick={(e) => handleNavClick(e, () => setPage("home"))} className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2">
          <ArrowRight className="w-4 h-4" /> Retour à l{"'"}accueil
        </a>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// AI ASSISTANT — AYA
// ═══════════════════════════════════════════════════════════════════════════════

const AYA_RESPONSES: [RegExp, string][] = [
  [/bonjour|salut|hello|hi|bonsoir/i, "Bonjour ! Je suis Aya, votre assistante BeninArtisan. Je peux vous aider à trouver un artisan, publier une demande, ou répondre à toutes vos questions. Par où commençons-nous ?"],
  [/trouver|chercher|artisan/i, "Pour trouver un artisan, utilisez la barre de recherche sur la page d'accueil. Filtrez par service (plomberie, électricité...), ville et disponibilité. Plus de 2 400 artisans vérifiés vous attendent !"],
  [/demande|publier|poster|besoin/i, "Publiez une demande en cliquant sur **'Publier une demande'** — c'est gratuit, sans engagement, et les artisans de votre zone vous répondent en moins de 30 min pour les urgences."],
  [/paiement|payer|mobile money|mtn|moov|stripe/i, "Nous acceptons MTN MoMo, Moov Money, Visa/Mastercard et PayPal. Votre paiement est sécurisé et n'est libéré à l'artisan qu'après validation de votre part. Remboursement garanti si problème."],
  [/vérifié|certifié|confiance|sécurité|fiable|vérifier/i, "Tous les artisans passent par une vérification stricte : identité, certifications professionnelles et historique. Le badge **'Vérifié'** garantit leur authenticité sur la plateforme."],
  [/urgence|urgent|rapide|vite|maintenant/i, "Pour une urgence, cochez **'Intervention urgente'** dans la recherche. Nos artisans disponibles interviennent sous 30 minutes en moyenne à Cotonou."],
  [/prix|tarif|coût|combien|devis/i, "Les tarifs indicatifs : Plomberie dès **15 000 FCFA/h**, Électricité dès **12 000 FCFA/h**, Peinture dès **18 000 FCFA/h**. Demandez un devis gratuit pour un prix précis."],
  [/artisan|devenir|rejoindre|s'inscrire/i, "Pour rejoindre notre réseau d'artisans, cliquez sur **'Devenir artisan'**. Inscription gratuite, validation sous 48h, et accès à des milliers de clients."],
  [/connexion|compte|se connecter|login|mot de passe/i, "Pour accéder à votre espace, connectez-vous avec votre email et mot de passe. Si vous n'avez pas encore de compte, vous pouvez en créer un en cliquant sur « Créer un compte »."],
  [/ville|cotonou|porto.?novo|bénin|abomey|parakou/i, "BeninArtisan couvre **12 villes** au Bénin : Cotonou, Porto-Novo, Abomey-Calavi, Parakou, Ouidah, Bohicon et plus encore. Avec 2 400+ artisans disponibles dans tout le pays."],
  [/avis|note|évaluation|commentaire/i, "Après chaque intervention, vous pouvez laisser un avis détaillé sur l'artisan. Les notes sont visibles par tous et aident la communauté à choisir les meilleurs professionnels."],
  [/litige|problème|plainte|annuler|remboursement/i, "En cas de problème, notre support est disponible 7j/7. Nous disposons d'un mécanisme de médiation équitable. Si le souci persiste, un remboursement intégral est garanti."],
  [/merci|super|parfait|excellent|bravo|cool/i, "Avec plaisir ! N'hésitez pas si vous avez d'autres questions. Bonne expérience sur BeninArtisan !"],
  [/aide|help|question|comment/i, "Je peux vous aider sur :\n• Trouver un artisan\n• Publier une demande\n• Comprendre les paiements\n• Devenir artisan\n• Les zones couvertes\n\nQue voulez-vous savoir ?"],
  [/service|catégorie|plomberie|électricité|peinture|climatisation|jardinage|menuiserie|nettoyage|serrurerie|déménagement/i, "Nous proposons 13 catégories de services : Plomberie, Électricité, Climatisation, Peinture, Jardinage, Menuiserie, Nettoyage, Serrurerie, Maçonnerie, Carrelage, Informatique, Rénovation et Grands travaux."],
];

const AYA_QUICK = [
  "Comment trouver un artisan ?",
  "Les artisans sont-ils vérifiés ?",
  "Comment fonctionne le paiement ?",
  "Accéder aux espaces démo",
];

function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1, from: "ai" as const,
      text: "Bonjour ! Je suis **Aya**, votre assistante IA BeninArtisan.\n\nJe suis là pour vous aider : trouver un artisan, publier une demande, comprendre le fonctionnement de la plateforme... Posez-moi vos questions !",
      time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => setUnread((u) => u + 1), 6000);
      return () => clearTimeout(timer);
    } else {
      setUnread(0);
    }
  }, [open]);

  const getAyaResponse = (msg: string): string => {
    for (const [pattern, response] of AYA_RESPONSES) {
      if (pattern.test(msg)) return response;
    }
    return "Je n'ai pas bien saisi votre question. Pouvez-vous reformuler ? Vous pouvez aussi cliquer sur l'une des suggestions ci-dessous, ou me poser des questions sur les artisans, les paiements, ou les services disponibles.";
  };

  const renderText = (text: string) => {
    return text.split("\n").map((line, i) => {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <span key={i}>
          {parts.map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
          {i < text.split("\n").length - 1 && <br />}
        </span>
      );
    });
  };

  const send = async (text: string) => {
    if (!text.trim() || typing) return;
    const now = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    setMessages((p) => [...p, { id: Date.now(), from: "user" as const, text: text.trim(), time: now }]);
    setInput("");
    setTyping(true);

    await new Promise((r) => setTimeout(r, 900 + Math.random() * 700));
    setTyping(false);

    const now2 = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    setMessages((p) => [...p, { id: Date.now() + 1, from: "ai" as const, text: getAyaResponse(text), time: now2 }]);
  };

  return (
    <>
      {/* Floating button */}
      {!open && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.5, type: "spring", stiffness: 300, damping: 22 }}
          onClick={() => { setOpen(true); setMinimized(false); setUnread(0); }}
          className="fixed bottom-5 left-5 z-50 flex items-center gap-2.5 bg-[#242421] hover:bg-[#1a1a18] text-white pl-3 pr-4 h-12 rounded-2xl shadow-2xl transition-all border border-white/10 group">
          <div className="relative">
            <div className="w-7 h-7 bg-[#b6f022] rounded-xl flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#242421]" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#6db916] rounded-full border-2 border-[#242421] animate-pulse" />
          </div>
          <div className="text-left">
            <p className="text-white font-bold text-xs leading-none">Aya</p>
            <p className="text-white/50 text-[10px] leading-none mt-0.5">Assistante IA</p>
          </div>
          {unread > 0 && (
            <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full text-[10px] font-black text-white flex items-center justify-center">
              {unread}
            </div>
          )}
        </motion.button>
      )}

      {/* Chat panel */}
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: "spring", damping: 28, stiffness: 340 }}
          className="fixed bottom-5 left-5 z-50 flex flex-col rounded-2xl shadow-2xl overflow-hidden border border-[#242421]/12"
          style={{ width: 340, height: minimized ? "auto" : 520, background: "#ffffff" }}>

          {/* Header */}
          <div className="bg-[#242421] px-4 py-3 flex items-center gap-3 shrink-0">
            <div className="relative w-9 h-9 shrink-0">
              <div className="w-9 h-9 bg-[#b6f022] rounded-xl flex items-center justify-center">
                <Sparkles className="w-4.5 h-4.5 text-[#242421]" style={{ width: 18, height: 18 }} />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#6db916] rounded-full border-2 border-[#242421]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold text-sm leading-none">Aya</p>
              <p className="text-white/45 text-[10px] mt-0.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#6db916] rounded-full inline-block" />
                En ligne · Assistante BeninArtisan
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setMinimized(!minimized)} className="w-7 h-7 flex items-center justify-center text-white/40 hover:text-white rounded-lg hover:bg-white/10 transition-colors">
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setOpen(false)} className="w-7 h-7 flex items-center justify-center text-white/40 hover:text-white rounded-lg hover:bg-white/10 transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ background: "#f8f9f4" }}>
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"} items-end gap-2`}>
                    {msg.from === "ai" && (
                      <div className="w-6 h-6 bg-[#b6f022] rounded-full flex items-center justify-center shrink-0 mb-0.5">
                        <Sparkles className="w-3 h-3 text-[#242421]" />
                      </div>
                    )}
                    <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.from === "user"
                        ? "bg-[#242421] text-white rounded-br-sm"
                        : "bg-white text-[#242421] shadow-sm rounded-bl-sm border border-[#e9eae5]"
                    }`}>
                      <div className="leading-relaxed">{renderText(msg.text)}</div>
                      <p className={`text-[10px] mt-1.5 ${msg.from === "user" ? "text-white/40 text-right" : "text-[#5a5a57]"}`}>{msg.time}</p>
                    </div>
                  </div>
                ))}
                {typing && (
                  <div className="flex items-end gap-2">
                    <div className="w-6 h-6 bg-[#b6f022] rounded-full flex items-center justify-center shrink-0">
                      <Sparkles className="w-3 h-3 text-[#242421]" />
                    </div>
                    <div className="bg-white rounded-2xl rounded-bl-sm px-4 py-3.5 shadow-sm border border-[#e9eae5] flex items-center gap-1.5">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="w-2 h-2 bg-[#b6f022] rounded-full animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.8s" }} />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Quick questions */}
              {messages.length <= 1 && (
                <div className="px-3 py-2.5 border-t border-[#e9eae5] bg-white">
                  <p className="text-[10px] font-bold text-[#5a5a57] uppercase tracking-wider mb-2">Questions fréquentes</p>
                  <div className="flex flex-wrap gap-1.5">
                    {AYA_QUICK.map((q) => (
                      <button key={q} onClick={() => send(q)}
                        className="text-[11px] bg-[#f0f1ec] hover:bg-[#b6f022]/20 hover:text-[#386f21] text-[#242421] font-medium px-2.5 py-1.5 rounded-lg transition-all border border-[#e9eae5] hover:border-[#b6f022]/40">
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input */}
              <div className="px-3 py-3 bg-white border-t border-[#e9eae5] flex gap-2 shrink-0">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(input)}
                  placeholder="Posez votre question à Aya..."
                  className="flex-1 bg-[#f8f9f4] rounded-xl px-3.5 py-2.5 text-sm text-[#242421] outline-none placeholder:text-[#5a5a57]/50 border border-transparent focus:border-[#b6f022]/60 transition-colors"
                />
                <button
                  onClick={() => send(input)}
                  disabled={!input.trim() || typing}
                  className="w-9 h-9 bg-[#b6f022] hover:bg-[#aadf3a] rounded-xl flex items-center justify-center shrink-0 disabled:opacity-40 transition-all active:scale-95">
                  <Send className="w-4 h-4 text-[#242421]" />
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </>
  );
}

// ─── FAQ ITEM COMPONENT ───────────────────────────────────────────────────────

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-[#242421]/5">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-[#f8f9f4] transition-colors">
        <span className="font-semibold text-[#242421] text-sm pr-4">{question}</span>
        <ChevronDown className={`w-4 h-4 text-[#5a5a57] shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-5 pb-5">
          <p className="text-[#5a5a57] text-sm leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
}

// ─── ABONNEMENTS PAGE ─────────────────────────────────────────────────────────

function AbonnementsPage({ setPage, openModal }: { setPage: (p: Page) => void; openModal: OpenModal }) {
  const features = [
    { label: "Accès catalogue complet", free: true, premium: true },
    { label: "Consultation profils artisans", free: true, premium: true },
    { label: "Création de demandes administrées", free: true, premium: true },
    { label: "Choix depuis la liste proposée", free: true, premium: true },
    { label: "Messagerie via BeninArtisan", free: true, premium: true },
    { label: "Suivi missions en temps réel", free: true, premium: true },
    { label: "Paiement sécurisé garanti", free: true, premium: true },
    { label: "Sollicitation directe supervisée", free: false, premium: true },
    { label: "Appel vidéo 5 min avec l'artisan", free: false, premium: true },
    { label: "Accès prioritaire aux artisans dispo", free: false, premium: true },
    { label: "Historique missions illimité", free: false, premium: true },
    { label: "Support client prioritaire", free: false, premium: true },
    { label: "Gestion multi-projets simultanés", free: false, premium: true },
  ];

  const plans = [
    {
      id: "free",
      name: "Gratuit",
      price: "0",
      unit: "FCFA",
      period: "toujours",
      desc: "Commencez à utiliser BeninArtisan sans engagement.",
      cta: "Commencer gratuitement",
      ctaAction: () => openModal("register-client"),
      color: "#e9eae5",
      textColor: "#242421",
      accent: "#386f21",
      popular: false,
    },
    {
      id: "premium",
      name: "Premium",
      price: "4 900",
      unit: "FCFA",
      period: "/ mois",
      desc: "La meilleure expérience pour clients réguliers et professionnels.",
      cta: "Passer Premium",
      ctaAction: () => openModal("post-request"),
      color: "#b6f022",
      textColor: "#242421",
      accent: "#386f21",
      popular: true,
    },
    {
      id: "entreprise",
      name: "Entreprise",
      price: "Sur",
      unit: "devis",
      period: "",
      desc: "Pour les structures avec des besoins réguliers et des équipes à gérer.",
      cta: "Nous contacter",
      ctaAction: () => openModal("support"),
      color: "#242421",
      textColor: "#ffffff",
      accent: "#b6f022",
      popular: false,
    },
  ];

  const faqItems = [
    { q: "Puis-je annuler mon abonnement Premium à tout moment ?", a: "Oui. Vous pouvez annuler depuis votre espace client à tout moment. Votre accès reste actif jusqu'à la fin de la période payée." },
    { q: "Comment fonctionne la sollicitation directe supervisée ?", a: "En Premium, vous pouvez contacter un artisan disponible depuis votre espace, via la messagerie intégrée. BeninArtisan supervise toujours l'échange pour vous protéger." },
    { q: "L'appel vidéo 5 min est-il inclus dans chaque mission ?", a: "Oui. Pour chaque nouvelle mission initiée en Premium, vous bénéficiez d'un appel vidéo de 5 minutes avec l'artisan choisi, avant confirmation." },
    { q: "Les artisans savent-ils que je suis Premium ?", a: "Oui. Les artisans voient l'indication \"Client Premium\" et traitent ces demandes en priorité." },
  ];

  return (
    <div className="min-h-screen bg-[#e9eae5] pt-20 lg:pt-24">
      {/* Hero */}
      <div className="bg-[#242421] py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-1.5 bg-[#b6f022]/15 border border-[#b6f022]/25 text-[#b6f022] text-xs font-bold px-3 py-1.5 rounded-full mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Abonnements
            </span>
            <h1 className="font-display font-black text-3xl sm:text-5xl text-white mb-5 leading-tight">
              Choisissez votre façon<br />
              <span className="text-[#b6f022]">d{"'"}accéder aux artisans</span>
            </h1>
            <p className="text-white/55 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              BeninArtisan est accessible gratuitement. Passez Premium pour une expérience encore plus directe et prioritaire.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Plans */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan, i) => (
            <motion.div key={plan.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className={`relative rounded-3xl overflow-hidden shadow-lg ${plan.popular ? "md:scale-105 shadow-2xl shadow-[#b6f022]/20" : ""}`}
              style={{ backgroundColor: plan.color }}>
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 text-center py-2 bg-[#386f21] text-white text-xs font-black tracking-widest uppercase">
                  Recommandé
                </div>
              )}
              <div className={`p-7 ${plan.popular ? "pt-10" : ""}`}>
                <h2 className="font-display font-black text-xl mb-1" style={{ color: plan.textColor }}>{plan.name}</h2>
                <p className="text-sm mb-5 opacity-60" style={{ color: plan.textColor }}>{plan.desc}</p>
                <div className="mb-6">
                  <span className="font-display font-black text-4xl" style={{ color: plan.id === "premium" ? "#386f21" : plan.accent }}>{plan.price}</span>
                  <span className="text-sm ml-1 opacity-50" style={{ color: plan.textColor }}>{plan.unit} {plan.period}</span>
                </div>
                <button onClick={plan.ctaAction}
                  className="w-full py-3.5 rounded-2xl font-black text-sm transition-all active:scale-95"
                  style={{ backgroundColor: plan.id === "free" ? "#242421" : plan.id === "premium" ? "#386f21" : "#b6f022", color: plan.id === "entreprise" ? "#242421" : "#ffffff" }}>
                  {plan.cta}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Features comparison table */}
        <div className="mt-12 bg-white rounded-3xl shadow-sm border border-[#242421]/5 overflow-hidden">
          <div className="grid grid-cols-3 bg-[#242421] text-white text-sm font-bold">
            <div className="p-5">Fonctionnalités</div>
            <div className="p-5 text-center text-white/50">Gratuit</div>
            <div className="p-5 text-center text-[#b6f022]">Premium</div>
          </div>
          {features.map((f, i) => (
            <div key={f.label} className={`grid grid-cols-3 text-sm ${i % 2 === 0 ? "bg-white" : "bg-[#f8f9f4]"} border-b border-[#e9eae5] last:border-0`}>
              <div className="p-4 text-[#242421] font-medium">{f.label}</div>
              <div className="p-4 flex items-center justify-center">
                {f.free ? <Check className="w-5 h-5 text-[#6db916]" /> : <X className="w-4 h-4 text-[#5a5a57]/30" />}
              </div>
              <div className="p-4 flex items-center justify-center">
                {f.premium ? <Check className="w-5 h-5 text-[#6db916]" /> : <X className="w-4 h-4 text-[#5a5a57]/30" />}
              </div>
            </div>
          ))}
        </div>

        {/* Reassurance strip */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { Icon: Shield, label: "Paiement sécurisé", sub: "Aucun débit sans votre accord" },
            { Icon: RefreshCw, label: "Résiliation libre", sub: "Annulez quand vous voulez" },
            { Icon: BadgeCheck, label: "Artisans vérifiés", sub: "Tous les plans confondus" },
            { Icon: Headphones, label: "Support humain", sub: "Équipe basée à Cotonou" },
          ].map(({ Icon, label, sub }) => (
            <div key={label} className="bg-white rounded-2xl p-5 text-center shadow-sm border border-[#242421]/5">
              <Icon className="w-6 h-6 text-[#386f21] mx-auto mb-2" />
              <p className="font-bold text-[#242421] text-sm">{label}</p>
              <p className="text-xs text-[#5a5a57] mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-12">
          <h2 className="font-display font-bold text-2xl text-[#242421] mb-6 text-center">Questions fréquentes</h2>
          <div className="space-y-3 max-w-3xl mx-auto">
            {faqItems.map((item, i) => (
              <FAQItem key={i} question={item.q} answer={item.a} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── BLOG PAGE ────────────────────────────────────────────────────────────────

function BlogPage({ setPage }: { setPage: (p: Page) => void }) {
  const [catFilter, setCatFilter] = useState("Tous");
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [likes, setLikes] = useState<Record<string, number>>({});
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [likeLoading, setLikeLoading] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentSent, setCommentSent] = useState(false);

  const { data, loading, error, refetch: retry } = useFetch(() => blogApi.list(), []);
  const allPosts: BlogPost[] = data?.data || [];

  // Derive categories from API data
  const apiCats = Array.from(new Set(allPosts.map((p) => p.categorie).filter(Boolean))) as string[];
  const cats = ["Tous", ...apiCats];
  const filtered = catFilter === "Tous" ? allPosts : allPosts.filter((p) => p.categorie === catFilter);

  async function handleLike(postId: string, currentTotal: number) {
    if (likeLoading) return;
    setLikeLoading(true);
    try {
      const res = await blogApi.toggleLike(postId);
      setLiked((prev) => ({ ...prev, [postId]: res.data.liked }));
      setLikes((prev) => ({ ...prev, [postId]: res.data.total_likes }));
    } catch {
      // silently ignore
    } finally {
      setLikeLoading(false);
    }
  }

  async function handleComment(postId: string) {
    const text = commentText.trim();
    if (!text || commentLoading) return;
    setCommentLoading(true);
    try {
      await blogApi.comment(postId, text);
      setCommentText("");
      setCommentSent(true);
      setTimeout(() => setCommentSent(false), 3000);
    } catch {
      // silently ignore
    } finally {
      setCommentLoading(false);
    }
  }

  if (selectedPost) {
    const img = selectedPost.image_couverture || selectedPost.image;
    const excerpt = selectedPost.extrait || selectedPost.contenu?.slice(0, 200);
    const postLikes = likes[selectedPost.id] ?? selectedPost.total_likes;
    const isLiked = liked[selectedPost.id] ?? false;
    return (
      <div className="min-h-screen bg-[#e9eae5] pt-20 lg:pt-24">
        <div className="bg-[#242421] border-b border-white/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3">
            <button onClick={() => setSelectedPost(null)} className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-[#b6f022] font-medium transition-colors">
              <ChevronLeft className="w-3.5 h-3.5" /> Retour au blog
            </button>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {selectedPost.categorie && (
            <span className="text-xs font-bold text-[#386f21] bg-[#b6f022]/15 px-3 py-1 rounded-full">{selectedPost.categorie}</span>
          )}
          <h1 className="font-display font-black text-2xl sm:text-4xl text-[#242421] mt-4 mb-3 leading-tight">{selectedPost.titre}</h1>
          <div className="flex items-center gap-3 text-sm text-[#5a5a57] mb-6">
            {selectedPost.auteur && <span>{selectedPost.auteur.prenom} {selectedPost.auteur.nom}</span>}
            <span>·</span>
            <span>{(selectedPost.published_at || selectedPost.created_at).slice(0, 10)}</span>
          </div>
          {img && (
            <div className="aspect-[16/7] bg-[#e9eae5] rounded-2xl overflow-hidden mb-8">
              <img src={img} alt={selectedPost.titre} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="bg-white rounded-2xl p-7 sm:p-10 shadow-sm">
            {excerpt && <p className="text-[#5a5a57] leading-relaxed mb-5 italic border-l-4 border-[#b6f022] pl-4">{excerpt}</p>}
            <div className="text-[#5a5a57] leading-relaxed whitespace-pre-line">{selectedPost.contenu}</div>
            {selectedPost.tags && (
              <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-[#e9eae5]">
                {selectedPost.tags.split(",").map((tag) => tag.trim()).filter(Boolean).map((tag) => (
                  <span key={tag} className="text-xs bg-[#e9eae5] text-[#5a5a57] px-3 py-1 rounded-full">{tag}</span>
                ))}
              </div>
            )}
            {/* Like button */}
            <div className="flex items-center gap-3 mt-6 pt-5 border-t border-[#e9eae5]">
              <button
                onClick={() => handleLike(selectedPost.id, postLikes)}
                disabled={likeLoading}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all active:scale-95 disabled:opacity-60 ${isLiked ? "bg-red-50 text-red-500 border border-red-200" : "bg-[#e9eae5] text-[#5a5a57] hover:bg-red-50 hover:text-red-500"}`}>
                <Heart className={`w-4 h-4 ${isLiked ? "fill-red-500" : ""}`} />
                {postLikes > 0 ? `${postLikes} j'aime` : "J'aime"}
              </button>
            </div>
          </div>

          {/* Comment section */}
          <div className="bg-white rounded-2xl p-7 sm:p-10 shadow-sm mt-6">
            <h3 className="font-display font-bold text-[#242421] text-base mb-5">Laisser un commentaire</h3>
            {commentSent ? (
              <div className="flex items-center gap-2 text-[#386f21] text-sm font-semibold py-4">
                <Check className="w-4 h-4" /> Commentaire envoyé, merci !
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Partagez votre avis sur cet article..."
                  rows={3}
                  className="w-full border border-[#e9eae5] rounded-xl px-4 py-3 text-sm text-[#242421] placeholder:text-[#5a5a57]/50 resize-none focus:outline-none focus:border-[#b6f022] transition-colors"
                />
                <button
                  onClick={() => handleComment(selectedPost.id)}
                  disabled={!commentText.trim() || commentLoading}
                  className="self-end bg-[#b6f022] hover:bg-[#aadf3a] disabled:opacity-50 text-[#242421] text-sm font-bold px-6 py-2.5 rounded-xl transition-all active:scale-95 flex items-center gap-2">
                  {commentLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Envoi...</> : "Publier"}
                </button>
              </div>
            )}
          </div>

          <p className="text-xs text-center text-[#5a5a57] mt-6">Pour toute question, consultez notre <a href="/aide" onClick={(e) => handleNavClick(e, () => setPage("aide"))} className="text-[#386f21] font-semibold hover:underline">Aide & Support</a>.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e9eae5] pt-20 lg:pt-24">
      {/* Hero */}
      <div className="bg-[#242421] py-14 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-1.5 bg-[#b6f022]/15 border border-[#b6f022]/25 text-[#b6f022] text-xs font-bold px-3 py-1.5 rounded-full mb-5">
              <Newspaper className="w-3.5 h-3.5" /> Blog & Conseils
            </span>
            <h1 className="font-display font-black text-3xl sm:text-5xl text-white mb-4 leading-tight">
              Conseils, guides &<br /><span className="text-[#b6f022]">bonnes pratiques</span>
            </h1>
            <p className="text-white/50 text-base max-w-xl mx-auto">Tout ce que vous devez savoir pour réussir vos travaux, choisir un bon artisan et gérer votre domicile.</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Category filter — only shown when API returns categories */}
        {cats.length > 1 && (
          <div className="flex gap-2 flex-wrap mb-8">
            {cats.map((c) => (
              <button key={c} onClick={() => setCatFilter(c)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${catFilter === c ? "bg-[#242421] text-white" : "bg-white text-[#5a5a57] hover:bg-[#e9eae5] border border-[#e9eae5]"}`}>
                {c}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <div key={i} className="rounded-2xl bg-white h-80 animate-pulse" />)}
          </div>
        ) : error ? (
          <ErrorState error={error} label="Impossible de charger les articles." onRetry={retry} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Newspaper} title="Aucun article" description="Les articles du blog seront publiés prochainement." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((post, i) => {
              const img = post.image_couverture || post.image;
              const excerpt = post.extrait || post.contenu?.slice(0, 120);
              return (
                <motion.button key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  onClick={() => setSelectedPost(post)}
                  className="text-left bg-white rounded-2xl overflow-hidden shadow-sm border border-[#242421]/5 hover:shadow-lg hover:border-[#b6f022]/30 transition-all group">
                  <div className="aspect-[16/9] bg-[#e9eae5] overflow-hidden">
                    {img
                      ? <img src={img} alt={post.titre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      : <div className="w-full h-full flex items-center justify-center"><Newspaper className="w-10 h-10 text-[#5a5a57]/30" /></div>}
                  </div>
                  <div className="p-5">
                    {post.categorie && <span className="text-xs font-bold text-[#386f21] bg-[#b6f022]/12 px-2.5 py-1 rounded-full">{post.categorie}</span>}
                    <h3 className="font-display font-bold text-[#242421] text-base mt-3 mb-2 leading-snug group-hover:text-[#386f21] transition-colors">{post.titre}</h3>
                    {excerpt && <p className="text-[#5a5a57] text-xs leading-relaxed line-clamp-2 mb-4">{excerpt}</p>}
                    <div className="flex items-center justify-between text-xs text-[#5a5a57]">
                      <span>{(post.published_at || post.created_at).slice(0, 10)}</span>
                      {post.total_likes > 0 && <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {post.total_likes}</span>}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── AIDE PAGE ────────────────────────────────────────────────────────────────

const AIDE_FAQS = [
  {
    cat: "Commandes & Demandes",
    items: [
      { q: "Comment créer une demande de service ?", a: "Cliquez sur \"J'ai besoin d'un artisan\" ou \"Configurer cette prestation\" depuis le catalogue. Remplissez le formulaire (type de service, ville, date souhaitée, description). BeninArtisan valide et vous propose des artisans disponibles." },
      { q: "Puis-je modifier ou annuler ma demande ?", a: "Oui, depuis votre espace client > Mes demandes. Tant qu'aucun artisan n'a accepté la mission, vous pouvez modifier ou annuler sans frais." },
      { q: "Combien de temps avant que j'aie des propositions d'artisans ?", a: "En général, vous recevez des propositions dans les 2 à 24h suivant la validation de votre demande par notre équipe." },
    ],
  },
  {
    cat: "Paiement & Sécurité",
    items: [
      { q: "Quand mon paiement est-il effectué ?", a: "Le paiement est déclenché uniquement après votre validation de la fin de mission. Votre argent est retenu par BeninArtisan jusqu'à ce moment." },
      { q: "Quels moyens de paiement sont acceptés ?", a: "MTN Mobile Money, Moov Money, Visa/Mastercard, et virement bancaire pour les grands travaux." },
      { q: "Que se passe-t-il si je suis insatisfait ?", a: "Contactez notre support dans les 48h suivant la mission. BeninArtisan procède à une médiation. En cas de prestation non réalisée, vous êtes remboursé intégralement." },
    ],
  },
  {
    cat: "Comptes & Profils",
    items: [
      { q: "Comment créer un compte client ?", a: "Cliquez sur \"Connexion\" puis \"Créer un compte\". Renseignez votre email, un mot de passe, votre prénom et ville. Votre compte est actif immédiatement." },
      { q: "Les coordonnées des artisans sont-elles visibles ?", a: "Non. Les téléphones, emails et WhatsApp des artisans ne sont jamais affichés publiquement. Toutes les communications passent par la messagerie intégrée BeninArtisan." },
      { q: "Comment devenir artisan sur la plateforme ?", a: "Cliquez sur \"Devenir artisan\" et remplissez le formulaire d'inscription. Notre équipe vérifie vos informations (identité, certifications, expérience) avant activation de votre profil." },
    ],
  },
];

function AidePage({ setPage, openModal }: { setPage: (p: Page) => void; openModal: OpenModal }) {
  const [openCat, setOpenCat] = useState<string | null>("Commandes & Demandes");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#e9eae5] pt-20 lg:pt-24">
      {/* Hero */}
      <div className="bg-[#242421] py-14 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-1.5 bg-[#b6f022]/15 border border-[#b6f022]/25 text-[#b6f022] text-xs font-bold px-3 py-1.5 rounded-full mb-5">
              <HelpCircle className="w-3.5 h-3.5" /> Centre d{"'"}aide
            </span>
            <h1 className="font-display font-black text-3xl sm:text-5xl text-white mb-4 leading-tight">
              Comment pouvons-nous<br /><span className="text-[#b6f022]">vous aider ?</span>
            </h1>
            <p className="text-white/50 text-base max-w-xl mx-auto mb-8">Trouvez des réponses aux questions fréquentes ou contactez directement notre équipe.</p>
            {/* Quick links */}
            <div className="flex flex-wrap gap-3 justify-center">
              {["Créer une demande", "Mon paiement", "Mon compte", "Contacter le support"].map((label) => (
                <button key={label} onClick={() => label === "Contacter le support" ? openModal("support") : null}
                  className="bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-medium px-4 py-2 rounded-full transition-all">
                  {label}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* FAQ */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="font-display font-bold text-xl text-[#242421]">Questions fréquentes</h2>
            {AIDE_FAQS.map((section) => (
              <div key={section.cat} className="bg-white rounded-2xl shadow-sm border border-[#242421]/5 overflow-hidden">
                <button
                  onClick={() => setOpenCat(openCat === section.cat ? null : section.cat)}
                  className="w-full flex items-center justify-between p-5 font-display font-bold text-[#242421] text-sm hover:bg-[#f8f9f4] transition-colors">
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-[#386f21]" />
                    {section.cat}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-[#5a5a57] transition-transform ${openCat === section.cat ? "rotate-180" : ""}`} />
                </button>
                {openCat === section.cat && (
                  <div className="divide-y divide-[#e9eae5] border-t border-[#e9eae5]">
                    {section.items.map((item, idx) => (
                      <div key={idx}>
                        <button
                          onClick={() => setOpenIdx(openIdx === idx && openCat === section.cat ? null : idx)}
                          className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[#f8f9f4] transition-colors">
                          <span className="font-medium text-[#242421] text-sm pr-4">{item.q}</span>
                          <ChevronDown className={`w-4 h-4 text-[#5a5a57] shrink-0 transition-transform ${openIdx === idx ? "rotate-180" : ""}`} />
                        </button>
                        {openIdx === idx && (
                          <div className="px-5 pb-4">
                            <p className="text-[#5a5a57] text-sm leading-relaxed">{item.a}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Contact sidebar */}
          <div className="space-y-5">
            <div className="bg-[#242421] rounded-2xl p-6 text-white">
              <div className="w-10 h-10 bg-[#b6f022]/15 rounded-xl flex items-center justify-center mb-4">
                <Headphones className="w-5 h-5 text-[#b6f022]" />
              </div>
              <h3 className="font-display font-bold text-white mb-2">Support humain</h3>
              <p className="text-white/50 text-xs leading-relaxed mb-5">Notre équipe est basée à Cotonou. Nous répondons en moyenne en 2h ouvrées.</p>
              <button onClick={() => openModal("support")}
                className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-black py-3 rounded-xl text-sm transition-all">
                Contacter le support
              </button>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#242421]/5">
              <h3 className="font-display font-bold text-[#242421] text-sm mb-4">Ressources utiles</h3>
              <div className="space-y-2">
                {[
                  { label: "Comment créer une demande", icon: Zap },
                  { label: "Guide paiement sécurisé", icon: Shield },
                  { label: "Abonnements & tarifs", icon: Tag },
                  { label: "Devenir artisan", icon: Users },
                ].map(({ label, icon: Icon }) =>
                  label === "Abonnements & tarifs" ? (
                    <a key={label} href="/abonnements" onClick={(e) => handleNavClick(e, () => setPage("abonnements"))}
                      className="w-full flex items-center gap-3 py-2.5 px-3 hover:bg-[#f0f1ec] rounded-xl text-left transition-colors group">
                      <Icon className="w-4 h-4 text-[#386f21] shrink-0" />
                      <span className="text-sm text-[#242421] font-medium group-hover:text-[#386f21] transition-colors">{label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#b6f022] ml-auto shrink-0" />
                    </a>
                  ) : (
                    <button key={label} disabled
                      className="w-full flex items-center gap-3 py-2.5 px-3 rounded-xl text-left group opacity-60 cursor-default">
                      <Icon className="w-4 h-4 text-[#386f21] shrink-0" />
                      <span className="text-sm text-[#242421] font-medium">{label}</span>
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="bg-[#b6f022]/10 border border-[#b6f022]/25 rounded-2xl p-5">
              <p className="text-xs text-[#5a5a57] leading-relaxed">
                <strong className="text-[#242421]">Urgence ?</strong> Si votre situation nécessite une intervention immédiate, créez une demande en sélectionnant <strong className="text-[#386f21]">Intervention urgente</strong> pour être traité en priorité.
              </p>
              <button onClick={() => openModal("post-request")}
                className="mt-3 w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-black text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Demande urgente
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────

// ─── Routage URL ────────────────────────────────────────────────────────────
// L'app n'a historiquement qu'une seule URL ("/") : la page affichée vit dans
// un simple useState, jamais reflété dans la barre d'adresse. Résultat :
// actualiser la page (F5), utiliser retour/avant du navigateur, ou partager un
// lien vers un artisan/une page précise ramène toujours à l'accueil. On
// synchronise donc `page`/`profileId`/`serviceCategoryId` avec l'History API
// du navigateur (sans dépendance supplémentaire — react-router est présent
// dans package.json mais non utilisé ; on reste sur ce système léger pour ne
// pas avoir à réécrire tous les points d'appel de setPage/setProfileId déjà
// disséminés dans l'app).
const PAGE_TO_PATH: Record<Page, string> = {
  "home": "/",
  "services": "/services",
  "artisans": "/artisans",
  "profile": "/artisans", // le segment /:id est ajouté séparément (profileId)
  "abonnements": "/abonnements",
  "blog": "/blog",
  "aide": "/aide",
  "client-space": "/espace-client",
  "artisan-space": "/espace-artisan",
  "admin-space": "/admin",
  "admin-placeholder": "/admin",
  "partner-space": "/espace-partenaire",
};

function buildPath(page: Page, profileId: string, serviceCategoryId: string | null): string {
  if (page === "profile" && profileId) return `/artisans/${profileId}`;
  if (page === "services" && serviceCategoryId) return `/services?categorie=${encodeURIComponent(serviceCategoryId)}`;
  return PAGE_TO_PATH[page] ?? "/";
}

function parseLocation(): { page: Page; profileId: string; serviceCategoryId: string | null } {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(window.location.search);
  const segments = path.split("/").filter(Boolean); // ex: ["artisans", "<uuid>"]

  if (segments[0] === "artisans" && segments[1]) {
    return { page: "profile", profileId: segments[1], serviceCategoryId: null };
  }
  const entry = (Object.entries(PAGE_TO_PATH) as [Page, string][]).find(([p, url]) => p !== "profile" && url === `/${segments[0] ?? ""}`.replace("//", "/"));
  const page: Page = segments.length === 0 ? "home" : (entry?.[0] ?? "home");
  return { page, profileId: "", serviceCategoryId: page === "services" ? params.get("categorie") : null };
}

export default function App() {
  const store = useAppStoreRoot();
  const initialLocation = useRef(parseLocation()).current;
  const [page, setPage] = useState<Page>(initialLocation.page);
  const [profileId, setProfileId] = useState<string>(initialLocation.profileId);
  // Permet à ProfilePage ("Contacter") d'ouvrir directement l'onglet Messages
  // de l'espace client après avoir créé une conversation.
  const [pendingClientPage, setPendingClientPage] = useState<ClientPage | undefined>(undefined);
  const [serviceCategoryId, setServiceCategoryId] = useState<string | null>(initialLocation.serviceCategoryId);
  const [modal, setModal] = useState<{ type: ModalType; data?: { artisan?: Artisan; onNavigate?: (page: Page) => void; prefillCategoryId?: string; prefillPrestationIds?: string[] } } | null>(null);
  const isSyncingFromHistory = useRef(false);

  const openModal: OpenModal = (type, data) => setModal({ type, data: { ...data, onNavigate: setPage } });
  const closeModal = () => setModal(null);

  // Reflète page/profileId/serviceCategoryId dans l'URL à chaque navigation
  // interne, pour que F5, le partage de lien et retour/avant fonctionnent.
  useEffect(() => {
    const path = buildPath(page, profileId, serviceCategoryId);
    if (isSyncingFromHistory.current) { isSyncingFromHistory.current = false; return; }
    if (path !== window.location.pathname + window.location.search) {
      window.history.pushState(null, "", path);
    }
  }, [page, profileId, serviceCategoryId]);

  // Retour/avant du navigateur : relit l'URL et remet à jour l'état React
  // sans repousser une nouvelle entrée d'historique.
  useEffect(() => {
    const onPopState = () => {
      const loc = parseLocation();
      isSyncingFromHistory.current = true;
      setPage(loc.page);
      setProfileId(loc.profileId);
      setServiceCategoryId(loc.serviceCategoryId);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Redirect to home on session expiry
  useEffect(() => {
    if (!store.authLoading && !store.currentUser && (page === "client-space" || page === "artisan-space" || page === "admin-space" || page === "partner-space")) {
      setPage("home");
    }
  }, [store.authLoading, store.currentUser, page]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const isDashboard = page === "client-space" || page === "artisan-space" || page === "admin-space" || page === "admin-placeholder" || page === "partner-space";

  // Show nothing while restoring session
  if (store.authLoading) {
    return (
      <div className="min-h-screen bg-[#e9eae5] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-[#b6f022] rounded-2xl flex items-center justify-center">
            <Wrench className="w-6 h-6 text-[#242421]" />
          </div>
          <Loader2 className="w-5 h-5 animate-spin text-[#386f21]" />
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider value={store}>
      <div className="min-h-screen" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        <style>{`
          .font-display { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
          ::-webkit-scrollbar { width: 5px; height: 5px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: rgba(36,36,33,0.18); border-radius: 3px; }
          ::-webkit-scrollbar-thumb:hover { background: rgba(36,36,33,0.32); }
          * { scrollbar-width: thin; scrollbar-color: rgba(36,36,33,0.18) transparent; }
        `}</style>

        {!isDashboard && <Header page={page} setPage={setPage} setServiceCategoryId={setServiceCategoryId} setProfileId={setProfileId} openModal={openModal} />}

        <main>
          {page === "home" && <HomePage setPage={setPage} setProfileId={setProfileId} setServiceCategoryId={setServiceCategoryId} openModal={openModal} />}
          {page === "services" && <ServicesPage setPage={setPage} initialCategoryId={serviceCategoryId} openModal={openModal} />}
          {page === "artisans" && <ArtisansPage setPage={setPage} setProfileId={setProfileId} />}
          {page === "profile" && <ProfilePage artisanId={profileId} setPage={setPage} setClientPage={setPendingClientPage} openModal={openModal} />}
          {page === "abonnements" && <AbonnementsPage setPage={setPage} openModal={openModal} />}
          {page === "blog" && <BlogPage setPage={setPage} />}
          {page === "aide" && <AidePage setPage={setPage} openModal={openModal} />}
          {page === "client-space" && <ClientSpace setPage={setPage} openModal={openModal} initialClientPage={pendingClientPage} />}
          {page === "artisan-space" && <ArtisanSpace setPage={setPage} openModal={openModal} />}
          {page === "partner-space" && <PartnerSpace setPage={setPage} openModal={openModal} />}
          {page === "admin-space" && <AdminSpace setPage={setPage} />}
          {page === "admin-placeholder" && <AdminPlaceholder setPage={setPage} />}
        </main>

        {!isDashboard && <Footer setPage={setPage} openModal={openModal} />}

        {modal && <ModalRenderer modal={modal} onClose={closeModal} openModal={openModal} />}
        <AIAssistant />
        <Toaster position="top-right" richColors closeButton duration={3000} />
      </div>
    </AppContext.Provider>
  );
}
