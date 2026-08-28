import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  AlertCircle, Check, Loader2, Star, X,
  Zap, Building2, Wrench, Droplets, Plug, Paintbrush, Wind, Trees, Hammer, Truck, Home, Briefcase, Package,
} from "lucide-react";

// ─── CATEGORY ICON RESOLVER ───────────────────────────────────────────────────
// Le champ `icone` d'une catégorie est une chaîne libre saisie côté admin
// (ex: "lightning", "brick-wall", "wrench"), pas un emoji ni un composant.
// On la fait correspondre à une icône lucide-react connue, avec un repli sûr
// (Package) pour ne jamais afficher du texte brut qui casse la mise en page.
// Partagé entre App.tsx et modals.tsx (catalogue de catégories utilisé aux
// deux endroits) pour éviter deux implémentations qui divergent.
const CATEGORY_ICON_MAP: Record<string, React.ElementType> = {
  lightning: Zap, zap: Zap, bolt: Zap, electricite: Zap, "électricité": Zap, electricity: Zap,
  "brick-wall": Building2, brickwall: Building2, maconnerie: Building2, "maçonnerie": Building2, construction: Building2, building: Building2,
  wrench: Wrench, mecanique: Wrench, "mécanique": Wrench, soudure: Wrench, ferronnerie: Wrench,
  droplet: Droplets, droplets: Droplets, plomberie: Droplets, plumbing: Droplets, water: Droplets,
  plug: Plug,
  paintbrush: Paintbrush, "paint-brush": Paintbrush, peinture: Paintbrush, painting: Paintbrush,
  wind: Wind, climatisation: Wind, clim: Wind,
  trees: Trees, tree: Trees, jardinage: Trees, garden: Trees,
  hammer: Hammer, menuiserie: Hammer, carpentry: Hammer,
  truck: Truck, livraison: Truck, delivery: Truck,
  home: Home, maison: Home,
  briefcase: Briefcase, bureau: Briefcase,
};
export function resolveCategoryIcon(icone?: string | null): React.ElementType {
  if (!icone) return Package;
  return CATEGORY_ICON_MAP[icone.trim().toLowerCase()] ?? Package;
}

// Liste courte (un slug canonique par icône) utilisée par le sélecteur visuel
// d'icône côté admin — évite de faire deviner un mot-clé texte à l'utilisateur
// en lui montrant directement les icônes disponibles, cliquables.
export const CATEGORY_ICON_OPTIONS: { slug: string; label: string; Icon: React.ElementType }[] = [
  { slug: "lightning", label: "Électricité", Icon: Zap },
  { slug: "brick-wall", label: "Maçonnerie", Icon: Building2 },
  { slug: "wrench", label: "Mécanique", Icon: Wrench },
  { slug: "droplet", label: "Plomberie", Icon: Droplets },
  { slug: "plug", label: "Électroménager", Icon: Plug },
  { slug: "paintbrush", label: "Peinture", Icon: Paintbrush },
  { slug: "wind", label: "Climatisation", Icon: Wind },
  { slug: "trees", label: "Jardinage", Icon: Trees },
  { slug: "hammer", label: "Menuiserie", Icon: Hammer },
  { slug: "truck", label: "Livraison", Icon: Truck },
  { slug: "home", label: "Maison", Icon: Home },
  { slug: "briefcase", label: "Bureau", Icon: Briefcase },
];

// ─── TYPES ────────────────────────────────────────────────────────────────────

export type Page = "home" | "services" | "artisans" | "profile" | "abonnements" | "blog" | "aide" | "client-space" | "artisan-space" | "admin-space" | "admin-placeholder" | "partner-space";
export type ClientPage = "dashboard" | "requests" | "request-detail" | "quotes" | "messages" | "payments" | "favorites" | "subscription" | "client-profile" | "support";
export type ModalType =
  | "login"
  | "register-client"
  | "register-artisan"
  | "post-request"
  | "contact-artisan"
  | "request-quote"
  | "booking"
  | "leave-review"
  | "support"
  | "forgot-password"
  | "partnership"
  | "premium-payment";

export interface Artisan {
  id: number;
  name: string;
  job: string;
  loc: string;
  rating: number;
  reviews: number;
  price: string;
  avail: boolean;
  verified: boolean;
  img: string;
  badges: string[];
  cats: string[];
  desc: string;
}

export type OpenModal = (type: ModalType, data?: {
  artisan?: Artisan; onNavigate?: (page: Page) => void; missionId?: string;
  // Pré-remplissage du configurateur "J'ai besoin d'un artisan" (post-request)
  // quand on y arrive depuis la page Services avec une catégorie/des
  // prestations déjà cochées — évite de faire tout resélectionner à l'utilisateur.
  prefillCategoryId?: string; prefillPrestationIds?: string[];
}) => void;

// ─── FORM ATOMS ──────────────────────────────────────────────────────────────

export const inputBase = "w-full border rounded-xl px-4 py-3 text-sm text-[#242421] bg-white outline-none transition-all placeholder:text-[#242421]/30";
export const inputNormal = `${inputBase} border-[#242421]/12 focus:border-[#b6f022] focus:ring-2 focus:ring-[#b6f022]/15`;
export const inputError = `${inputBase} border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-400/15`;

export function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
      <AlertCircle className="w-3 h-3 shrink-0" />{msg}
    </p>
  );
}

export function FormInput({ label, error, hint, ...props }: { label: string; error?: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">{label}</label>
      <input className={error ? inputError : inputNormal} {...props} />
      {hint && !error && <p className="text-xs text-[#5a5a57]">{hint}</p>}
      <FieldError msg={error} />
    </div>
  );
}

export function FormTextarea({ label, error, rows = 3, ...props }: { label: string; error?: string; rows?: number } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">{label}</label>
      <textarea rows={rows} className={`${error ? inputError : inputNormal} resize-none`} {...props} />
      <FieldError msg={error} />
    </div>
  );
}

export function Checkbox({ checked, onChange, children, error }: { checked: boolean; onChange: () => void; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label className="flex items-start gap-3 cursor-pointer">
        <div onClick={onChange} className={`shrink-0 w-5 h-5 rounded mt-0.5 flex items-center justify-center border-2 transition-all ${checked ? "bg-[#b6f022] border-[#b6f022]" : error ? "border-red-400" : "border-[#242421]/20"}`}>
          {checked && <Check className="w-3 h-3 text-[#242421]" />}
        </div>
        <span className="text-xs text-[#5a5a57] leading-relaxed">{children}</span>
      </label>
      <FieldError msg={error} />
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <div onClick={onChange} className={`w-11 h-6 rounded-full relative transition-colors ${checked ? "bg-[#b6f022]" : "bg-[#d4d5cf]"}`}>
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${checked ? "left-6" : "left-1"}`} />
      </div>
      <span className="text-sm font-medium text-[#242421]">{label}</span>
    </label>
  );
}

export function StepBar({ step, total, labels }: { step: number; total: number; labels?: string[] }) {
  return (
    <div className="px-6 pt-5 pb-0">
      <div className="flex gap-1 mb-2">
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i < step ? "bg-[#b6f022]" : "bg-[#242421]/10"}`} />
        ))}
      </div>
      <p className="text-xs text-[#5a5a57]">Étape {step}/{total}{labels ? ` — ${labels[step - 1]}` : ""}</p>
    </div>
  );
}

export function SuccessView({ title, message, onClose, cta = "Parfait !" }: { title: string; message: string; onClose: () => void; cta?: string }) {
  useEffect(() => { toast.success(title); }, [title]);
  return (
    <div className="p-8 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 280, damping: 20 }}
        className="w-20 h-20 bg-[#b6f022] rounded-full flex items-center justify-center mx-auto mb-6">
        <Check className="w-10 h-10 text-[#242421]" />
      </motion.div>
      <h2 className="font-display font-black text-2xl text-[#242421] mb-3">{title}</h2>
      <p className="text-[#5a5a57] leading-relaxed mb-8 text-sm">{message}</p>
      <button onClick={onClose} className="w-full bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-bold py-3.5 rounded-xl transition-all text-sm">
        {cta}
      </button>
    </div>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-3 justify-center">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} className="transition-transform hover:scale-125 active:scale-110">
          <Star className={`w-9 h-9 transition-colors ${n <= (hover || value) ? "fill-[#e2e221] text-[#e2e221]" : "text-[#242421]/15 fill-[#242421]/10"}`} />
        </button>
      ))}
    </div>
  );
}

export function PrimaryBtn({ onClick, disabled, loading, children }: { onClick?: () => void; disabled?: boolean; loading?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled || loading}
      className="w-full bg-[#b6f022] hover:bg-[#aadf3a] active:scale-[0.98] text-[#242421] font-bold py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50">
      {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Traitement...</> : children}
    </button>
  );
}

export function SimpleModal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", fn);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", fn); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-[#242421]/65 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", damping: 28, stiffness: 340 }}
        className={`relative bg-white w-full ${wide ? "sm:max-w-xl" : "sm:max-w-md"} rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl`}
        style={{ maxHeight: "92vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-[#e9eae5]">
          <h2 className="font-display font-black text-xl text-[#242421]">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#e9eae5] transition-colors">
            <X className="w-5 h-5 text-[#242421]" />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}
