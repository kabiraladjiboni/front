import { useState, useEffect, useContext } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  X, ChevronLeft, ArrowRight, Eye, AlertTriangle, Check, CheckCircle,
  Phone, Mail, MessageSquare, Camera, FileText, Play,
  Send, Shield, CreditCard, Smartphone, Star, Loader2,
  Bot, Zap, Calendar, Package, MapPin, Info, Wrench, BadgeCheck,
  RefreshCw, Users, Award, HelpCircle, BarChart2, Bell, Headphones,
  User, Sparkles, ChevronRight, ChevronUp, ChevronDown,
} from "lucide-react";
import {
  Page, ModalType, Artisan, OpenModal,
  inputBase, inputNormal, inputError, FieldError, FormInput, FormTextarea,
  PrimaryBtn, Checkbox, Toggle, StepBar, SuccessView, StarInput, resolveCategoryIcon,
} from "./shared";
import { authApi, ApiError, demandesApi, prestationsApi, contactApi, categoriesApi, artisansApi, missionsApi, abonnementsApi, Category, Prestation, PrixEstimation } from "./api";
import { AppContext } from "./useAppStore";

// ─── MODAL BASE ──────────────────────────────────────────────────────────────

export function ModalBase({ children, onClose, wide = false, xl = false }: { children: React.ReactNode; onClose: () => void; wide?: boolean; xl?: boolean }) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", fn);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", fn); document.body.style.overflow = ""; };
  }, [onClose]);

  const maxW = xl ? "sm:max-w-4xl" : wide ? "sm:max-w-xl" : "sm:max-w-md";

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-[#242421]/65 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 28, stiffness: 340 }}
        className={`relative bg-white w-full ${maxW} rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl`}
        style={{ maxHeight: "92vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 sm:hidden sticky top-0 bg-white z-10 rounded-t-[2rem]">
          <div className="w-10 h-1 bg-[#242421]/15 rounded-full" />
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function ModalHeader({ title, subtitle, onClose, onBack, showBack = false }: { title: string; subtitle?: string; onClose: () => void; onBack?: () => void; showBack?: boolean }) {
  return (
    <div className="flex items-start gap-3 px-6 pt-4 pb-3">
      {showBack && onBack && (
        <button onClick={onBack} className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#e9eae5] transition-colors mt-0.5">
          <ChevronLeft className="w-5 h-5 text-[#242421]" />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h2 className="font-display font-black text-xl text-[#242421] leading-tight">{title}</h2>
        {subtitle && <p className="text-[#5a5a57] text-sm mt-0.5">{subtitle}</p>}
      </div>
      <button onClick={onClose} className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#e9eae5] transition-colors mt-0.5">
        <X className="w-5 h-5 text-[#242421]" />
      </button>
    </div>
  );
}

export function ArtisanBanner({ artisan, onClose }: { artisan: Artisan; onClose: () => void }) {
  return (
    <div className="bg-[#242421] px-6 py-4 flex items-center gap-3 rounded-t-[2rem]">
      <div className="w-10 h-10 rounded-xl bg-[#e9eae5] overflow-hidden shrink-0">
        <img src={artisan.img} alt={artisan.name} className="w-full h-full object-cover object-top" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white font-bold text-sm truncate">{artisan.name}</p>
        <p className="text-white/60 text-xs">{artisan.job}</p>
      </div>
      <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors shrink-0">
        <X className="w-4 h-4 text-white" />
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 1 — LOGIN
// ═══════════════════════════════════════════════════════════════════════════════

function roleToPage(role: string): Page {
  switch (role) {
    case "client": return "client-space";
    case "artisan": return "artisan-space";
    case "administrateur":
    case "admin":
    case "super_admin":
    case "manager":
      return "admin-space";
    case "agent": return "admin-space";
    case "societe_partenaire": return "partner-space";
    default: return "client-space";
  }
}

// ─── FEATURE NON DISPONIBLE (masquage propre — pas d'endpoint backend) ────────

export function UnavailableView({ title, message, onClose }: { title: string; message: string; onClose: () => void }) {
  return (
    <div className="p-8 text-center">
      <div className="w-16 h-16 bg-[#e9eae5] rounded-full flex items-center justify-center mx-auto mb-5">
        <Info className="w-7 h-7 text-[#5a5a57]" />
      </div>
      <h2 className="font-display font-black text-xl text-[#242421] mb-3">{title}</h2>
      <p className="text-[#5a5a57] leading-relaxed mb-8 text-sm">{message}</p>
      <button onClick={onClose} className="w-full bg-[#242421] hover:bg-[#242421]/90 active:scale-95 text-white font-bold py-3.5 rounded-xl transition-all text-sm">
        Compris
      </button>
    </div>
  );
}

export function LoginModal({ onClose, openModal, onNavigate }: { onClose: () => void; openModal: OpenModal; onNavigate?: (page: Page) => void }) {
  const store = useContext(AppContext);
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPw, setShowPw] = useState(false);
  const [emailNotVerified, setEmailNotVerified] = useState(false);

  const handleLogin = async () => {
    const e: Record<string, string> = {};
    if (!form.email) e.email = "Ce champ est requis";
    if (!form.password || form.password.length < 4) e.password = "Minimum 4 caractères";
    if (Object.keys(e).length) { setErrors(e); return; }

    setLoading(true);
    setEmailNotVerified(false);
    try {
      const res = await authApi.login(form.email, form.password);
      store?.login(res.data.user, res.data.token);
      const page = roleToPage(res.data.user.type_utilisateur);
      onClose();
      toast.success(`Bienvenue, ${res.data.user.prenom} !`);
      onNavigate?.(page);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        setEmailNotVerified(true);
        setErrors({ password: "Email non vérifié. Consultez votre boîte mail." });
      } else if (err instanceof ApiError && err.status === 429) {
        setErrors({ password: "Trop de tentatives. Réessayez dans quelques instants." });
      } else {
        const msg = err instanceof Error ? err.message : "Identifiants incorrects";
        setErrors({ password: msg });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalBase onClose={onClose} wide>
      <div className="px-6 pt-5 pb-1">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display font-black text-xl text-[#242421]">Connexion</h2>
            <p className="text-[#5a5a57] text-xs mt-0.5">Accédez à votre espace personnel</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#e9eae5] transition-colors mt-0.5 shrink-0">
            <X className="w-5 h-5 text-[#242421]" />
          </button>
        </div>
      </div>

      <div className="px-6 pb-6 space-y-4">
        <div className="space-y-3">
          <FormInput label="Email" type="email" placeholder="votre@email.com" value={form.email}
            onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: "" }); }}
            error={errors.email} />

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Mot de passe</label>
            <div className="relative">
              <input type={showPw ? "text" : "password"} placeholder="••••••••"
                value={form.password}
                onChange={(e) => { setForm({ ...form, password: e.target.value }); setErrors({ ...errors, password: "" }); }}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                className={`${errors.password ? inputError : inputNormal} pr-10`} />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a5a57] hover:text-[#242421] transition-colors">
                <Eye className="w-4 h-4" />
              </button>
            </div>
            <FieldError msg={errors.password} />
          </div>

          <PrimaryBtn onClick={handleLogin} loading={loading}>
            <ArrowRight className="w-4 h-4" /> Se connecter
          </PrimaryBtn>

          {emailNotVerified && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-amber-800 font-semibold">Email non vérifié</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Vérifiez votre boîte mail et utilisez le lien ou code de vérification reçu lors de votre inscription.{" "}
                  <button onClick={() => { onClose(); openModal("register-client"); }}
                    className="font-bold underline hover:text-amber-900 transition-colors">
                    Recréer un compte
                  </button>
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-sm text-[#5a5a57]">
          <p>
            Pas encore de compte ?{" "}
            <button onClick={() => openModal("register-client")} className="text-[#386f21] font-bold hover:text-[#6db916] transition-colors">Créer un compte</button>
          </p>
          <button onClick={() => openModal("forgot-password")} className="text-xs text-[#5a5a57] hover:text-[#386f21] transition-colors underline underline-offset-2">
            Mot de passe oublié ?
          </button>
        </div>
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 2 — REGISTER CLIENT
// ═══════════════════════════════════════════════════════════════════════════════

export function RegisterClientModal({ onClose, openModal }: { onClose: () => void; openModal: OpenModal }) {
  const store = useContext(AppContext);
  const [step, setStep] = useState<"form" | "otp" | "done">("form");
  const [f, setF] = useState({ nom: "", prenom: "", telephone: "", email: "", ville: "", password: "" });
  const [otp, setOtp] = useState("");
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resending, setResending] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  useEffect(() => {
    if (step !== "otp") return;
    setOtpTimer(60);
    const t = setInterval(() => setOtpTimer((n) => { if (n <= 1) { clearInterval(t); return 0; } return n - 1; }), 1000);
    return () => clearInterval(t);
  }, [step]);

  const VILLES = ["", "Cotonou", "Porto-Novo", "Abomey-Calavi", "Parakou", "Ouidah", "Bohicon", "Natitingou"];

  const validate = () => {
    const e: Record<string, string> = {};
    if (!f.nom) e.nom = "Requis";
    if (!f.prenom) e.prenom = "Requis";
    if (!f.telephone) e.telephone = "Requis";
    if (!f.email || !f.email.includes("@")) e.email = "Email invalide";
    if (!f.ville) e.ville = "Requis";
    if (!f.password || f.password.length < 6) e.password = "Minimum 6 caractères";
    if (!terms) e.terms = "Veuillez accepter les conditions";
    return e;
  };

  const handleRegister = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      // Register returns token + user immediately (email not yet verified)
      const res = await authApi.register({
        nom: f.nom, prenom: f.prenom, email: f.email,
        password: f.password, password_confirmation: f.password,
        telephone: f.telephone || null, type_utilisateur: "client",
      });
      // Store token so subsequent email verification calls can use Bearer auth
      store?.login(res.data.user, res.data.token);
      setStep("otp");
    } catch (err: unknown) {
      if (err instanceof ApiError && err.fieldErrors) {
        const mapped: Record<string, string> = {};
        Object.entries(err.fieldErrors).forEach(([k, v]) => { mapped[k] = v[0]; });
        setErrors(mapped);
      } else {
        setErrors({ email: err instanceof Error ? err.message : "Erreur lors de l'inscription" });
      }
    } finally { setLoading(false); }
  };

  const handleVerify = async () => {
    if (!otp || otp.length < 4) { setErrors({ otp: "Code invalide" }); return; }
    setLoading(true);
    try {
      // POST /auth/email/verify — public, body: { email, code }
      await authApi.verifyEmail(f.email, otp);
      setStep("done");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Code incorrect ou expiré";
      setErrors({ otp: msg });
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      // POST /auth/email/resend — public, body: { email }
      await authApi.resendEmailCode(f.email);
      toast.success("Nouveau code envoyé !");
      setOtpTimer(60);
    } catch { toast.error("Impossible de renvoyer le code"); }
    finally { setResending(false); }
  };

  const upd = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setF({ ...f, [k]: e.target.value });
    setErrors((prev) => ({ ...prev, [k]: "" }));
  };

  if (step === "done") return (
    <ModalBase onClose={onClose}>
      <SuccessView title="Compte activé !" message={`Bienvenue ${f.prenom} ! Votre compte BeninArtisan est actif. Vous pouvez maintenant trouver et contacter des artisans vérifiés près de chez vous.`} onClose={onClose} cta="Commencer à chercher" />
    </ModalBase>
  );

  if (step === "otp") return (
    <ModalBase onClose={onClose}>
      <ModalHeader title="Vérification email" subtitle={`Code envoyé à ${f.email}`} onClose={onClose} />
      <div className="px-6 pb-6 space-y-4">
        <div className="bg-[#b6f022]/10 border border-[#b6f022]/25 rounded-xl p-4 text-xs text-[#5a5a57] leading-relaxed">
          Entrez le code à 6 chiffres reçu par email pour activer votre compte.
        </div>
        <FormInput label="Code de vérification" type="text" inputMode="numeric" maxLength={6}
          placeholder="000000" value={otp}
          onChange={(e) => { setOtp(e.target.value); setErrors({}); }}
          error={errors.otp} />
        <PrimaryBtn onClick={handleVerify} loading={loading}>Vérifier mon compte</PrimaryBtn>
        <div className="flex items-center justify-center gap-3 text-xs text-[#5a5a57]">
          {otpTimer > 0
            ? <span>Renvoyer dans <span className="font-bold text-[#386f21]">{otpTimer}s</span></span>
            : <button onClick={handleResend} disabled={resending}
                className="text-[#386f21] font-semibold hover:text-[#6db916] transition-colors disabled:opacity-50">
                {resending ? "Envoi..." : "Renvoyer le code"}
              </button>}
        </div>
      </div>
    </ModalBase>
  );

  return (
    <ModalBase onClose={onClose}>
      <ModalHeader title="Créer un compte" subtitle="Rejoignez BeninArtisan gratuitement" onClose={onClose} />
      <div className="px-6 pb-6 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <FormInput label="Nom" placeholder="Mensah" value={f.nom} onChange={upd("nom")} error={errors.nom} />
          <FormInput label="Prénom" placeholder="Koffi" value={f.prenom} onChange={upd("prenom")} error={errors.prenom} />
        </div>
        <FormInput label="Téléphone" type="tel" placeholder="+229 97 00 00 00" value={f.telephone} onChange={upd("telephone")} error={errors.telephone} />
        <FormInput label="Email" type="email" placeholder="votre@email.com" value={f.email} onChange={upd("email")} error={errors.email} />

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Ville</label>
          <select value={f.ville} onChange={upd("ville")} className={f.ville === "" && errors.ville ? inputError : inputNormal}>
            <option value="">Choisir une ville...</option>
            {VILLES.filter(Boolean).map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
          <FieldError msg={errors.ville} />
        </div>

        <FormInput label="Mot de passe" type="password" placeholder="Minimum 6 caractères" value={f.password} onChange={upd("password")} error={errors.password} />

        <Checkbox checked={terms} onChange={() => { setTerms(!terms); setErrors((prev) => ({ ...prev, terms: "" })); }} error={errors.terms}>
          {"J'accepte les "}
          <button type="button" className="text-[#386f21] font-semibold underline">conditions d{"'"}utilisation</button>
          {" et la "}
          <button type="button" className="text-[#386f21] font-semibold underline">politique de confidentialité</button>
        </Checkbox>

        <PrimaryBtn onClick={handleRegister} loading={loading}>Créer mon compte</PrimaryBtn>

        <p className="text-center text-sm text-[#5a5a57]">
          Déjà un compte ?{" "}
          <button onClick={() => openModal("login")} className="text-[#386f21] font-bold hover:text-[#6db916] transition-colors">Se connecter</button>
        </p>
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 3 — REGISTER ARTISAN (5 steps)
// ═══════════════════════════════════════════════════════════════════════════════

export function RegisterArtisanModal({ onClose, openModal }: { onClose: () => void; openModal: OpenModal }) {
  const store = useContext(AppContext);
  const [step, setStep] = useState(1);
  const [otpStep, setOtpStep] = useState<"form" | "otp" | "done">("form");
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [resending, setResending] = useState(false);
  const [otpTimer, setOtpTimer] = useState(60);

  const LABELS = ["Infos personnelles", "Métier & services", "Zone & tarifs", "Documents", "Confirmation"];

  // Métier = catégorie du catalogue (id_categorie), services proposés = les
  // prestations réelles rattachées à cette catégorie. Chargé depuis la base de
  // données au montage — plus aucune liste en dur.
  const [categories, setCategories] = useState<Category[]>([]);
  const [catsLoading, setCatsLoading] = useState(true);
  useEffect(() => {
    categoriesApi.list().then((r) => setCategories(r.data)).catch(() => {}).finally(() => setCatsLoading(false));
  }, []);

  const [f, setF] = useState({
    nom: "", prenom: "", telephone: "", email: "", password: "",
    metier: "", services: [] as string[], experience: "",
    ville: "", quartiers: "", dispo: "", prix: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const selectedCategory = categories.find((c) => c.id_categorie === f.metier) || null;
  const availablePrestations: Prestation[] = selectedCategory?.prestations ?? [];

  // ─── Documents (fichiers réels) ───────────────────────────────────────────
  // PUT /artisans/{id} : `photo` doit être une image (jpg/jpeg/png/gif/webp), 2 Mo max.
  // POST /artisans/{id}/certifications : `justificatif` doit être une image aussi
  // (pas de PDF accepté côté backend) + `intitule` obligatoire, 2 Mo max.
  const DOC_MIME = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
  const MAX_DOC_MB = 2;

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [certifFile, setCertifFile] = useState<File | null>(null);
  const [certifIntitule, setCertifIntitule] = useState("");
  const [certifOrganisme, setCertifOrganisme] = useState("");
  const [docErrors, setDocErrors] = useState<Record<string, string>>({});
  const [profileWarning, setProfileWarning] = useState("");

  const validateDocFile = (file: File): string | null => {
    if (!DOC_MIME.includes(file.type)) return "Format non supporté (JPG, PNG, GIF ou WEBP uniquement)";
    if (file.size > MAX_DOC_MB * 1024 * 1024) return `Fichier trop lourd (max ${MAX_DOC_MB} Mo)`;
    return null;
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    e.target.value = "";
    if (!file) return;
    const err = validateDocFile(file);
    if (err) { setDocErrors((p) => ({ ...p, photo: err })); return; }
    setDocErrors((p) => ({ ...p, photo: "" }));
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleCertifChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    e.target.value = "";
    if (!file) return;
    const err = validateDocFile(file);
    if (err) { setDocErrors((p) => ({ ...p, certif: err })); return; }
    setDocErrors((p) => ({ ...p, certif: "" }));
    setCertifFile(file);
  };

  useEffect(() => {
    if (otpStep !== "otp") return;
    setOtpTimer(60);
    const t = setInterval(() => setOtpTimer((n) => { if (n <= 1) { clearInterval(t); return 0; } return n - 1; }), 1000);
    return () => clearInterval(t);
  }, [otpStep]);

  const toggleSvc = (s: string) => setF((prev) => ({ ...prev, services: prev.services.includes(s) ? prev.services.filter((x) => x !== s) : [...prev.services, s] }));

  const next = () => {
    const e: Record<string, string> = {};
    if (step === 1) {
      if (!f.nom) e.nom = "Requis"; if (!f.prenom) e.prenom = "Requis";
      if (!f.telephone) e.telephone = "Requis";
      if (!f.email || !f.email.includes("@")) e.email = "Email invalide";
      if (!f.password || f.password.length < 6) e.password = "Minimum 6 caractères";
    }
    if (step === 2) {
      if (!f.metier) e.metier = "Requis";
      if (availablePrestations.length > 0 && !f.services.length) e.services = "Choisissez au moins un service";
      if (!f.experience) e.experience = "Requis";
    }
    if (step === 3) { if (!f.ville) e.ville = "Requis"; if (!f.prix) e.prix = "Requis"; }
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setStep(step + 1);
  };

  const submit = async () => {
    setLoading(true);
    setProfileWarning("");
    try {
      // Register returns token + user immediately (email not yet verified)
      const res = await authApi.register({
        nom: f.nom,
        prenom: f.prenom,
        email: f.email,
        password: f.password,
        password_confirmation: f.password,
        telephone: f.telephone || null,
        type_utilisateur: "artisan",
      });
      // Store token so subsequent email verification calls can use Bearer auth
      store?.login(res.data.user, res.data.token);
      const artisanId = res.data.user.id_utilisateur;

      // Complète le profil avec les infos des étapes 2 à 4. En best-effort : si
      // ça échoue (ex: compte pas encore vérifié côté backend), on ne bloque
      // pas l'inscription — l'utilisateur pourra recompléter depuis son espace.
      try {
        const EXPERIENCE_YEARS: Record<string, number> = { "1-2": 2, "3-5": 5, "5-10": 8, "10+": 15 };

        // Il n'existe pas de route self-service pour qu'un artisan rattache
        // lui-même des catégories/prestations à son profil (seul un admin peut
        // le faire via /admin/artisans/{id}/categories) : on consigne donc le
        // métier, les services et le tarif souhaités dans la biographie pour
        // que l'équipe s'en serve au moment de la validation du compte.
        const servicesNoms = availablePrestations.filter((p) => f.services.includes(p.id_prestation)).map((p) => p.nom);
        const bioLines: string[] = [];
        if (selectedCategory) bioLines.push(`Métier déclaré à l'inscription : ${selectedCategory.nom}.`);
        if (servicesNoms.length) bioLines.push(`Services proposés : ${servicesNoms.join(", ")}.`);
        if (f.prix) bioLines.push(`Tarif indicatif souhaité : ${f.prix} FCFA/heure.`);

        await artisansApi.updateProfile(artisanId, {
          biographie: bioLines.length ? bioLines.join(" ") : undefined,
          annees_experience: f.experience ? EXPERIENCE_YEARS[f.experience] : undefined,
          zone_intervention: f.quartiers || undefined,
          ville: f.ville || undefined,
          disponibilite: !!f.dispo,
          photo: photoFile ?? undefined,
        });

        if (certifFile && certifIntitule.trim()) {
          const certifForm = new FormData();
          certifForm.append("intitule", certifIntitule.trim());
          if (certifOrganisme.trim()) certifForm.append("organisme", certifOrganisme.trim());
          certifForm.append("justificatif", certifFile);
          await artisansApi.addCertification(artisanId, certifForm);
        }
      } catch (profileErr) {
        console.error("Complétion du profil artisan :", profileErr);
        setProfileWarning("Votre compte a bien été créé, mais certaines informations (métier, documents...) n'ont pas pu être enregistrées automatiquement. Vous pourrez les compléter depuis votre espace artisan.");
      }

      setOtpStep("otp");
      setStep(5);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.fieldErrors) {
        const mapped: Record<string, string> = {};
        Object.entries(err.fieldErrors).forEach(([k, v]) => { mapped[k] = v[0]; });
        setErrors(mapped);
      } else {
        setErrors({ email: err instanceof Error ? err.message : "Erreur lors de l'inscription" });
      }
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitClick = () => {
    if (certifFile && !certifIntitule.trim()) {
      setDocErrors((p) => ({ ...p, certifIntitule: "Requis pour associer le justificatif" }));
      return;
    }
    submit();
  };

  const handleVerifyArtisan = async () => {
    if (!otp || otp.length < 4) { setOtpError("Code invalide"); return; }
    setOtpLoading(true);
    try {
      // POST /auth/email/verify — public, body: { email, code }
      await authApi.verifyEmail(f.email, otp);
      setOtpStep("done");
    } catch (err: unknown) {
      setOtpError(err instanceof Error ? err.message : "Code incorrect ou expiré");
    } finally { setOtpLoading(false); }
  };

  const handleResendArtisan = async () => {
    setResending(true);
    try {
      // POST /auth/email/resend — public, body: { email }
      await authApi.resendEmailCode(f.email);
      toast.success("Nouveau code envoyé !");
      setOtpTimer(60);
    }
    catch { toast.error("Impossible de renvoyer le code"); }
    finally { setResending(false); }
  };

  const optBtn = (val: string, cur: string, set: (v: string) => void) => (
    <button type="button" key={val} onClick={() => set(val)}
      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border-2 transition-all ${cur === val ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#242421]/10 text-[#5a5a57] hover:border-[#b6f022]/40"}`}>
      {val}
    </button>
  );

  return (
    <ModalBase onClose={onClose} wide>
      <StepBar step={step} total={5} labels={LABELS} />
      <ModalHeader title={step === 5 ? "Bienvenue !" : LABELS[step - 1]} subtitle={step === 1 ? "Créez votre profil artisan professionnel" : undefined}
        onClose={onClose} onBack={() => setStep(step - 1)} showBack={step > 1 && step < 5} />

      <div className="px-6 pb-6">
        {step === 1 && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Nom" placeholder="Mensah" value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} error={errors.nom} />
              <FormInput label="Prénom" placeholder="Koffi" value={f.prenom} onChange={(e) => setF({ ...f, prenom: e.target.value })} error={errors.prenom} />
            </div>
            <FormInput label="Téléphone" type="tel" placeholder="+229 97 00 00 00" value={f.telephone} onChange={(e) => setF({ ...f, telephone: e.target.value })} error={errors.telephone} />
            <FormInput label="Email" type="email" placeholder="votre@email.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} />
            <FormInput label="Mot de passe" type="password" placeholder="Minimum 6 caractères" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errors.password} />
            <PrimaryBtn onClick={next}>Continuer →</PrimaryBtn>
            <p className="text-center text-sm text-[#5a5a57]">Déjà artisan ?{" "}<button onClick={() => openModal("login")} className="text-[#386f21] font-bold">Se connecter</button></p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Métier principal</label>
              <select value={f.metier} disabled={catsLoading}
                onChange={(e) => { setF({ ...f, metier: e.target.value, services: [] }); setErrors({ ...errors, metier: "", services: "" }); }}
                className={f.metier === "" && errors.metier ? inputError : inputNormal}>
                <option value="">{catsLoading ? "Chargement des métiers..." : "Sélectionner votre métier..."}</option>
                {categories.map((c) => <option key={c.id_categorie} value={c.id_categorie}>{c.nom}</option>)}
              </select>
              <FieldError msg={errors.metier} />
              {!catsLoading && categories.length === 0 && (
                <p className="text-xs text-[#5a5a57]/70 italic">Aucun métier disponible pour le moment. Réessayez plus tard.</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Services proposés</label>
              {!f.metier ? (
                <p className="text-xs text-[#5a5a57]/70 italic">Choisissez d'abord un métier ci-dessus.</p>
              ) : availablePrestations.length === 0 ? (
                <p className="text-xs text-[#5a5a57]/70 italic">Aucun service listé pour ce métier pour le moment.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {availablePrestations.map((p) => (
                    <button key={p.id_prestation} type="button" onClick={() => { toggleSvc(p.id_prestation); setErrors({ ...errors, services: "" }); }}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${f.services.includes(p.id_prestation) ? "bg-[#b6f022] border-[#b6f022] text-[#242421]" : "border-[#242421]/12 text-[#5a5a57] hover:border-[#b6f022]/50"}`}>
                      {p.nom}
                    </button>
                  ))}
                </div>
              )}
              <FieldError msg={errors.services} />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">{"Années d'expérience"}</label>
              <select value={f.experience} onChange={(e) => { setF({ ...f, experience: e.target.value }); setErrors({ ...errors, experience: "" }); }} className={!f.experience && errors.experience ? inputError : inputNormal}>
                <option value="">Sélectionner...</option>
                <option value="1-2">1 à 2 ans</option>
                <option value="3-5">3 à 5 ans</option>
                <option value="5-10">5 à 10 ans</option>
                <option value="10+">Plus de 10 ans</option>
              </select>
              <FieldError msg={errors.experience} />
            </div>
            <PrimaryBtn onClick={next}>Continuer →</PrimaryBtn>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Ville principale</label>
              <select value={f.ville} onChange={(e) => { setF({ ...f, ville: e.target.value }); setErrors({ ...errors, ville: "" }); }} className={!f.ville && errors.ville ? inputError : inputNormal}>
                <option value="">Choisir...</option>
                {["Cotonou", "Porto-Novo", "Abomey-Calavi", "Parakou", "Ouidah", "Bohicon"].map((v) => <option key={v}>{v}</option>)}
              </select>
              <FieldError msg={errors.ville} />
            </div>
            <FormInput label="Quartiers couverts" placeholder="ex: Akpakpa, Cadjehoun, Fidjrossè..." value={f.quartiers} onChange={(e) => setF({ ...f, quartiers: e.target.value })} />
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Disponibilité</label>
              <div className="grid grid-cols-2 gap-2">
                {["Lundi–Vendredi", "Week-end", "Tous les jours", "Urgences seulement"].map((d) => optBtn(d, f.dispo, (v) => setF({ ...f, dispo: v })))}
              </div>
            </div>
            <FormInput label="Prix indicatif (FCFA/heure)" type="number" placeholder="ex: 15000" value={f.prix} onChange={(e) => { setF({ ...f, prix: e.target.value }); setErrors({ ...errors, prix: "" }); }} error={errors.prix} />
            <PrimaryBtn onClick={next}>Continuer →</PrimaryBtn>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <p className="text-sm text-[#5a5a57]">Téléversez vos documents pour obtenir le badge <strong>Certifié</strong> et gagner la confiance des clients.</p>

            <div>
              <label className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all block ${photoFile ? "border-[#b6f022] bg-[#b6f022]/5" : "border-[#242421]/12 hover:border-[#b6f022]/40 hover:bg-[#e9eae5]/40"}`}>
                <input type="file" accept="image/jpeg,image/jpg,image/png,image/gif,image/webp" className="hidden" onChange={handlePhotoChange} />
                {photoFile ? (
                  <div className="flex items-center justify-center gap-3">
                    {photoPreview && <img src={photoPreview} alt="Aperçu photo de profil" className="w-12 h-12 rounded-full object-cover shrink-0" />}
                    <div className="flex items-center gap-2 text-[#386f21] min-w-0">
                      <CheckCircle className="w-5 h-5 shrink-0" /><span className="font-semibold text-sm truncate">{photoFile.name}</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <Camera className="w-8 h-8 text-[#242421]/25 mx-auto mb-2" />
                    <p className="text-sm font-medium text-[#242421]">Photo de profil</p>
                    <p className="text-xs text-[#5a5a57] mt-1">JPG, PNG, GIF ou WEBP — max 2 Mo</p>
                  </>
                )}
              </label>
              {photoFile && (
                <button type="button" onClick={() => { setPhotoFile(null); setPhotoPreview(null); }} className="text-xs text-[#5a5a57] hover:text-[#242421] mt-1.5">
                  Retirer le fichier
                </button>
              )}
              <FieldError msg={docErrors.photo} />
            </div>

            <div>
              <label className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all block ${certifFile ? "border-[#b6f022] bg-[#b6f022]/5" : "border-[#242421]/12 hover:border-[#b6f022]/40 hover:bg-[#e9eae5]/40"}`}>
                <input type="file" accept="image/jpeg,image/jpg,image/png,image/gif,image/webp" className="hidden" onChange={handleCertifChange} />
                {certifFile ? (
                  <div className="flex items-center justify-center gap-2 text-[#386f21] min-w-0">
                    <CheckCircle className="w-5 h-5 shrink-0" /><span className="font-semibold text-sm truncate">{certifFile.name}</span>
                  </div>
                ) : (
                  <>
                    <FileText className="w-8 h-8 text-[#242421]/25 mx-auto mb-2" />
                    <p className="text-sm font-medium text-[#242421]">Justificatif de certification</p>
                    <p className="text-xs text-[#5a5a57] mt-1">Image (JPG, PNG, GIF, WEBP) — max 2 Mo</p>
                  </>
                )}
              </label>
              {certifFile && (
                <button type="button" onClick={() => { setCertifFile(null); setCertifIntitule(""); setCertifOrganisme(""); }} className="text-xs text-[#5a5a57] hover:text-[#242421] mt-1.5">
                  Retirer le fichier
                </button>
              )}
              <FieldError msg={docErrors.certif} />
              {certifFile && (
                <div className="space-y-2 mt-2">
                  <FormInput label="Intitulé de la certification" placeholder="ex: CAP Plomberie"
                    value={certifIntitule} onChange={(e) => { setCertifIntitule(e.target.value); setDocErrors((p) => ({ ...p, certifIntitule: "" })); }}
                    error={docErrors.certifIntitule} />
                  <FormInput label="Organisme (optionnel)" placeholder="ex: Centre de formation professionnelle..."
                    value={certifOrganisme} onChange={(e) => setCertifOrganisme(e.target.value)} />
                </div>
              )}
            </div>

            <PrimaryBtn onClick={handleSubmitClick} loading={loading}>Soumettre mon profil</PrimaryBtn>
            <button onClick={submit} className="w-full text-[#5a5a57] text-xs hover:text-[#242421] transition-colors py-1">Passer cette étape →</button>
          </div>
        )}

        {step === 5 && otpStep === "otp" && (
          <div className="space-y-4">
            {profileWarning && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 leading-relaxed">
                {profileWarning}
              </div>
            )}
            <div className="bg-[#b6f022]/10 border border-[#b6f022]/25 rounded-xl p-4 text-xs text-[#5a5a57] leading-relaxed">
              Un code à 6 chiffres a été envoyé à <strong>{f.email}</strong>. Entrez-le pour activer votre compte.
            </div>
            <FormInput label="Code de vérification" type="text" inputMode="numeric" maxLength={6}
              placeholder="000000" value={otp}
              onChange={(e) => { setOtp(e.target.value); setOtpError(""); }}
              error={otpError} />
            <PrimaryBtn onClick={handleVerifyArtisan} loading={otpLoading}>Vérifier mon compte</PrimaryBtn>
            <div className="flex items-center justify-center gap-3 text-xs text-[#5a5a57]">
              {otpTimer > 0
                ? <span>Renvoyer dans {otpTimer}s</span>
                : <button onClick={handleResendArtisan} disabled={resending} className="text-[#386f21] font-semibold hover:text-[#6db916] transition-colors disabled:opacity-50">
                    {resending ? "Envoi..." : "Renvoyer le code"}
                  </button>}
            </div>
          </div>
        )}
        {step === 5 && otpStep === "done" && (
          <SuccessView title="Compte activé !" message={`Merci ${f.prenom} ! Votre profil artisan est en cours de vérification. Notre équipe vous contactera sous 48h. Vous pouvez dès maintenant accéder à votre espace.`} onClose={onClose} cta="Accéder à mon espace" />
        )}
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 4 — CONFIGURATEUR PREMIUM (multi-step)
// ═══════════════════════════════════════════════════════════════════════════════

export function PostRequestModal({ onClose, openModal, prefillCategoryId, prefillPrestationIds }: { onClose: () => void; openModal: OpenModal; prefillCategoryId?: string; prefillPrestationIds?: string[] }) {
  type Phase = "type" | "metier" | "parcours" | "A" | "B" | "IA" | "login-gate" | "success";
  type IaStep = "method" | "analyzing" | "result";

  const store = useContext(AppContext);
  const [phase, setPhase] = useState<Phase>("type");
  const [subStep, setSubStep] = useState(1);
  const [iaStep, setIaStep] = useState<IaStep>("method");
  const [showQuit, setShowQuit] = useState(false);
  const [mobileSummary, setMobileSummary] = useState(false);
  const [loading, setLoading] = useState(false);
  const [createdRequestId, setCreatedRequestId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catsLoading, setCatsLoading] = useState(true);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [prefillApplied, setPrefillApplied] = useState(false);

  useEffect(() => {
    categoriesApi.list().then((r) => setCategories(r.data)).catch(() => {}).finally(() => setCatsLoading(false));
  }, []);

  const [d, setD] = useState({
    interventionType: "" as "urgente" | "planifiee" | "",
    metier: "",
    categorieId: "",
    prestId: "",
    prestData: null as Prestation | null,
    quantity: 1,
    surfaceKnown: null as boolean | null,
    surface: "",
    longueur: "",
    largeur: "",
    fournitures: false,
    ville: "",
    adresse: "",
    date: "",
    heure: "",
    description: "",
    budget: "",
    delaiProjet: "",
    nbPhotos: 0,
    nbVideos: 0,
    nbPlans: 0,
    iaMethod: "" as "photo" | "voix" | "texte" | "",
    iaText: "",
  });

  const upd = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) => setD((p) => ({ ...p, [k]: v }));

  const VILLES = ["Cotonou", "Porto-Novo", "Abomey-Calavi", "Parakou", "Ouidah", "Bohicon", "Natitingou"];
  const TARIF_LABEL: Record<string, string> = { unitaire: "Tarif à l'intervention", surface: "Tarif au m²", sur_devis: "Prix sur devis", distance: "Tarif à la distance" };

  // Pré-remplissage quand on arrive depuis la page Services avec une
  // catégorie (et éventuellement une prestation unique) déjà choisie — on
  // évite de faire tout resélectionner depuis zéro.
  useEffect(() => {
    if (prefillApplied || catsLoading || !prefillCategoryId) return;
    const cat = categories.find((c) => c.id_categorie === prefillCategoryId);
    if (cat) {
      upd("metier", cat.nom);
      upd("categorieId", cat.id_categorie);
      if (prefillPrestationIds && prefillPrestationIds.length === 1) {
        const prest = (cat.prestations ?? []).find((p) => p.id_prestation === prefillPrestationIds[0]);
        if (prest) { upd("prestId", prest.id_prestation); upd("prestData", prest); }
      }
    }
    setPrefillApplied(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catsLoading, categories, prefillCategoryId, prefillPrestationIds, prefillApplied]);

  const isSurfaceUnit = d.prestData?.type_tarification === "surface";
  const effectiveSurface = d.surfaceKnown
    ? parseFloat(d.surface) || 0
    : (parseFloat(d.longueur) || 0) * (parseFloat(d.largeur) || 0);
  const effectiveQty = isSurfaceUnit ? Math.max(effectiveSurface, 1) : d.quantity;

  // Estimation de prix réelle (backend), plutôt qu'un calcul local approximatif
  // basé sur des tarifs fictifs : GET /prestations/{id}/estimer-prix applique
  // les vraies règles de tarification enregistrées pour la prestation.
  const [livePrice, setLivePrice] = useState<PrixEstimation | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);
  useEffect(() => {
    if (!d.prestData) { setLivePrice(null); return; }
    const params: { quantite?: number; surface?: number; longueur?: number; largeur?: number; urgence?: boolean } = {
      urgence: d.interventionType === "urgente",
    };
    if (isSurfaceUnit) {
      if (d.surfaceKnown === true && d.surface) params.surface = parseFloat(d.surface);
      else if (d.surfaceKnown === false && d.longueur && d.largeur) { params.longueur = parseFloat(d.longueur); params.largeur = parseFloat(d.largeur); }
      else { setLivePrice(null); return; }
    } else {
      params.quantite = d.quantity;
    }
    let cancelled = false;
    setPriceLoading(true);
    prestationsApi.estimerPrix(d.prestData.id_prestation, params)
      .then((res) => { if (!cancelled) setLivePrice(res); })
      .catch(() => { if (!cancelled) setLivePrice(null); })
      .finally(() => { if (!cancelled) setPriceLoading(false); });
    return () => { cancelled = true; };
  }, [d.prestData, d.quantity, d.surface, d.surfaceKnown, d.longueur, d.largeur, d.interventionType, isSurfaceUnit]);

  const goBack = () => {
    if (phase === "type") { setShowQuit(true); return; }
    if (phase === "metier") { setPhase("type"); return; }
    if (phase === "parcours") { setPhase("metier"); return; }
    if ((phase === "A" || phase === "B" || phase === "IA") && subStep === 1) { setPhase("parcours"); setSubStep(1); return; }
    if (phase === "A" || phase === "B" || phase === "IA") { setSubStep((p) => p - 1); }
  };

  const totalProg = phase === "A" ? 10 : phase === "B" ? 8 : phase === "IA" ? 6 : 3;
  const curProg = phase === "type" ? 1 : phase === "metier" ? 2 : phase === "parcours" ? 3 : 3 + subStep;

  const phaseLabel = () => {
    if (phase === "type") return "Type d'intervention";
    if (phase === "metier") return "Choix du métier";
    if (phase === "parcours") return "Type de projet";
    if (phase === "A") return (["Prestation", "Quantité", "Superficie", "Fournitures", "Localisation", "Date et heure", "Résumé & Confirmation"] as const)[subStep - 1] || "";
    if (phase === "B") return (["Description du projet", "Documents joints", "Budget & délai", "Localisation", "Résumé & Envoi"] as const)[subStep - 1] || "";
    if (phase === "IA") return "Assistant IA";
    return "";
  };

  const handleConfirm = async () => {
    // If not logged in, show login gate first
    if (!store?.currentUser) {
      setPhase("login-gate");
      return;
    }

    setLoading(true);
    try {
      // d.categorieId / d.prestData.id_prestation sont désormais les vrais
      // identifiants du catalogue DB (choisis directement dans les étapes
      // "metier"/"A", plus de correspondance approximative par nom de texte).
      const categorie_id = d.categorieId || categories[0]?.id_categorie || "";

      // Localisation / adresse
      const localisation = [d.adresse, d.ville].filter(Boolean).join(", ") || d.ville || "Cotonou";

      const form = new FormData();
      form.append("type_intervention", d.interventionType || "planifiee");
      form.append("id_categorie", categorie_id);
      form.append("mode_attribution", "standard");
      if (d.date) form.append("date_souhaitee", d.date);

      if (phase === "A" && d.prestData) {
        form.append("parcours", "A_standard");
        form.append("id_prestation", d.prestData.id_prestation);
        if (effectiveQty > 1) form.append("quantite", String(Math.round(effectiveQty)));
        if (d.surfaceKnown && d.surface) form.append("dimensions[surface]", d.surface);
        if (!d.surfaceKnown && d.longueur && d.largeur) {
          form.append("dimensions[longueur]", d.longueur);
          form.append("dimensions[largeur]", d.largeur);
        }
      } else {
        // Parcours B (grands travaux) — ou repli si aucune prestation catalogue
        // n'a été sélectionnée pour le Parcours A.
        const descParts: string[] = [];
        if (d.prestData) descParts.push(`Prestation souhaitée : ${d.metier} — ${d.prestData.nom}`);
        else if (d.metier) descParts.push(`Métier : ${d.metier}`);
        if (d.quantity > 1) descParts.push(`Quantité : ${d.quantity} ${d.prestData?.unite_mesure || ""}`);
        if (d.description) descParts.push(d.description);
        if (d.fournitures) descParts.push("Fournitures incluses par l'artisan souhaitées");
        if (d.delaiProjet) descParts.push(`Délai souhaité : ${d.delaiProjet}`);
        const description = descParts.join("\n") || d.metier || "Demande de service";

        form.append("parcours", "B_grands_travaux");
        form.append("description", description.slice(0, 5000).padEnd(10, " ")); // min 10 caractères exigés par le backend
        if (d.budget) form.append("budget_estimatif", d.budget.replace(/[^\d.]/g, ""));
        form.append("localisation", localisation);

        uploadFiles.forEach((f) => {
          const field = f.type.startsWith("image/") ? "photos[]" : f.type.startsWith("video/") ? "videos[]" : "plans[]";
          form.append(field, f);
        });
      }

      const res = await demandesApi.create(form);
      setCreatedRequestId(res.data.id_demande);
      setPhase("success");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Erreur lors de la soumission";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleIaAnalyze = async () => {
    setIaStep("analyzing");
    await new Promise((r) => setTimeout(r, 2500));
    // Démo : l'assistant IA ne fait pas (encore) de vraie analyse d'image/texte
    // côté backend — on simule un temps d'analyse puis on "détecte" la
    // première catégorie du catalogue réel qui a au moins une prestation,
    // pour rester cohérent avec la base de données plutôt que de proposer un
    // métier/prestation fictif qui pourrait ne pas exister.
    const catWithPrest = categories.find((c) => (c.prestations?.length ?? 0) > 0);
    if (catWithPrest && catWithPrest.prestations?.[0]) {
      upd("metier", catWithPrest.nom);
      upd("categorieId", catWithPrest.id_categorie);
      upd("prestId", catWithPrest.prestations[0].id_prestation);
      upd("prestData", catWithPrest.prestations[0]);
    }
    setIaStep("result");
  };

  if (showQuit) return (
    <ModalBase onClose={() => setShowQuit(false)}>
      <div className="p-7 text-center">
        <div className="w-14 h-14 bg-[#e9eae5] rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-[#5a5a57]" />
        </div>
        <h3 className="font-display font-bold text-lg text-[#242421] mb-2">Quitter le configurateur ?</h3>
        <p className="text-sm text-[#5a5a57] mb-6 leading-relaxed">Votre progression sera perdue. Vous pourrez recommencer à tout moment depuis la page d{"'"}accueil.</p>
        <div className="flex gap-3">
          <button onClick={() => setShowQuit(false)} className="flex-1 border-2 border-[#242421]/12 hover:border-[#b6f022] text-[#242421] py-3 rounded-xl text-sm font-semibold transition-all">Continuer</button>
          <button onClick={onClose} className="flex-1 bg-[#242421] hover:bg-[#386f21] text-white py-3 rounded-xl text-sm font-semibold transition-all">Quitter</button>
        </div>
      </div>
    </ModalBase>
  );

  if (phase === "success") return (
    <ModalBase onClose={onClose} xl>
      <div className="p-8 sm:p-12 text-center max-w-lg mx-auto">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 280, damping: 20 }}
          className="w-24 h-24 bg-[#b6f022] rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-12 h-12 text-[#242421]" />
        </motion.div>
        <h2 className="font-display font-black text-2xl text-[#242421] mb-3">Demande transmise !</h2>
        <p className="text-[#5a5a57] text-sm leading-relaxed mb-6">
          Votre demande a été transmise à l{"'"}administration BeninArtisan. Des artisans qualifiés vous seront proposés sous peu.
        </p>
        <div className="bg-[#f8f9f4] rounded-2xl p-5 mb-6 text-left space-y-2.5 border border-[#e9eae5]">
          {[
            { label: "Référence", val: createdRequestId ? `#${createdRequestId.slice(0, 8).toUpperCase()}` : `#BA-${Math.floor(Math.random() * 90000 + 10000)}` },
            { label: "Statut", val: "En attente d'assignation" },
            { label: "Délai de réponse", val: "Sous 2h ouvrées" },
          ].map(({ label, val }) => (
            <div key={label} className="flex justify-between text-xs">
              <span className="text-[#5a5a57]">{label}</span>
              <span className="font-bold text-[#242421]">{val}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2.5">
          {store?.currentUser ? (
            <button onClick={onClose}
              className="w-full bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2">
              <Check className="w-4 h-4" /> Voir mes demandes
            </button>
          ) : (
            <button onClick={() => { onClose(); openModal("login"); }}
              className="w-full bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-black py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2">
              <User className="w-4 h-4" /> Suivre ma demande dans mon espace
            </button>
          )}
          <button onClick={onClose} className="w-full border border-[#242421]/12 hover:border-[#b6f022] text-[#242421] font-medium py-3 rounded-xl text-sm transition-all">Fermer</button>
        </div>
      </div>
    </ModalBase>
  );

  // Login gate — user must be connected to submit
  if (phase === "login-gate") return (
    <ModalBase onClose={onClose}>
      <div className="p-7 text-center">
        <div className="w-14 h-14 bg-[#b6f022]/15 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <User className="w-7 h-7 text-[#386f21]" />
        </div>
        <h3 className="font-display font-bold text-lg text-[#242421] mb-2">Connexion requise</h3>
        <p className="text-sm text-[#5a5a57] mb-6 leading-relaxed">
          Pour soumettre votre demande, vous devez être connecté à votre espace client.
        </p>
        <div className="flex flex-col gap-3">
          <button onClick={() => { onClose(); openModal("login"); }}
            className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-black py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2">
            <ArrowRight className="w-4 h-4" /> Se connecter
          </button>
          <button onClick={() => { onClose(); openModal("register-client"); }}
            className="w-full border border-[#242421]/15 hover:border-[#b6f022] text-[#242421] font-medium py-3 rounded-xl text-sm transition-all">
            Créer un compte
          </button>
          <button onClick={() => setPhase("A")} className="text-xs text-[#5a5a57] hover:text-[#386f21] transition-colors py-1">
            ← Retour à la demande
          </button>
        </div>
      </div>
    </ModalBase>
  );

  const selectedCategoryData = categories.find((c) => c.id_categorie === d.categorieId) || null;
  const MetierIconComp = resolveCategoryIcon(selectedCategoryData?.icone);

  const summaryContent = (
    <div className="p-5 space-y-5">
      <p className="font-display font-bold text-[#242421] text-sm">Récapitulatif</p>

      {d.interventionType && (
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${d.interventionType === "urgente" ? "bg-red-50" : "bg-[#b6f022]/15"}`}>
            {d.interventionType === "urgente" ? <Zap className="w-4 h-4 text-red-500" /> : <Calendar className="w-4 h-4 text-[#386f21]" />}
          </div>
          <div>
            <p className="text-[10px] text-[#5a5a57] uppercase tracking-wide font-bold">Intervention</p>
            <p className="font-semibold text-[#242421] text-xs capitalize">{d.interventionType}</p>
          </div>
        </div>
      )}

      {d.metier && (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#242421]/6 flex items-center justify-center shrink-0">
            {MetierIconComp && <MetierIconComp className="w-4 h-4 text-[#242421]" />}
          </div>
          <div>
            <p className="text-[10px] text-[#5a5a57] uppercase tracking-wide font-bold">Métier</p>
            <p className="font-semibold text-[#242421] text-xs">{d.metier}</p>
          </div>
        </div>
      )}

      {d.prestData && (
        <div className="bg-[#f0f1ec] rounded-xl p-3">
          <p className="text-[10px] text-[#5a5a57] uppercase tracking-wide font-bold mb-1">Prestation</p>
          <p className="font-semibold text-[#242421] text-xs">{d.prestData.nom}</p>
          {effectiveQty > 0 && (
            <p className="text-[10px] text-[#5a5a57] mt-0.5">{effectiveQty.toFixed(isSurfaceUnit ? 1 : 0)} {d.prestData.unite_mesure}</p>
          )}
        </div>
      )}

      {d.ville && (
        <div className="flex items-start gap-2">
          <MapPin className="w-3.5 h-3.5 text-[#386f21] shrink-0 mt-0.5" />
          <p className="text-xs text-[#242421] font-semibold">{d.ville}{d.adresse ? `, ${d.adresse}` : ""}</p>
        </div>
      )}

      {livePrice ? (
        <div className="bg-[#242421] rounded-2xl p-4 space-y-2">
          <p className="font-bold text-white text-xs mb-2">Estimation de prix</p>
          {[
            { label: "Main-d'oeuvre", val: livePrice.estimations.main_oeuvre },
            { label: "Déplacement", val: livePrice.estimations.deplacement },
            ...(livePrice.estimations.fourniture > 0 ? [{ label: "Fournitures", val: livePrice.estimations.fourniture }] : []),
            ...(livePrice.majoration_urgence > 0 ? [{ label: "Suppl. urgence", val: livePrice.majoration_urgence }] : []),
          ].map(({ label, val }) => (
            <div key={label} className="flex justify-between text-[11px]">
              <span className="text-white/55">{label}</span>
              <span className="text-white font-semibold">{val.toLocaleString()} F</span>
            </div>
          ))}
          <div className="border-t border-white/15 pt-2 flex justify-between items-center">
            <span className="text-white font-bold text-xs">Total estimatif</span>
            <span className="text-[#b6f022] font-black text-base">{livePrice.total.toLocaleString()} F</span>
          </div>
          <p className="text-white/35 text-[10px] leading-tight">Estimation indicative. Le devis définitif sera établi par l{"'"}artisan assigné.</p>
        </div>
      ) : priceLoading ? (
        <div className="bg-[#f0f1ec] rounded-xl p-3 text-center text-xs text-[#5a5a57]">Calcul de l{"'"}estimation...</div>
      ) : (
        <div className="space-y-2">
          {[{ Icon: Shield, text: "Paiement sécurisé" }, { Icon: BadgeCheck, text: "Artisans vérifiés" }, { Icon: RefreshCw, text: "Médiation garantie" }].map(({ Icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-xs text-[#5a5a57]">
              <Icon className="w-3.5 h-3.5 text-[#6db916] shrink-0" />{text}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderA = () => {
    const prestations: Prestation[] = selectedCategoryData?.prestations ?? [];
    if (subStep === 1) return (
      <div className="space-y-2.5">
        <p className="text-sm text-[#5a5a57] mb-3">Choisissez la prestation dont vous avez besoin.</p>
        {prestations.length === 0 ? (
          <p className="text-sm text-[#5a5a57] italic">Aucune prestation catalogue pour ce métier pour l{"'"}instant — utilisez plutôt "Grands travaux" à l{"'"}étape précédente pour décrire votre besoin librement.</p>
        ) : prestations.map((p) => (
          <button key={p.id_prestation} onClick={() => { upd("prestId", p.id_prestation); upd("prestData", p); }}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${d.prestId === p.id_prestation ? "border-[#b6f022] bg-[#b6f022]/8" : "border-[#242421]/8 hover:border-[#b6f022]/40 bg-white"}`}>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${d.prestId === p.id_prestation ? "bg-[#b6f022]" : "bg-[#e9eae5]"}`}>
              <Wrench className={`w-4 h-4 ${d.prestId === p.id_prestation ? "text-[#242421]" : "text-[#5a5a57]"}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[#242421] text-sm">{p.nom}</p>
              <p className="text-xs text-[#5a5a57] mt-0.5">{TARIF_LABEL[p.type_tarification] ?? "Prix sur devis"}{p.unite_mesure ? ` · ${p.unite_mesure}` : ""}</p>
            </div>
            {d.prestId === p.id_prestation && <CheckCircle className="w-5 h-5 text-[#386f21] shrink-0" />}
          </button>
        ))}
        <PrimaryBtn onClick={() => { if (!d.prestId) return; setSubStep(isSurfaceUnit ? 3 : 2); }} disabled={!d.prestId}>Continuer</PrimaryBtn>
      </div>
    );

    if (subStep === 2) return (
      <div className="space-y-5">
        <p className="text-sm text-[#5a5a57]">Combien de <strong className="text-[#242421]">{d.prestData?.unite_mesure || "unités"}</strong> souhaitez-vous ?</p>
        <div className="bg-[#f8f9f4] rounded-2xl p-6 text-center border border-[#e9eae5]">
          <div className="flex items-center justify-center gap-6">
            <button onClick={() => upd("quantity", Math.max(1, d.quantity - 1))}
              className="w-12 h-12 bg-[#242421] hover:bg-[#386f21] text-white rounded-xl font-bold text-2xl transition-colors active:scale-95 flex items-center justify-center">
              <span style={{ lineHeight: 1 }}>-</span>
            </button>
            <div className="text-center w-16">
              <span className="font-display font-black text-5xl text-[#242421]">{d.quantity}</span>
              <p className="text-xs text-[#5a5a57] mt-1">{d.prestData?.unite_mesure || "unité(s)"}</p>
            </div>
            <button onClick={() => upd("quantity", d.quantity + 1)}
              className="w-12 h-12 bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] rounded-xl font-bold text-2xl transition-colors active:scale-95 flex items-center justify-center">
              <span style={{ lineHeight: 1 }}>+</span>
            </button>
          </div>
          {priceLoading ? (
            <p className="mt-4 text-sm text-[#5a5a57]">Calcul de l{"'"}estimation...</p>
          ) : livePrice ? (
            <p className="mt-4 text-sm font-bold text-[#386f21]">Estimation : {livePrice.total.toLocaleString()} FCFA</p>
          ) : null}
        </div>
        <PrimaryBtn onClick={() => setSubStep(4)}>Continuer</PrimaryBtn>
      </div>
    );

    if (subStep === 3) return (
      <div className="space-y-4">
        <p className="text-sm text-[#5a5a57]">Connaissez-vous la superficie à traiter ?</p>
        <div className="grid grid-cols-2 gap-3">
          {([{ val: true, title: "Oui, je connais", sub: "Je saisis directement la superficie" }, { val: false, title: "Non, je vais mesurer", sub: "Je saisis longueur × largeur" }] as const).map(({ val, title, sub }) => (
            <button key={String(val)} onClick={() => upd("surfaceKnown", val)}
              className={`p-4 rounded-xl border-2 text-left transition-all ${d.surfaceKnown === val ? "border-[#b6f022] bg-[#b6f022]/8" : "border-[#242421]/8 hover:border-[#b6f022]/40"}`}>
              {d.surfaceKnown === val && <CheckCircle className="w-4 h-4 text-[#386f21] mb-2" />}
              <p className="font-bold text-[#242421] text-sm">{title}</p>
              <p className="text-xs text-[#5a5a57] mt-1">{sub}</p>
            </button>
          ))}
        </div>
        {d.surfaceKnown === true && (
          <div>
            <FormInput label={`Superficie (${d.prestData?.unite_mesure || "m²"})`} type="number" placeholder="ex: 25" value={d.surface} onChange={(e) => upd("surface", e.target.value)} />
            {d.surface && <p className="text-xs text-[#386f21] mt-1 font-semibold">{parseFloat(d.surface).toFixed(1)} {d.prestData?.unite_mesure} sélectionné</p>}
          </div>
        )}
        {d.surfaceKnown === false && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Longueur (m)" type="number" placeholder="ex: 5" value={d.longueur} onChange={(e) => upd("longueur", e.target.value)} />
              <FormInput label="Largeur (m)" type="number" placeholder="ex: 4" value={d.largeur} onChange={(e) => upd("largeur", e.target.value)} />
            </div>
            {d.longueur && d.largeur && (
              <div className="bg-[#b6f022]/10 border border-[#b6f022]/25 rounded-xl p-3 text-center">
                <p className="text-sm font-bold text-[#386f21]">Surface : {effectiveSurface.toFixed(1)} {d.prestData?.unite_mesure}</p>
              </div>
            )}
          </div>
        )}
        <PrimaryBtn onClick={() => setSubStep(4)} disabled={d.surfaceKnown === null || (d.surfaceKnown === true && !d.surface) || (d.surfaceKnown === false && (!d.longueur || !d.largeur))}>
          Continuer
        </PrimaryBtn>
      </div>
    );

    if (subStep === 4) return (
      <div className="space-y-4">
        <p className="text-sm text-[#5a5a57]">L{"'"}artisan doit-il apporter les fournitures nécessaires ?</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {([{ val: true, title: "Oui, fournitures incluses", sub: "L'artisan apporte le matériel", Icon: Package }, { val: false, title: "Non, je fournis moi-même", sub: "Vous avez déjà le matériel", Icon: CheckCircle }] as const).map(({ val, title, sub, Icon }) => (
            <button key={String(val)} onClick={() => upd("fournitures", val)}
              className={`p-5 rounded-xl border-2 text-left transition-all flex flex-col gap-2 ${d.fournitures === val ? "border-[#b6f022] bg-[#b6f022]/8" : "border-[#242421]/8 hover:border-[#b6f022]/40"}`}>
              <Icon className={`w-5 h-5 ${d.fournitures === val ? "text-[#386f21]" : "text-[#5a5a57]"}`} />
              <div>
                <p className="font-bold text-[#242421] text-sm">{title}</p>
                <p className="text-xs text-[#5a5a57] mt-0.5">{sub}</p>
              </div>
            </button>
          ))}
        </div>
        {d.fournitures && (
          <div className="bg-[#e9eae5] rounded-xl p-3 text-xs text-[#5a5a57] flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-[#386f21] shrink-0" />
            Le coût des fournitures est inclus dans l{"'"}estimation finale calculée par l{"'"}artisan.
          </div>
        )}
        <PrimaryBtn onClick={() => setSubStep(5)}>Continuer</PrimaryBtn>
      </div>
    );

    if (subStep === 5) return (
      <div className="space-y-4">
        <p className="text-sm text-[#5a5a57]">Où se trouve le lieu d{"'"}intervention ?</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {VILLES.map((v) => (
            <button key={v} onClick={() => upd("ville", v)}
              className={`py-2.5 px-3 rounded-xl text-sm font-semibold border-2 transition-all ${d.ville === v ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#242421]/8 text-[#5a5a57] hover:border-[#b6f022]/40"}`}>
              {v}
            </button>
          ))}
        </div>
        <FormInput label="Adresse ou quartier précis" placeholder="Quartier, rue, repère proche..." value={d.adresse} onChange={(e) => upd("adresse", e.target.value)} />
        <div className="flex items-center gap-3 bg-[#e9eae5] rounded-xl p-3 cursor-pointer hover:bg-[#dfe0da] transition-colors">
          <MapPin className="w-4 h-4 text-[#386f21] shrink-0" />
          <p className="text-sm flex-1 font-medium text-[#242421]">Utiliser ma position GPS</p>
          <span className="text-xs text-[#386f21] font-bold">Activer</span>
        </div>
        <PrimaryBtn onClick={() => setSubStep(d.interventionType === "planifiee" ? 6 : 7)} disabled={!d.ville}>
          {d.interventionType === "planifiee" ? "Choisir la date" : "Voir le résumé"}
        </PrimaryBtn>
      </div>
    );

    if (subStep === 6) return (
      <div className="space-y-4">
        <p className="text-sm text-[#5a5a57]">Quand souhaitez-vous que l{"'"}artisan intervienne ?</p>
        <FormInput label="Date souhaitée" type="date" value={d.date} onChange={(e) => upd("date", e.target.value)}
          min={new Date(Date.now() + 86400000).toISOString().split("T")[0]} />
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Créneau horaire</label>
          <div className="grid grid-cols-3 gap-2">
            {["Matin (8h-12h)", "Après-midi (12h-18h)", "Soir (18h-21h)"].map((h) => (
              <button key={h} onClick={() => upd("heure", h)}
                className={`py-2.5 px-2 rounded-xl text-xs font-semibold border-2 transition-all text-center ${d.heure === h ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#242421]/8 text-[#5a5a57] hover:border-[#b6f022]/40"}`}>
                {h}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-start gap-2.5 bg-[#b6f022]/10 border border-[#b6f022]/25 rounded-xl p-3">
          <Info className="w-3.5 h-3.5 text-[#386f21] shrink-0 mt-0.5" />
          <p className="text-xs text-[#386f21] font-medium">L{"'"}artisan confirmera sa disponibilité après validation de votre demande.</p>
        </div>
        <PrimaryBtn onClick={() => setSubStep(7)} disabled={!d.date || !d.heure}>Voir le résumé</PrimaryBtn>
      </div>
    );

    if (subStep === 7) return (
      <div className="space-y-4">
        <div className="bg-[#f8f9f4] rounded-2xl p-5 space-y-3 border border-[#e9eae5]">
          <h3 className="font-display font-bold text-[#242421] text-sm">Résumé de votre demande</h3>
          {[
            { label: "Prestation", val: `${d.metier} — ${d.prestData?.nom}` },
            ...(isSurfaceUnit ? [{ label: "Superficie", val: `${effectiveSurface.toFixed(1)} ${d.prestData?.unite_mesure}` }] : [{ label: "Quantité", val: `${d.quantity} ${d.prestData?.unite_mesure}` }]),
            { label: "Fournitures", val: d.fournitures ? "Incluses par l'artisan" : "Fournies par le client" },
            { label: "Localisation", val: `${d.ville}${d.adresse ? `, ${d.adresse}` : ""}` },
            { label: "Intervention", val: d.interventionType === "urgente" ? "Urgente" : "Planifiée" },
            ...(d.date ? [{ label: "Date", val: `${d.date}${d.heure ? ` · ${d.heure}` : ""}` }] : []),
          ].map(({ label, val }) => (
            <div key={label} className="flex items-start gap-3 text-sm border-b border-[#e9eae5] pb-2.5 last:border-0 last:pb-0">
              <span className="text-[#5a5a57] shrink-0 text-xs w-28">{label}</span>
              <span className="font-semibold text-[#242421] text-xs">{val}</span>
            </div>
          ))}
        </div>

        {priceLoading ? (
          <div className="bg-[#f8f9f4] rounded-2xl p-5 text-center text-sm text-[#5a5a57] border border-[#e9eae5]">Calcul de l{"'"}estimation...</div>
        ) : livePrice && (
          <div className="bg-[#242421] rounded-2xl p-5 space-y-2.5">
            <p className="font-bold text-white text-sm mb-1">Prix estimatif détaillé</p>
            {[
              { label: "Main-d'oeuvre", val: livePrice.estimations.main_oeuvre },
              { label: "Déplacement", val: livePrice.estimations.deplacement },
              ...(livePrice.estimations.fourniture > 0 ? [{ label: "Fournitures", val: livePrice.estimations.fourniture }] : []),
              ...(livePrice.majoration_urgence > 0 ? [{ label: "Supplément urgence", val: livePrice.majoration_urgence }] : []),
            ].map(({ label, val }) => (
              <div key={label} className="flex justify-between text-xs">
                <span className="text-white/55">{label}</span>
                <span className="text-white font-semibold">{val.toLocaleString()} FCFA</span>
              </div>
            ))}
            <div className="border-t border-white/15 pt-2.5 flex justify-between items-center">
              <span className="text-white font-bold text-sm">Total estimatif</span>
              <span className="text-[#b6f022] font-black text-xl">{livePrice.total.toLocaleString()} FCFA</span>
            </div>
            <p className="text-white/30 text-[10px] leading-tight">Estimation indicative. Le devis définitif sera établi par l{"'"}artisan assigné.</p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {[{ Icon: Shield, label: "Paiement sécurisé" }, { Icon: BadgeCheck, label: "Artisan vérifié" }, { Icon: Calendar, label: d.interventionType === "urgente" ? "Délai < 2h" : "Sur RDV" }].map(({ Icon, label }) => (
            <div key={label} className="bg-[#f0f1ec] rounded-xl p-3 text-center">
              <Icon className="w-4 h-4 text-[#386f21] mx-auto mb-1" />
              <p className="text-[10px] font-semibold text-[#242421] leading-tight">{label}</p>
            </div>
          ))}
        </div>

        <p className="text-xs text-[#5a5a57] text-center leading-relaxed">
          Aucun paiement avant votre validation finale. L{"'"}artisan sera sélectionné et proposé par l{"'"}administration.
        </p>

        <PrimaryBtn onClick={handleConfirm} loading={loading}>
          <ArrowRight className="w-4 h-4" /> Confirmer ma demande
        </PrimaryBtn>
      </div>
    );
    return null;
  };

  const renderB = () => {
    if (subStep === 1) return (
      <div className="space-y-4">
        <p className="text-sm text-[#5a5a57]">Décrivez votre projet en détail : superficie, état actuel, matériaux souhaités, contraintes.</p>
        <FormTextarea label="Description du projet" rows={5} placeholder="Ex: Je souhaite rénover mon salon de 30m². Démolition cloison, enduit, peinture 2 couches, nouveau carrelage..." value={d.description} onChange={(e) => upd("description", e.target.value)} />
        <PrimaryBtn onClick={() => setSubStep(2)} disabled={d.description.length < 20}>Continuer</PrimaryBtn>
      </div>
    );

    if (subStep === 2) return (
      <div className="space-y-4">
        <p className="text-sm text-[#5a5a57]">Ajoutez des fichiers pour aider l{"'"}artisan à comprendre votre projet (facultatif).</p>
        {([
          { accept: "image/*", Icon: Camera, label: "Photos du lieu ou de l'existant", sub: "JPG, PNG — max 10 Mo" },
          { accept: "video/*", Icon: Play, label: "Vidéos de présentation", sub: "MP4, MOV — max 50 Mo" },
          { accept: ".pdf,.dwg,.png,.jpg", Icon: FileText, label: "Plans ou documents", sub: "PDF, DWG, PNG — max 20 Mo" },
        ]).map(({ accept, Icon, label, sub }) => {
          const count = uploadFiles.filter((f) => {
            if (accept === "image/*") return f.type.startsWith("image/") && !f.type.startsWith("video/");
            if (accept === "video/*") return f.type.startsWith("video/");
            return f.name.match(/\.(pdf|dwg|png|jpg|jpeg)$/i);
          }).length;
          return (
            <label key={accept} className={`border-2 border-dashed rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-all ${count > 0 ? "border-[#b6f022] bg-[#b6f022]/5" : "border-[#242421]/12 hover:border-[#b6f022]/40"}`}>
              <input type="file" accept={accept} multiple className="sr-only"
                onChange={(e) => {
                  const newFiles = Array.from(e.target.files || []);
                  const oversized = newFiles.filter((f) => f.size > 50 * 1024 * 1024);
                  if (oversized.length) { toast.error("Fichier trop volumineux (max 50 Mo)"); return; }
                  setUploadFiles((prev) => [...prev, ...newFiles]);
                }} />
              {count > 0 ? <CheckCircle className="w-5 h-5 text-[#386f21] shrink-0" /> : <Icon className="w-5 h-5 text-[#5a5a57] shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#242421]">{label}</p>
                <p className="text-xs text-[#5a5a57]">{sub}</p>
              </div>
              {count > 0 && <span className="text-xs font-bold text-[#386f21] bg-[#b6f022]/20 px-2 py-1 rounded-full shrink-0">{count} fichier(s)</span>}
            </label>
          );
        })}
        {uploadFiles.length > 0 && (
          <div className="flex items-center justify-between bg-[#e9eae5] rounded-xl px-4 py-2.5">
            <span className="text-xs text-[#5a5a57]">{uploadFiles.length} fichier(s) sélectionné(s)</span>
            <button onClick={() => setUploadFiles([])} className="text-xs text-red-500 hover:text-red-700 font-semibold transition-colors">Supprimer tout</button>
          </div>
        )}
        <PrimaryBtn onClick={() => setSubStep(3)}>
          {uploadFiles.length > 0 ? "Continuer" : "Passer cette étape"}
        </PrimaryBtn>
      </div>
    );

    if (subStep === 3) return (
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Budget estimatif</label>
          <div className="grid grid-cols-2 gap-2">
            {["50 000 – 200 000 F", "200 000 – 500 000 F", "500 000 – 1 500 000 F", "1 500 000 F et plus"].map((b) => (
              <button key={b} onClick={() => upd("budget", b)}
                className={`py-3 px-3 rounded-xl text-xs font-semibold border-2 transition-all text-left ${d.budget === b ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#242421]/8 text-[#5a5a57] hover:border-[#b6f022]/40"}`}>
                {b}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Délai souhaité</label>
          <div className="grid grid-cols-2 gap-2">
            {["Dès que possible", "Dans 2 semaines", "Dans 1 mois", "Dans 2 à 3 mois"].map((dl) => (
              <button key={dl} onClick={() => upd("delaiProjet", dl)}
                className={`py-3 px-3 rounded-xl text-xs font-semibold border-2 transition-all ${d.delaiProjet === dl ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#242421]/8 text-[#5a5a57] hover:border-[#b6f022]/40"}`}>
                {dl}
              </button>
            ))}
          </div>
        </div>
        <PrimaryBtn onClick={() => setSubStep(4)} disabled={!d.budget || !d.delaiProjet}>Continuer</PrimaryBtn>
      </div>
    );

    if (subStep === 4) return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {VILLES.map((v) => (
            <button key={v} onClick={() => upd("ville", v)}
              className={`py-2.5 px-3 rounded-xl text-sm font-semibold border-2 transition-all ${d.ville === v ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#242421]/8 text-[#5a5a57] hover:border-[#b6f022]/40"}`}>
              {v}
            </button>
          ))}
        </div>
        <FormInput label="Adresse ou quartier" placeholder="Quartier, rue, repère proche..." value={d.adresse} onChange={(e) => upd("adresse", e.target.value)} />
        <PrimaryBtn onClick={() => setSubStep(5)} disabled={!d.ville}>Voir le résumé</PrimaryBtn>
      </div>
    );

    if (subStep === 5) return (
      <div className="space-y-4">
        <div className="bg-[#f8f9f4] rounded-2xl p-5 space-y-3 border border-[#e9eae5]">
          <h3 className="font-display font-bold text-[#242421] text-sm">Cahier des charges généré</h3>
          {[
            { label: "Métier", val: d.metier },
            { label: "Besoin", val: d.description.slice(0, 90) + (d.description.length > 90 ? "..." : "") },
            { label: "Budget", val: d.budget },
            { label: "Délai", val: d.delaiProjet },
            { label: "Localisation", val: `${d.ville}${d.adresse ? `, ${d.adresse}` : ""}` },
            { label: "Fichiers", val: `${d.nbPhotos + d.nbVideos + d.nbPlans} fichier(s) joint(s)` },
          ].map(({ label, val }) => (
            <div key={label} className="flex gap-3 text-xs border-b border-[#e9eae5] pb-2.5 last:border-0 last:pb-0">
              <span className="text-[#5a5a57] shrink-0 w-24">{label}</span>
              <span className="font-semibold text-[#242421]">{val}</span>
            </div>
          ))}
        </div>
        <div className="bg-[#386e69]/10 border border-[#386e69]/25 rounded-xl p-4">
          <p className="text-xs text-[#386e69] font-semibold leading-relaxed">
            Des artisans qualifiés recevront votre cahier des charges et vous soumettront des devis personnalisés.
          </p>
        </div>
        <PrimaryBtn onClick={handleConfirm} loading={loading}>
          <Send className="w-4 h-4" /> Envoyer à l{"'"}administration
        </PrimaryBtn>
      </div>
    );
    return null;
  };

  const renderIA = () => {
    if (iaStep === "method") return (
      <div className="space-y-3">
        <p className="text-sm text-[#5a5a57] mb-4">Comment souhaitez-vous décrire votre problème à l{"'"}assistant IA ?</p>
        {([
          { method: "photo" as const, Icon: Camera, title: "Envoyer une photo", sub: "L'IA analyse votre photo et identifie le problème" },
          { method: "voix" as const, Icon: Smartphone, title: "Décrire avec la voix", sub: "Parlez de votre problème, l'IA transcrit et analyse" },
          { method: "texte" as const, Icon: MessageSquare, title: "Écrire librement", sub: "Décrivez le problème en quelques phrases" },
        ] as const).map(({ method, Icon, title, sub }) => (
          <button key={method} onClick={() => upd("iaMethod", method)}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${d.iaMethod === method ? "border-[#b6f022] bg-[#b6f022]/8" : "border-[#242421]/8 hover:border-[#b6f022]/40"}`}>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${d.iaMethod === method ? "bg-[#b6f022]" : "bg-[#e9eae5]"}`}>
              <Icon className={`w-5 h-5 ${d.iaMethod === method ? "text-[#242421]" : "text-[#5a5a57]"}`} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-[#242421] text-sm">{title}</p>
              <p className="text-xs text-[#5a5a57] mt-0.5">{sub}</p>
            </div>
            {d.iaMethod === method && <CheckCircle className="w-5 h-5 text-[#386f21] shrink-0" />}
          </button>
        ))}
        {d.iaMethod === "texte" && (
          <FormTextarea label="Décrivez votre problème" rows={3} placeholder="Ex: J'ai une fuite d'eau sous l'évier, l'eau coule lentement..." value={d.iaText} onChange={(e) => upd("iaText", e.target.value)} />
        )}
        <PrimaryBtn onClick={handleIaAnalyze} disabled={!d.iaMethod || (d.iaMethod === "texte" && !d.iaText)}>
          <Bot className="w-4 h-4" /> Analyser avec l{"'"}IA
        </PrimaryBtn>
      </div>
    );

    if (iaStep === "analyzing") return (
      <div className="py-10 text-center space-y-5">
        <div className="relative w-20 h-20 mx-auto">
          <div className="absolute inset-0 bg-[#b6f022]/25 rounded-full animate-ping" />
          <div className="w-20 h-20 bg-[#b6f022] rounded-full flex items-center justify-center relative">
            <Bot className="w-9 h-9 text-[#242421]" />
          </div>
        </div>
        <div>
          <p className="font-display font-bold text-[#242421] text-lg">Analyse en cours</p>
          <p className="text-sm text-[#5a5a57] mt-1">L{"'"}IA identifie le métier, la prestation et l{"'"}estimation</p>
        </div>
        <div className="max-w-xs mx-auto space-y-2.5">
          {["Analyse de la demande...", "Détection du problème...", "Estimation du tarif..."].map((step) => (
            <div key={step} className="flex items-center gap-2.5 text-xs text-[#5a5a57]">
              <Loader2 className="w-3.5 h-3.5 text-[#b6f022] animate-spin shrink-0" />{step}
            </div>
          ))}
        </div>
      </div>
    );

    if (iaStep === "result") return (
      <div className="space-y-4">
        <div className="bg-[#b6f022]/10 border border-[#b6f022]/30 rounded-2xl p-5">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 bg-[#b6f022] rounded-lg flex items-center justify-center">
              <Bot className="w-4 h-4 text-[#242421]" />
            </div>
            <span className="font-bold text-[#242421] text-sm">Résultat de l{"'"}analyse IA</span>
          </div>
          <div className="space-y-3">
            {[
              { label: "Métier détecté", val: "Électricité", confidence: 94 },
              { label: "Prestation probable", val: "Installer une prise", confidence: 88 },
              { label: "Estimation", val: "10 000 – 15 000 FCFA", confidence: null },
            ].map(({ label, val, confidence }) => (
              <div key={label} className="flex items-center justify-between gap-2">
                <span className="text-[#5a5a57] text-xs">{label}</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#242421] text-xs">{val}</span>
                  {confidence && <span className="text-[10px] bg-[#6db916]/20 text-[#386f21] font-bold px-1.5 py-0.5 rounded-full">{confidence}%</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => { setPhase("A"); setSubStep(2); }}
            className="bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-bold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-1.5">
            <ArrowRight className="w-4 h-4" /> Utiliser ces informations
          </button>
          <button onClick={() => { setIaStep("method"); upd("iaMethod", ""); upd("iaText", ""); }}
            className="border-2 border-[#242421]/12 hover:border-[#b6f022] text-[#242421] font-semibold py-3 rounded-xl text-sm transition-all">
            Modifier / Recommencer
          </button>
        </div>
      </div>
    );
    return null;
  };

  return (
    <ModalBase onClose={() => setShowQuit(true)} xl>
      <div className="sticky top-0 bg-white z-10 border-b border-[#e9eae5] rounded-t-[2rem]">
        <div className="flex items-center gap-3 px-5 py-4">
          <button onClick={goBack} className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-[#e9eae5] transition-colors shrink-0">
            <ChevronLeft className="w-5 h-5 text-[#242421]" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex gap-0.5 mb-1.5">
              {Array.from({ length: totalProg }).map((_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i < curProg ? "bg-[#b6f022]" : "bg-[#242421]/10"}`} />
              ))}
            </div>
            <p className="text-xs font-semibold text-[#5a5a57] truncate">{phaseLabel()}</p>
          </div>
          <button onClick={() => setShowQuit(true)} className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-[#e9eae5] transition-colors shrink-0">
            <X className="w-5 h-5 text-[#242421]/50" />
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row">
        <div className="flex-1 min-w-0 px-5 py-6">
          <motion.div key={`${phase}-${subStep}-${iaStep}`} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.18 }}>

            {phase === "type" && (
              <div className="space-y-4">
                <div>
                  <h2 className="font-display font-black text-xl text-[#242421] mb-1">Quel type d{"'"}intervention ?</h2>
                  <p className="text-sm text-[#5a5a57]">Choisissez selon l{"'"}urgence de votre situation.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  {([
                    { val: "urgente" as const, Icon: Zap, title: "Intervention urgente", sub: "L'artisan intervient dans les plus brefs délais", badge: "Moins de 2h en moyenne", accent: "#e2e221" },
                    { val: "planifiee" as const, Icon: Calendar, title: "Intervention planifiée", sub: "Vous choisissez librement la date et l'heure", badge: "A votre convenance", accent: "#b6f022" },
                  ] as const).map(({ val, Icon, title, sub, badge, accent }) => (
                    <button key={val} onClick={() => {
                      upd("interventionType", val);
                      // Si on arrive pré-rempli depuis la page Services (catégorie déjà
                      // choisie, éventuellement une prestation précise), on saute
                      // directement à l'étape pertinente au lieu de refaire choisir le
                      // métier depuis zéro.
                      if (d.prestData && d.categorieId) { setPhase("A"); setSubStep(isSurfaceUnit ? 3 : 2); }
                      else if (d.categorieId) { setPhase("parcours"); setSubStep(1); }
                      else { setPhase("metier"); }
                    }}
                      className={`flex flex-col gap-4 p-6 rounded-2xl border-2 text-left transition-all hover:shadow-lg active:scale-[0.98] ${d.interventionType === val ? "border-[#b6f022] shadow-md" : "border-[#242421]/8 hover:border-[#b6f022]/50"}`}>
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: accent + "22" }}>
                        <Icon className="w-7 h-7" style={{ color: accent === "#e2e221" ? "#7a7a00" : accent }} />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-[#242421] text-base mb-1">{title}</h3>
                        <p className="text-sm text-[#5a5a57] leading-relaxed">{sub}</p>
                        <span className="inline-block mt-3 text-[11px] font-semibold bg-[#e9eae5] text-[#5a5a57] px-3 py-1 rounded-full">{badge}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {phase === "metier" && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {d.interventionType === "urgente" && <span className="text-xs bg-red-50 text-red-500 font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><Zap className="w-3 h-3" /> Urgente</span>}
                    {d.interventionType === "planifiee" && <span className="text-xs bg-[#b6f022]/15 text-[#386f21] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><Calendar className="w-3 h-3" /> Planifiée</span>}
                  </div>
                  <h2 className="font-display font-black text-xl text-[#242421] mb-1">Quel métier avez-vous besoin ?</h2>
                  <p className="text-sm text-[#5a5a57]">Sélectionnez le type d{"'"}artisan dont vous avez besoin.</p>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {catsLoading ? (
                    [...Array(8)].map((_, i) => <div key={i} className="aspect-[4/3] rounded-2xl bg-[#e9eae5] animate-pulse" />)
                  ) : categories.length === 0 ? (
                    <p className="col-span-full text-sm text-[#5a5a57] italic">Aucun métier disponible pour le moment.</p>
                  ) : categories.map((cat) => {
                    const CatIcon = resolveCategoryIcon(cat.icone);
                    return (
                      <button key={cat.id_categorie} onClick={() => { upd("metier", cat.nom); upd("categorieId", cat.id_categorie); upd("prestId", ""); upd("prestData", null); setPhase("parcours"); setSubStep(1); }}
                        className={`flex flex-col rounded-2xl border-2 text-center transition-all hover:shadow-md active:scale-95 overflow-hidden ${d.categorieId === cat.id_categorie ? "border-[#b6f022] shadow-md" : "border-[#242421]/8 hover:border-[#b6f022]/50"}`}>
                        <div className="aspect-[4/3] bg-[#e9eae5] overflow-hidden relative flex items-center justify-center">
                          {cat.illustration
                            ? <img src={cat.illustration} alt={cat.nom} className="w-full h-full object-cover" loading="lazy" />
                            : <CatIcon className="w-8 h-8 text-[#386f21]" />}
                          {d.categorieId === cat.id_categorie && (
                            <div className="absolute inset-0 bg-[#b6f022]/50 flex items-center justify-center">
                              <CheckCircle className="w-6 h-6 text-white" />
                            </div>
                          )}
                        </div>
                        <div className="p-2 pb-3">
                          <p className="font-bold text-[#242421] text-xs leading-tight">{cat.nom}</p>
                          {cat.delai_moyen_intervention && <p className="text-[#5a5a57] text-[10px] mt-0.5">{cat.delai_moyen_intervention}</p>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {phase === "parcours" && (
              <div className="space-y-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs bg-[#b6f022]/15 text-[#386f21] font-bold px-2.5 py-1 rounded-full mb-2">{d.metier}</span>
                  <h2 className="font-display font-black text-xl text-[#242421] mb-1">Quel type de projet ?</h2>
                  <p className="text-sm text-[#5a5a57]">Choisissez votre parcours selon la nature de votre besoin.</p>
                </div>
                <div className="space-y-3 mt-2">
                  {([
                    { id: "standard", Icon: Zap, col: "#b6f022", title: "Prestations standardisées", sub: "Pour les interventions courantes avec estimation de prix immédiate.", badge: "Prix estimatif immédiat", phase: "A" as Phase },
                    { id: "grands-travaux", Icon: Wrench, col: "#386e69", title: "Grands travaux ou rénovation", sub: "Pour les projets d'ampleur nécessitant un devis personnalisé.", badge: "Devis personnalisé", phase: "B" as Phase },
                    { id: "ia", Icon: Bot, col: "#242421", title: "Je ne sais pas trop — Assistant IA", sub: "Envoyez une photo ou décrivez votre problème, l'IA détecte le besoin.", badge: "Recommandé si incertain", phase: "IA" as Phase },
                  ] as const).map(({ id, Icon, col, title, sub, badge, phase: targetPhase }) => (
                    <button key={id} onClick={() => { setPhase(targetPhase); setSubStep(1); if (targetPhase === "IA") setIaStep("method"); }}
                      className="w-full flex items-start gap-4 p-5 rounded-2xl border-2 border-[#242421]/8 hover:border-[#b6f022]/60 hover:shadow-md text-left transition-all active:scale-[0.99]">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: col + "18" }}>
                        <Icon className="w-6 h-6" style={{ color: col }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-[#242421] text-sm">{title}</h3>
                        <p className="text-xs text-[#5a5a57] mt-1 leading-relaxed">{sub}</p>
                        <span className="inline-block mt-2 text-[10px] font-semibold bg-[#e9eae5] text-[#5a5a57] px-2.5 py-0.5 rounded-full">{badge}</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#b6f022] shrink-0 mt-2" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {phase === "A" && (
              <div>
                <div className="mb-5">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-xs bg-[#b6f022]/20 text-[#386f21] font-bold px-2 py-0.5 rounded-full">{d.metier}</span>
                    {d.interventionType === "urgente" && <span className="text-xs bg-red-50 text-red-500 font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><Zap className="w-3 h-3" /> Urgente</span>}
                  </div>
                  <h2 className="font-display font-black text-xl text-[#242421]">{phaseLabel()}</h2>
                </div>
                {renderA()}
              </div>
            )}

            {phase === "B" && (
              <div>
                <div className="mb-5">
                  <span className="text-xs bg-[#386e69]/15 text-[#386e69] font-bold px-2 py-0.5 rounded-full">{d.metier} — Grands travaux</span>
                  <h2 className="font-display font-black text-xl text-[#242421] mt-1">{phaseLabel()}</h2>
                </div>
                {renderB()}
              </div>
            )}

            {phase === "IA" && (
              <div>
                <div className="mb-5">
                  <span className="text-xs bg-[#242421]/8 text-[#242421] font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5 w-fit"><Bot className="w-3 h-3" /> Assistant IA</span>
                  <h2 className="font-display font-black text-xl text-[#242421] mt-1">Analyse intelligente de votre besoin</h2>
                </div>
                {renderIA()}
              </div>
            )}
          </motion.div>
        </div>

        <div className="hidden lg:block w-72 shrink-0 border-l border-[#e9eae5] bg-[#f8f9f4] overflow-y-auto" style={{ borderBottomRightRadius: "calc(2rem - 1px)" }}>
          {summaryContent}
        </div>
      </div>

      {(d.metier || d.interventionType) && (
        <div className="lg:hidden border-t border-[#e9eae5] sticky bottom-0 bg-white z-10">
          <button onClick={() => setMobileSummary(!mobileSummary)}
            className="w-full flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-[#242421]">
            <span className="flex items-center gap-2">
              {livePrice
                ? <span className="text-[#386f21] font-bold">{livePrice.total.toLocaleString()} FCFA estimé</span>
                : <span>Voir le récapitulatif</span>}
            </span>
            <ChevronUp className={`w-4 h-4 text-[#5a5a57] transition-transform duration-200 ${mobileSummary ? "rotate-180" : ""}`} />
          </button>
          {mobileSummary && (
            <div className="border-t border-[#e9eae5] max-h-72 overflow-y-auto bg-[#f8f9f4]">
              {summaryContent}
            </div>
          )}
        </div>
      )}
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 5 — CONTACT ARTISAN
// ═══════════════════════════════════════════════════════════════════════════════

export function ContactArtisanModal({ onClose, artisan, openModal }: { onClose: () => void; artisan?: Artisan; openModal: OpenModal }) {
  // Pas d'endpoint backend permettant de contacter directement un artisan hors
  // du parcours demande → mission → conversation. On masque proprement plutôt
  // que de simuler un envoi qui n'arriverait nulle part, et on redirige vers
  // le vrai parcours (création de demande).
  return (
    <ModalBase onClose={onClose}>
      {artisan ? <ArtisanBanner artisan={artisan} onClose={onClose} /> : <ModalHeader title="Contacter l'artisan" onClose={onClose} />}
      <div className="px-6 pb-2">
        <UnavailableView
          title="Contact direct bientôt disponible"
          message="La messagerie directe avec un artisan s'ouvre automatiquement dès qu'une demande est acceptée par celui-ci. Publiez une demande pour entrer en contact avec des artisans disponibles."
          onClose={onClose}
        />
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 6 — REQUEST QUOTE
// ═══════════════════════════════════════════════════════════════════════════════

export function RequestQuoteModal({ onClose, artisan, openModal }: { onClose: () => void; artisan?: Artisan; openModal: OpenModal }) {
  // Il n'existe pas d'endpoint backend pour demander un devis à UN artisan
  // précis directement : le devis passe toujours par la création d'une
  // demande (POST /demandes), qui est ensuite proposée aux artisans par la
  // plateforme (ou sollicitée manuellement une fois la demande créée). On
  // masque ce raccourci et on redirige vers le vrai parcours.
  return (
    <ModalBase onClose={onClose}>
      {artisan ? <ArtisanBanner artisan={artisan} onClose={onClose} /> : <ModalHeader title="Demander un devis" onClose={onClose} />}
      <div className="px-6 pb-6">
        <UnavailableView
          title="Devis direct bientôt disponible"
          message="Pour obtenir un devis, publiez une demande détaillée : elle sera transmise aux artisans disponibles dans votre zone, y compris à cet artisan si son profil correspond."
          onClose={onClose}
        />
        <button onClick={() => { onClose(); openModal("post-request"); }}
          className="w-full mt-2 border border-[#242421]/12 hover:bg-[#e9eae5] py-3 rounded-xl text-sm font-semibold text-[#242421] transition-all">
          Publier une demande
        </button>
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 7 — BOOKING / PAYMENT (4 steps)
// ═══════════════════════════════════════════════════════════════════════════════

export function BookingModal({ onClose, artisan }: { onClose: () => void; artisan?: Artisan; openModal: OpenModal }) {
  // Le module Paiement n'a aucune route backend implémentée (fichier de
  // routes vide côté API) : aucune réservation payante en ligne n'est
  // possible aujourd'hui. On masque proprement plutôt que de simuler un
  // paiement qui ne serait jamais réellement traité.
  return (
    <ModalBase onClose={onClose} wide>
      <div className="bg-[#242421] px-6 py-5 rounded-t-[2rem] flex items-center gap-4">
        {artisan ? (
          <>
            <div className="w-12 h-12 rounded-2xl bg-[#e9eae5] overflow-hidden shrink-0">
              <img src={artisan.img} alt={artisan.name} className="w-full h-full object-cover object-top" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold truncate">{artisan.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <Star className="w-3 h-3 fill-[#e2e221] text-[#e2e221]" />
                <span className="text-xs text-white/60">{artisan.rating} · {artisan.price} FCFA/h</span>
              </div>
            </div>
          </>
        ) : <span className="font-display font-black text-xl text-white flex-1">Réserver</span>}
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10">
          <X className="w-4 h-4 text-white" />
        </button>
      </div>
      <UnavailableView
        title="Réservation & paiement en ligne bientôt disponibles"
        message="Le paiement en ligne n'est pas encore activé sur la plateforme. Publiez une demande pour être mis en relation avec des artisans, le paiement se fera directement avec eux en attendant."
        onClose={onClose}
      />
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 8 — LEAVE REVIEW
// ═══════════════════════════════════════════════════════════════════════════════

export function LeaveReviewModal({ onClose, artisan, missionId }: { onClose: () => void; artisan?: Artisan; openModal: OpenModal; missionId?: string }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const LABELS = ["", "Décevant", "Passable", "Correct", "Très bien", "Excellent !"];

  // POST /missions/{id}/avis exige une mission réellement terminée. Sans
  // identifiant de mission on ne peut pas publier un vrai avis : on masque
  // proprement plutôt que de simuler une publication qui n'existerait pas.
  if (!missionId) {
    return (
      <ModalBase onClose={onClose}>
        {artisan ? <ArtisanBanner artisan={artisan} onClose={onClose} /> : <ModalHeader title="Laisser un avis" onClose={onClose} />}
        <div className="px-6 pb-6">
          <UnavailableView
            title="Avis disponible après la mission"
            message="Vous pouvez laisser un avis une fois qu'une mission avec cet artisan est terminée, directement depuis le détail de la mission."
            onClose={onClose}
          />
        </div>
      </ModalBase>
    );
  }

  const submit = async () => {
    const e: Record<string, string> = {};
    if (!rating) e.rating = "Veuillez attribuer une note";
    if (!comment || comment.length < 10) e.comment = "Commentaire trop court (min 10 caractères)";
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      await missionsApi.postAvis(missionId, { note: rating, commentaire: comment });
      setSuccess(true);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de la publication de l'avis");
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <ModalBase onClose={onClose}>
      <SuccessView title="Avis publié !" message="Merci pour votre retour ! Votre avis aide les autres clients à faire le bon choix et est visible sur le profil de l'artisan." onClose={onClose} />
    </ModalBase>
  );

  return (
    <ModalBase onClose={onClose}>
      {artisan ? <ArtisanBanner artisan={artisan} onClose={onClose} /> : <ModalHeader title="Laisser un avis" onClose={onClose} />}
      <div className="px-6 py-5 space-y-5">
        <div className="text-center">
          <p className="text-sm font-semibold text-[#242421] mb-4">Comment évaluez-vous cette prestation ?</p>
          <StarInput value={rating} onChange={(n) => { setRating(n); setErrors({ ...errors, rating: "" }); }} />
          {rating > 0 && <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-sm font-bold text-[#386f21] mt-3">{LABELS[rating]}</motion.p>}
          <FieldError msg={errors.rating} />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5a57]">Votre commentaire</label>
          <textarea value={comment} onChange={(e) => { setComment(e.target.value); setErrors({ ...errors, comment: "" }); }} rows={4}
            placeholder="Décrivez votre expérience : ponctualité, qualité du travail, rapport qualité-prix..."
            className={`${errors.comment ? inputError : inputNormal} resize-none`} />
          <div className="flex justify-between">
            <FieldError msg={errors.comment} />
            <p className="text-xs text-[#5a5a57] ml-auto">{comment.length} car.</p>
          </div>
        </div>

        <div onClick={() => setPhoto(!photo)}
          className={`border-2 border-dashed rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all ${photo ? "border-[#b6f022] bg-[#b6f022]/5" : "border-[#242421]/12 hover:border-[#b6f022]/40"}`}>
          {photo ? <CheckCircle className="w-5 h-5 text-[#386f21] shrink-0" /> : <Camera className="w-5 h-5 text-[#5a5a57] shrink-0" />}
          <span className="text-sm text-[#5a5a57]">{photo ? <span className="text-[#386f21] font-semibold">Photo ajoutée</span> : "Ajouter une photo (facultatif)"}</span>
        </div>

        <PrimaryBtn onClick={submit} loading={loading}>Publier l{"'"}avis</PrimaryBtn>
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 9 — SUPPORT
// ═══════════════════════════════════════════════════════════════════════════════

export function SupportModal({ onClose }: { onClose: () => void; openModal: OpenModal }) {
  const store = useContext(AppContext);
  const [f, setF] = useState({
    type: "",
    subject: "",
    message: "",
    nom: store?.currentUser ? `${store.currentUser.prenom} ${store.currentUser.nom}` : "",
    email: store?.currentUser?.email || "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const TYPES = [
    { id: "client", label: "Problème client", Icon: Users },
    { id: "artisan", label: "Compte artisan", Icon: Award },
    { id: "payment", label: "Paiement", Icon: CreditCard },
    { id: "compte", label: "Mon compte", Icon: Shield },
    { id: "autre", label: "Autre", Icon: HelpCircle },
  ];

  const submit = async () => {
    const e: Record<string, string> = {};
    if (!f.type) e.type = "Choisissez un type";
    if (!f.subject) e.subject = "Requis";
    if (!f.message || f.message.length < 20) e.message = "Message trop court (min 20 caractères)";
    if (!f.nom) e.nom = "Requis";
    if (!f.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Email invalide";
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      const label = TYPES.find((t) => t.id === f.type)?.label || f.type;
      await contactApi.send({ nom: f.nom, email: f.email, sujet: `[${label}] ${f.subject}`, message: f.message });
      setSuccess(true);
    } catch (err: unknown) {
      toast.error(err instanceof ApiError ? err.message : "Impossible d'envoyer votre message pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <ModalBase onClose={onClose}>
      <SuccessView title="Message reçu !" message="Notre équipe support a bien reçu votre message et vous répondra sous 24h via le contact que vous avez fourni." onClose={onClose} cta="Fermer" />
    </ModalBase>
  );

  return (
    <ModalBase onClose={onClose}>
      <ModalHeader title="Support & Aide" subtitle="Comment pouvons-nous vous aider ?" onClose={onClose} />
      <div className="px-6 pb-6 space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5a57] mb-2">Type de demande</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {TYPES.map(({ id, label, Icon }) => (
              <button key={id} onClick={() => { setF({ ...f, type: id }); setErrors({ ...errors, type: "" }); }}
                className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 transition-all text-xs font-semibold ${f.type === id ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#242421]/10 text-[#5a5a57] hover:border-[#b6f022]/30"}`}>
                <Icon className="w-4 h-4" /><span className="text-center leading-tight">{label}</span>
              </button>
            ))}
          </div>
          <FieldError msg={errors.type} />
        </div>
        <FormInput label="Sujet" placeholder="Résumez votre problème..." value={f.subject} onChange={(e) => { setF({ ...f, subject: e.target.value }); setErrors({ ...errors, subject: "" }); }} error={errors.subject} />
        <FormTextarea label="Message" rows={4} placeholder="Décrivez votre problème en détail..." value={f.message} onChange={(e) => { setF({ ...f, message: e.target.value }); setErrors({ ...errors, message: "" }); }} error={errors.message} />
        <FormInput label="Nom" placeholder="Votre nom complet" value={f.nom} onChange={(e) => { setF({ ...f, nom: e.target.value }); setErrors({ ...errors, nom: "" }); }} error={errors.nom} />
        <FormInput label="Email" placeholder="votre@email.com" value={f.email} onChange={(e) => { setF({ ...f, email: e.target.value }); setErrors({ ...errors, email: "" }); }} error={errors.email} />
        <PrimaryBtn onClick={submit} loading={loading}>Envoyer au support</PrimaryBtn>
        <div className="flex flex-wrap justify-center gap-5 pt-2">
          <a href="tel:+22900000000" className="flex items-center gap-1.5 text-xs text-[#5a5a57] hover:text-[#386f21] transition-colors">
            <Phone className="w-3.5 h-3.5" /> +229 00 00 00 00
          </a>
          <a href="mailto:support@beninartisan.bj" className="flex items-center gap-1.5 text-xs text-[#5a5a57] hover:text-[#386f21] transition-colors">
            <Mail className="w-3.5 h-3.5" /> support@beninartisan.bj
          </a>
        </div>
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 10 — MOT DE PASSE OUBLIÉ
// ═══════════════════════════════════════════════════════════════════════════════

export function ForgotPasswordModal({ onClose, openModal }: { onClose: () => void; openModal: OpenModal }) {
  type Step = "email" | "reset" | "done";
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetTimer, setResetTimer] = useState(0);

  useEffect(() => {
    if (step !== "reset") return;
    setResetTimer(60);
    const t = setInterval(() => setResetTimer((n) => { if (n <= 1) { clearInterval(t); return 0; } return n - 1; }), 1000);
    return () => clearInterval(t);
  }, [step]);

  const sendCode = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErrors({ email: "Adresse e-mail invalide" }); return; }
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setStep("reset");
    } catch (err: unknown) {
      setErrors({ email: err instanceof Error ? err.message : "Email introuvable" });
    } finally { setLoading(false); }
  };

  const resetPw = async () => {
    const e: Record<string, string> = {};
    if (!code || code.length < 4) e.code = "Code invalide";
    if (!newPw || newPw.length < 6) e.newPw = "Minimum 6 caractères";
    if (newPw !== confirmPw) e.confirmPw = "Les mots de passe ne correspondent pas";
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      // Champ réel exigé par le backend : `code` (6 chiffres), pas `token`
      await authApi.resetPassword({ email, code, password: newPw, password_confirmation: confirmPw });
      setStep("done");
    } catch (err: unknown) {
      setErrors({ code: err instanceof Error ? err.message : "Code incorrect ou expiré" });
    } finally { setLoading(false); }
  };

  const resendCode = async () => {
    try {
      await authApi.forgotPassword(email);
      toast.success("Nouveau code envoyé !");
      setResetTimer(60);
    } catch { toast.error("Impossible de renvoyer le code"); }
  };

  if (step === "done") return (
    <ModalBase onClose={onClose}>
      <SuccessView
        title="Mot de passe réinitialisé"
        message="Votre mot de passe a été modifié avec succès. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe."
        onClose={() => { onClose(); openModal("login"); }}
        cta="Se connecter"
      />
    </ModalBase>
  );

  if (step === "reset") return (
    <ModalBase onClose={onClose}>
      <ModalHeader title="Nouveau mot de passe" subtitle={`Code envoyé à ${email}`} onClose={onClose}
        onBack={() => { setStep("email"); setErrors({}); }} showBack />
      <div className="px-6 pb-6 space-y-4">
        <div className="bg-[#b6f022]/10 border border-[#b6f022]/25 rounded-xl p-4 text-xs text-[#5a5a57] leading-relaxed">
          Entrez le code reçu par email et choisissez un nouveau mot de passe.
        </div>
        <FormInput label="Code de vérification" type="text" inputMode="numeric" maxLength={8}
          placeholder="000000" value={code}
          onChange={(e) => { setCode(e.target.value); setErrors((p) => ({ ...p, code: "" })); }}
          error={errors.code} />
        <FormInput label="Nouveau mot de passe" type="password" placeholder="Minimum 6 caractères"
          value={newPw} onChange={(e) => { setNewPw(e.target.value); setErrors((p) => ({ ...p, newPw: "" })); }}
          error={errors.newPw} />
        <FormInput label="Confirmer le mot de passe" type="password" placeholder="••••••••"
          value={confirmPw} onChange={(e) => { setConfirmPw(e.target.value); setErrors((p) => ({ ...p, confirmPw: "" })); }}
          error={errors.confirmPw} />
        <PrimaryBtn onClick={resetPw} loading={loading}>
          <Check className="w-4 h-4" /> Enregistrer le nouveau mot de passe
        </PrimaryBtn>
        <div className="flex items-center justify-center gap-3 text-xs text-[#5a5a57]">
          {resetTimer > 0
            ? <span>Renvoyer dans <span className="font-bold text-[#386f21]">{resetTimer}s</span></span>
            : <button onClick={resendCode} className="text-[#386f21] font-semibold hover:text-[#6db916] transition-colors">Renvoyer le code</button>}
        </div>
      </div>
    </ModalBase>
  );

  return (
    <ModalBase onClose={onClose}>
      <ModalHeader title="Mot de passe oublié" subtitle="Saisissez votre email pour recevoir un code" onClose={onClose} onBack={() => openModal("login")} showBack />
      <div className="px-6 pb-6 space-y-4">
        <div className="bg-[#e9eae5] rounded-2xl p-4 flex gap-3">
          <Info className="w-4 h-4 text-[#386f21] shrink-0 mt-0.5" />
          <p className="text-xs text-[#5a5a57] leading-relaxed">Saisissez l{"'"}adresse e-mail de votre compte BeninArtisan. Vous recevrez un code de réinitialisation.</p>
        </div>
        <FormInput
          label="Adresse e-mail"
          type="email"
          placeholder="votre@email.com"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setErrors({}); }}
          error={errors.email}
        />
        <PrimaryBtn onClick={sendCode} loading={loading}>
          <Send className="w-4 h-4" /> Recevoir le code
        </PrimaryBtn>
        <button onClick={() => openModal("login")} className="w-full text-center text-sm text-[#5a5a57] hover:text-[#386f21] font-medium transition-colors py-1">
          Retour à la connexion
        </button>
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 11 — DEMANDE PARTENARIAT SOCIÉTÉ
// ═══════════════════════════════════════════════════════════════════════════════

export function PartnershipModal({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ company: "", sector: "", contact: "", email: "", phone: "", message: "", employees: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const SECTORS = ["Hôtellerie & Restauration", "Immobilier & Construction", "Entreprise & Bureau", "Santé & Clinique", "Commerce & Retail", "ONG & Institution", "Autre"];
  const SIZES = ["1 – 10", "11 – 50", "51 – 200", "200+"];

  const submit = async () => {
    const e: Record<string, string> = {};
    if (!f.company) e.company = "Requis";
    if (!f.sector) e.sector = "Choisissez un secteur";
    if (!f.contact) e.contact = "Requis";
    if (!f.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "E-mail invalide";
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      const parts = [
        `Société : ${f.company}`,
        `Secteur : ${f.sector}`,
        f.employees ? `Taille : ${f.employees} employés` : null,
        f.phone ? `Téléphone : ${f.phone}` : null,
        f.message ? `Besoins : ${f.message}` : null,
      ].filter(Boolean);
      await contactApi.send({
        nom: f.contact,
        email: f.email,
        sujet: `[Partenariat] ${f.company}`,
        message: parts.join("\n"),
      });
      setSuccess(true);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erreur lors de l'envoi de la demande");
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <ModalBase onClose={onClose} wide>
      <SuccessView
        title="Demande reçue"
        message="Notre équipe partenariat examinera votre dossier et vous contactera sous 48h ouvrées pour discuter des modalités de collaboration."
        onClose={onClose}
        cta="Fermer"
      />
    </ModalBase>
  );

  return (
    <ModalBase onClose={onClose} wide>
      <ModalHeader title="Demande de partenariat" subtitle="Collaborez avec BeninArtisan pour vos besoins professionnels" onClose={onClose} />
      <div className="px-6 pb-6 space-y-4">
        <div className="bg-[#b6f022]/10 border border-[#b6f022]/25 rounded-2xl p-4">
          <p className="text-xs font-bold text-[#386f21] mb-2">Avantages partenaires</p>
          <div className="grid grid-cols-2 gap-2">
            {["Tarifs préférentiels négociés", "Gestionnaire de compte dédié", "Facturation mensuelle centralisée", "Artisans prioritaires 24/7"].map((item) => (
              <div key={item} className="flex items-center gap-2 text-xs text-[#242421]">
                <CheckCircle className="w-3.5 h-3.5 text-[#6db916] shrink-0" />{item}
              </div>
            ))}
          </div>
        </div>

        <FormInput label="Nom de la société" placeholder="BeninCorp SARL, Groupe Atlas..." value={f.company} onChange={(e) => { setF({ ...f, company: e.target.value }); setErrors({ ...errors, company: "" }); }} error={errors.company} />

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5a57] mb-2">Secteur d{"'"}activité</p>
          <div className="flex flex-wrap gap-2">
            {SECTORS.map((s) => (
              <button key={s} onClick={() => { setF({ ...f, sector: s }); setErrors({ ...errors, sector: "" }); }}
                className={`py-1.5 px-3 rounded-xl text-xs font-semibold border-2 transition-all ${f.sector === s ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#242421]/8 text-[#5a5a57] hover:border-[#b6f022]/40"}`}>
                {s}
              </button>
            ))}
          </div>
          {errors.sector && <p className="text-xs text-red-500 mt-1">{errors.sector}</p>}
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5a57] mb-2">Taille de l{"'"}entreprise (employés)</p>
          <div className="grid grid-cols-4 gap-2">
            {SIZES.map((s) => (
              <button key={s} onClick={() => setF({ ...f, employees: s })}
                className={`py-2 rounded-xl text-xs font-semibold border-2 transition-all ${f.employees === s ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#242421]/8 text-[#5a5a57] hover:border-[#b6f022]/40"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormInput label="Nom du responsable" placeholder="Prénom Nom" value={f.contact} onChange={(e) => { setF({ ...f, contact: e.target.value }); setErrors({ ...errors, contact: "" }); }} error={errors.contact} />
          <FormInput label="E-mail professionnel" type="email" placeholder="contact@société.bj" value={f.email} onChange={(e) => { setF({ ...f, email: e.target.value }); setErrors({ ...errors, email: "" }); }} error={errors.email} />
        </div>

        <FormInput label="Téléphone (facultatif)" type="tel" placeholder="+229 00 00 00 00" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        <FormTextarea label="Besoins & contexte (facultatif)" rows={3} placeholder="Décrivez vos besoins en services d'artisanat, votre volume estimé, toute contrainte particulière..." value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />

        <PrimaryBtn onClick={submit} loading={loading}>
          <Send className="w-4 h-4" /> Envoyer la demande
        </PrimaryBtn>
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL 12 — PAIEMENT ABONNEMENT PREMIUM
// ═══════════════════════════════════════════════════════════════════════════════

export function PremiumPaymentModal({ onClose }: { onClose: () => void }) {
  const FEATURES = [
    { Icon: Star, text: "Profil mis en avant dans les recherches" },
    { Icon: Bell, text: "Notifications prioritaires pour les nouvelles missions" },
    { Icon: BarChart2, text: "Tableau de bord analytique complet" },
    { Icon: BadgeCheck, text: "Badge Premium vérifié sur votre profil" },
    { Icon: Headphones, text: "Support prioritaire 7j/7" },
    { Icon: Shield, text: "Garantie de paiement renforcée" },
  ];

  const [offre, setOffre] = useState<"mensuel" | "annuel">("mensuel");
  const [methode, setMethode] = useState<"mtn" | "moov" | "carte">("mtn");
  const [loading, setLoading] = useState(false);

  // POST /abonnements — initie un paiement FedaPay et renvoie un checkout_url
  // à ouvrir pour finaliser le paiement ; l'abonnement s'active à la confirmation.
  const subscribe = async () => {
    setLoading(true);
    try {
      const res = await abonnementsApi.souscrire(offre, methode);
      if (res.paiement?.checkout_url) {
        toast.success("Redirection vers le paiement...");
        window.open(res.paiement.checkout_url, "_blank");
      } else {
        toast.success("Abonnement souscrit !");
      }
      onClose();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Impossible de souscrire à l'offre Premium");
    } finally { setLoading(false); }
  };

  return (
    <ModalBase onClose={onClose} wide>
      <ModalHeader title="Passer à Premium" subtitle="Développez votre activité avec BeninArtisan Premium" onClose={onClose} />
      <div className="px-6 pb-6 space-y-5">
        <div className="bg-[#f8f9f4] rounded-2xl p-4 space-y-2.5 border border-[#e9eae5]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5a57] mb-3">Ce que propose Premium</p>
          {FEATURES.map(({ Icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-xs text-[#242421]">
              <Icon className="w-3.5 h-3.5 text-[#6db916] shrink-0" />{text}
            </div>
          ))}
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5a57] mb-2">Formule</p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setOffre("mensuel")} className={`p-3 rounded-xl border-2 text-left transition-all ${offre === "mensuel" ? "border-[#b6f022] bg-[#b6f022]/10" : "border-[#e9eae5]"}`}>
              <p className="font-bold text-sm text-[#242421]">Mensuel</p>
              <p className="text-xs text-[#5a5a57]">4 990 F/mois</p>
            </button>
            <button onClick={() => setOffre("annuel")} className={`p-3 rounded-xl border-2 text-left transition-all relative ${offre === "annuel" ? "border-[#b6f022] bg-[#b6f022]/10" : "border-[#e9eae5]"}`}>
              <span className="absolute -top-2 right-2 bg-[#6db916] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">-25%</span>
              <p className="font-bold text-sm text-[#242421]">Annuel</p>
              <p className="text-xs text-[#5a5a57]">44 900 F/an</p>
            </button>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5a57] mb-2">Moyen de paiement</p>
          <div className="grid grid-cols-3 gap-2">
            {([["mtn", "MTN MoMo"], ["moov", "Moov Money"], ["carte", "Carte"]] as const).map(([val, label]) => (
              <button key={val} onClick={() => setMethode(val)} className={`p-2.5 rounded-xl border-2 text-xs font-semibold transition-all ${methode === val ? "border-[#b6f022] bg-[#b6f022]/10 text-[#242421]" : "border-[#e9eae5] text-[#5a5a57]"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <button onClick={subscribe} disabled={loading}
          className="w-full bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421] font-black py-3.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Star className="w-4 h-4" />} Souscrire — {offre === "mensuel" ? "4 990 F/mois" : "44 900 F/an"}
        </button>
      </div>
    </ModalBase>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODAL RENDERER
// ═══════════════════════════════════════════════════════════════════════════════

export function ModalRenderer({ modal, onClose, openModal }: {
  modal: { type: ModalType; data?: { artisan?: Artisan; onNavigate?: (page: Page) => void; missionId?: string; prefillCategoryId?: string; prefillPrestationIds?: string[] } };
  onClose: () => void;
  openModal: OpenModal;
}) {
  const a = modal.data?.artisan;
  const nav = modal.data?.onNavigate;
  const missionId = modal.data?.missionId;
  switch (modal.type) {
    case "login": return <LoginModal onClose={onClose} openModal={openModal} onNavigate={nav} />;
    case "register-client": return <RegisterClientModal onClose={onClose} openModal={openModal} />;
    case "register-artisan": return <RegisterArtisanModal onClose={onClose} openModal={openModal} />;
    case "post-request": return <PostRequestModal onClose={onClose} openModal={openModal} prefillCategoryId={modal.data?.prefillCategoryId} prefillPrestationIds={modal.data?.prefillPrestationIds} />;
    case "contact-artisan": return <ContactArtisanModal onClose={onClose} artisan={a} openModal={openModal} />;
    case "request-quote": return <RequestQuoteModal onClose={onClose} artisan={a} openModal={openModal} />;
    case "booking": return <BookingModal onClose={onClose} artisan={a} openModal={openModal} />;
    case "leave-review": return <LeaveReviewModal onClose={onClose} artisan={a} openModal={openModal} missionId={missionId} />;
    case "support": return <SupportModal onClose={onClose} openModal={openModal} />;
    case "forgot-password": return <ForgotPasswordModal onClose={onClose} openModal={openModal} />;
    case "partnership": return <PartnershipModal onClose={onClose} />;
    case "premium-payment": return <PremiumPaymentModal onClose={onClose} />;
    default: return null;
  }
}
