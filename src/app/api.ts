// ─── Bénin Artisan — Client API ────────────────────────────────────────────────
// Réécrit pour correspondre exactement aux routes et aux payloads du backend
// Laravel déployé sur https://benin-artisan.monkoin.com/api/v1.
//
// Conventions:
// - Tous les champs UUID backend gardent leur nom réel (id_xxx) pour éviter toute
//   ambiguïté ; quelques alias `id` en lecture seule sont ajoutés pour la
//   compatibilité avec le code existant du frontend.
// - Les fonctionnalités qui n'ont AUCUNE route backend correspondante renvoient
//   une promesse rejetée via `unsupported()` avec un message clair, plutôt que
//   d'appeler une URL qui retournera un 404. Le code appelant est responsable
//   de masquer l'UI correspondante (voir composants *Space.tsx).

// En dev (npm run dev), on passe par le proxy configuré dans vite.config.ts
// ("/api" -> https://benin-artisan.monkoin.com) : les requêtes restent sur la
// même origine que le front (http://localhost:5173/api/v1/...), donc aucun
// blocage CORS possible côté navigateur. En build de production, on appelle
// directement le vrai domaine du backend.
export const BASE = import.meta.env.DEV ? "/api/v1" : "https://benin-artisan.monkoin.com/api/v1";

// ─── Types communs ──────────────────────────────────────────────────────────────

export type UserType = "client" | "artisan" | "societe_partenaire" | "administrateur";

export interface AuthUser {
  id_utilisateur: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string | null;
  type_utilisateur: UserType;
  statut: "actif" | "suspendu" | "supprime";
  email_verified_at: string | null;
  photo: string | null;
  date_creation: string;
  // Chargés uniquement par GET /auth/me (relation selon le rôle)
  client?: { id_utilisateur: string; type_client?: string; id_abonnement?: string | null } | null;
  artisan?: { id_utilisateur: string; statut_verification?: string; note_moyenne?: string | number | null } | null;
  societePartenaire?: { id_utilisateur: string } | null;
  administrateur?: { id_utilisateur: string; role_back_office?: string } | null;
}

export interface AuthResponse {
  message: string;
  data: { token: string; token_type: string; user: AuthUser };
}

// ─── Catalogue ────────────────────────────────────────────────────────────────

export interface Category {
  id_categorie: string;
  nom: string;
  description: string | null;
  icone: string | null;
  illustration: string | null;
  delai_moyen_intervention: string | null;
  // GET /categories renvoie chaque prestation directement imbriquée dans sa
  // catégorie (pas de fetch séparé nécessaire pour les lister par catégorie).
  prestations?: Prestation[];
}

export type TypeTarification = "unitaire" | "surface" | "distance" | "sur_devis";
export type Parcours = "A_standard" | "B_grands_travaux";

export interface RegleTarification {
  id_regle: string;
  id_prestation: string;
  cout_main_oeuvre: number | string | null;
  cout_deplacement: number | string | null;
  cout_fourniture: number | string | null;
  majoration_urgence_pct: number | string | null;
}

export interface Prestation {
  id_prestation: string;
  id_categorie: string;
  nom: string;
  description: string | null;
  type_tarification: TypeTarification;
  unite_mesure: string | null;
  parcours: Parcours | null;
  categorie?: { id_categorie: string; nom: string; description?: string | null; icone?: string | null } | null;
  regles_tarification?: RegleTarification[];
}

export interface PrixEstimation {
  estimations: {
    main_oeuvre: number;
    deplacement: number;
    fourniture: number;
    sous_total: number;
  };
  majoration_urgence: number;
  total: number;
  details: {
    prestation: string;
    unite_mesure: string | null;
    surface: number | null;
    urgence: boolean;
    taux_majoration: string;
  };
}

// ─── Artisans ─────────────────────────────────────────────────────────────────

// Forme "liste" — GET /artisans (ArtisanListResource)
export interface PublicArtisan {
  id: string;
  nom: string | null;
  prenom: string | null;
  biographie: string | null;
  annees_experience: number | null;
  zone_intervention: string | null;
  note_moyenne: string | number | null;
  nombre_travaux_realises: number | null;
  disponibilite: boolean | null;
  telephone: string | null;
  ville: string | null;
  categories?: { id: string; nom: string }[];
}

// Forme "détail" — GET /artisans/{id} (ArtisanPublicResource)
export interface ArtisanCertification {
  id: string;
  intitule: string;
  organisme: string | null;
  justificatif_url: string | null;
  date_obtention: string | null;
}

export interface ArtisanRealisation {
  id: string;
  titre: string | null;
  description: string | null;
  photos: string[];
  date_realisation: string | null;
}

export interface ArtisanBadge {
  id: string;
  libelle: string;
  icone: string | null;
  date_attribution: string | null;
}

export interface PublicArtisanProfil {
  id: string;
  nom: string | null;
  prenom: string | null;
  biographie: string | null;
  annees_experience: number | null;
  zone_intervention: string | null;
  note_moyenne: string | number | null;
  nombre_travaux_realises: number | null;
  disponibilite: boolean | null;
  statut_verification: string | null;
  telephone: string | null;
  photo: string | null;
  ville: string | null;
  adresse: string | null;
  certifications: ArtisanCertification[];
  realisations: ArtisanRealisation[];
  badges: ArtisanBadge[];
  categories: { id: string; nom: string; description?: string | null }[];
}

// Alias conservés pour compatibilité avec le code existant du frontend
export type CatalogueItem = ArtisanRealisation;
export type Certification = ArtisanCertification;
export type ProfilRealisation = ArtisanRealisation;
export type ProfilBadge = ArtisanBadge;
export type ProfilCertification = ArtisanCertification;

export interface PublicReview {
  id_avis: string;
  note: number;
  commentaire: string | null;
  date_avis: string | null;
  created_at: string;
  client?: { nom: string | null; prenom: string | null } | null;
  // Champs confirmés Swagger : "reponse_artisan" (pas "reponse") + "date_reponse".
  reponse_artisan?: string | null;
  date_reponse?: string | null;
}

// ─── Blog ─────────────────────────────────────────────────────────────────────

export interface BlogPost {
  id: string; // = id_article
  titre: string;
  slug: string;
  contenu: string | null; // null si non publié et lecteur non-admin
  extrait: string | null;
  tags: string[] | null;
  image_couverture: string | null;
  statut: "brouillon" | "publie" | "archive";
  published_at: string | null;
  created_at: string;
  auteur?: { nom: string | null; prenom: string | null } | null;
}

// ─── Demandes / Devis / Missions (ServiceRequest) ─────────────────────────────

export type StatutDemande =
  | "brouillon" | "en_attente_validation" | "validee" | "liste_proposee"
  | "artisan_selectionne" | "en_cours" | "terminee" | "annulee";

export interface Demande {
  id_demande: string;
  id_client: string;
  id_categorie: string | null;
  id_prestation: string | null;
  quantite: number | null;
  origine: string | null;
  parcours: Parcours;
  type_intervention: "urgente" | "planifiee" | null;
  date_souhaitee: string | null;
  description: string | null;
  photos: string[] | null;
  videos: string[] | null;
  plans: string[] | null;
  localisation: string | null;
  dimensions: { longueur?: number; largeur?: number; surface?: number } | null;
  surface_calculee: number | null;
  budget_estimatif: number | null;
  prix_estime: number | null;
  prix_final: number | null;
  mode_attribution: "standard" | "direct_premium" | null;
  statut: StatutDemande;
  created_at: string;
  updated_at: string;
  client?: { id: string; nom: string | null; prenom: string | null; email?: string; telephone?: string } | null;
  categorie?: { id_categorie: string; nom: string } | null;
  prestation?: { id_prestation: string; nom: string } | null;
}

export interface Proposition {
  id_proposition: string;
  id_demande: string;
  id_artisan: string;
  date_proposition: string;
  statut: "proposee" | "selectionnee" | "non_retenue";
  created_at: string;
  artisan?: {
    id: string; nom: string | null; prenom: string | null;
    biographie: string | null; note_moyenne: string | number | null; zone_intervention: string | null;
  };
}

export interface DevisLigne {
  id_ligne?: string;
  designation: string;
  quantite: number;
  prix_unitaire: number;
  montant_ligne?: number;
}

export interface DevisItem {
  id_devis: string;
  id_demande: string;
  id_artisan: string;
  montant_main_oeuvre: number;
  montant_total: number;
  delai_propose: string | null;
  description: string | null;
  date_envoi: string;
  statut: "en_attente" | "accepte" | "refuse";
  created_at: string;
  lignes?: DevisLigne[];
  artisan?: { id: string; nom: string | null; prenom: string | null; biographie: string | null; note_moyenne: string | number | null };
}

export type StatutMission = "en_cours" | "en_attente_reception" | "terminee" | "litige";

export interface Mission {
  id_mission: string;
  id_demande: string;
  id_client: string;
  id_artisan: string;
  id_devis: string | null;
  date_debut: string | null;
  date_fin: string | null;
  garantie: string | null;
  montant_final: number | null;
  statut: StatutMission;
  created_at: string;
  updated_at: string;
  demande?: { id_demande: string; description: string | null; statut: string; parcours: Parcours } | null;
  artisan?: { id: string; nom: string | null; prenom: string | null } | null;
  client?: { id: string; nom: string | null; prenom: string | null } | null;
}

// ─── Messagerie / Notifications ───────────────────────────────────────────────

export interface ConversationMessage {
  id_message: string;
  id_conversation: string;
  id_expediteur: string;
  contenu: string;
  type: string;
  lu: boolean;
  lu_at: string | null;
  created_at: string;
  expediteur?: { id: string; nom: string; prenom: string } | null;
}

export interface ConversationSummary {
  id_conversation: string;
  id_demande: string;
  id_client: string;
  id_artisan: string;
  statut: "ouverte" | "fermee";
  created_at: string;
  client?: { id: string; nom: string | null; prenom: string | null } | null;
  artisan?: { id: string; nom: string | null; prenom: string | null } | null;
  dernier_message?: { contenu: string; created_at: string; lu: boolean } | null;
}

export interface ConversationDetail extends ConversationSummary {
  messages?: ConversationMessage[];
}

export interface Notification {
  id_notification: string;
  type: string;
  canal: string;
  contenu: string;
  lu: boolean;
  lu_at: string | null;
  created_at: string;
}

// ─── Avis ─────────────────────────────────────────────────────────────────────

export interface AdminAvis {
  id_avis: string;
  id_mission: string;
  id_client: string;
  id_artisan: string;
  note: number;
  commentaire: string | null;
  date_avis: string | null;
  statut_moderation: "en_attente" | "publie" | "masque";
  created_at: string;
  client?: { nom: string | null; prenom: string | null } | null;
  artisan?: { id: string; nom: string | null; prenom: string | null } | null;
}

// ─── Support ──────────────────────────────────────────────────────────────────

export interface SupportTicket {
  id_message: string;
  nom: string;
  email: string;
  sujet: string;
  message: string;
  statut: "non_lu" | "lu" | "traite";
  // GET /contact/me — réponse de l'équipe support, si déjà traité.
  reponse?: string | null;
  created_at: string;
}

// ─── Équipements ──────────────────────────────────────────────────────────────

export interface EquipementLigne {
  id_ligne: string;
  designation: string;
  quantite: number;
}

export interface EquipementDevis {
  id_devis_equipement: string;
  id_demande_equipement?: string;
  montant: number;
  statut: "envoye" | "valide" | "rejete";
  date_envoi: string;
  date_validation: string | null;
  created_at?: string;
}

export interface EquipementSuivi {
  id_suivi: string;
  id_demande_equipement: string;
  statut_etape: string;
  date_statut: string;
  commentaire: string | null;
  created_at: string;
}

export interface DemandeEquipement {
  id_demande_equipement: string;
  id_demande: string;
  id_societe_partenaire: string;
  statut: "liste_envoyee" | "devis_recu" | "devis_valide" | "en_livraison" | "livree";
  created_at: string;
  updated_at: string;
  societe?: { id: string; raison_sociale: string } | null;
  lignes?: EquipementLigne[];
  devis?: EquipementDevis[];
}

// ─── Pagination générique (non utilisée par le backend actuel — conservée
// pour compatibilité de type si des endpoints paginés arrivent plus tard) ────

export interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}

// ─── Stockage token & utilisateur ──────────────────────────────────────────────

export const tokenStore = {
  get: () => localStorage.getItem("ba_token"),
  set: (t: string) => localStorage.setItem("ba_token", t),
  clear: () => localStorage.removeItem("ba_token"),
};

export const userStore = {
  get: (): AuthUser | null => {
    try { return JSON.parse(localStorage.getItem("ba_user") || "null"); } catch { return null; }
  },
  set: (u: AuthUser) => localStorage.setItem("ba_user", JSON.stringify(u)),
  clear: () => localStorage.removeItem("ba_user"),
};

// ─── Erreurs ────────────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class NetworkError extends Error {
  constructor() {
    super("Réseau indisponible. Vérifiez votre connexion et réessayez.");
    this.name = "NetworkError";
  }
}

export class TimeoutError extends Error {
  constructor() {
    super("Le serveur met trop de temps à répondre. Réessayez.");
    this.name = "TimeoutError";
  }
}

// Une fonctionnalité pour laquelle il n'existe AUCUNE route backend.
// Le composant appelant doit attraper cette erreur (code === "NOT_IMPLEMENTED")
// et masquer/désactiver la fonctionnalité plutôt que d'afficher une erreur brute.
export class NotImplementedError extends ApiError {
  constructor(feature: string) {
    super(`${feature} — fonctionnalité pas encore disponible côté serveur.`, 501, "NOT_IMPLEMENTED");
    this.name = "NotImplementedError";
  }
}

function unsupported(feature: string): Promise<never> {
  return Promise.reject(new NotImplementedError(feature));
}

// Callback appelé sur expiration de session — branché par l'app pour déclencher le logout
let onSessionExpired: (() => void) | null = null;
export function setSessionExpiredHandler(fn: () => void) {
  onSessionExpired = fn;
}

// ─── Fetch de base ──────────────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const token = tokenStore.get();
  const isFormData = options.body instanceof FormData;
  const { skipAuth, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token && !skipAuth ? { Authorization: `Bearer ${token}` } : {}),
    ...(fetchOptions.headers as Record<string, string> || {}),
  };

  // Sans timeout, une requête qui reste pendante côté serveur (relation lente,
  // connexion qui ne répond pas...) laisse le fetch() du navigateur en attente
  // indéfiniment : l'UI reste bloquée sur son spinner de chargement sans jamais
  // basculer sur un état d'erreur affichable — ce que percevait l'utilisateur
  // comme "ça tourne en rond, rien ne se passe". On borne donc chaque requête à
  // 20s pour garantir qu'elle finit toujours par résoudre ou échouer.
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20_000);

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { ...fetchOptions, headers, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw new TimeoutError();
    throw new NetworkError();
  } finally {
    clearTimeout(timeoutId);
  }

  if (res.status === 204) return undefined as unknown as T;

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401) {
      tokenStore.clear();
      userStore.clear();
      onSessionExpired?.();
      throw new ApiError("Session expirée. Veuillez vous reconnecter.", 401, "UNAUTHORIZED");
    }

    if (res.status === 403) {
      const msg = json?.message || "Accès refusé. Vous n'avez pas les droits nécessaires.";
      throw new ApiError(msg, 403, "FORBIDDEN");
    }

    if (res.status === 422) {
      const fieldErrors: Record<string, string[]> = json?.errors || {};
      const first = Object.values(fieldErrors).flat()[0] || json?.message || "Données invalides.";
      throw new ApiError(first, 422, "VALIDATION_ERROR", fieldErrors);
    }

    if (res.status === 429) {
      throw new ApiError("Trop de tentatives. Réessayez dans quelques instants.", 429, "RATE_LIMIT");
    }

    if (res.status >= 500) {
      throw new ApiError("Erreur serveur. Notre équipe a été notifiée.", res.status, "SERVER_ERROR");
    }

    const msg =
      json?.message ||
      (json?.errors ? Object.values(json.errors as Record<string, string[]>).flat().join(" ") : null) ||
      `Erreur ${res.status}`;
    throw new ApiError(msg, res.status);
  }

  return json as T;
}

// ─── Cache mémoire (GET) ──────────────────────────────────────────────────────
// Le catalogue (catégories/prestations) est quasi-statique mais interrogé
// séparément par plusieurs pages/sections (Header, HomePage, ServicesPage,
// ArtisansPage...) à chaque montage : sans cache, chaque navigation redéclenche
// un aller-retour réseau complet vers le backend distant, ce qui se traduit par
// des chargements perçus comme lents. On sert depuis le cache pendant `ttlMs`,
// et les appels concurrents pour la même clé partagent une seule requête réseau
// au lieu d'en déclencher une par composant.
const getCache = new Map<string, { data: unknown; expiry: number }>();
const inFlight = new Map<string, Promise<unknown>>();

function cachedGet<T>(key: string, fetcher: () => Promise<T>, ttlMs = 2 * 60 * 1000): Promise<T> {
  const cached = getCache.get(key);
  if (cached && cached.expiry > Date.now()) return Promise.resolve(cached.data as T);

  const pending = inFlight.get(key);
  if (pending) return pending as Promise<T>;

  const promise = fetcher()
    .then((data) => {
      getCache.set(key, { data, expiry: Date.now() + ttlMs });
      inFlight.delete(key);
      return data;
    })
    .catch((err) => {
      inFlight.delete(key);
      throw err;
    });

  inFlight.set(key, promise);
  return promise;
}

// À appeler après une création/modif/suppression admin pour forcer un
// rafraîchissement des données concernées au prochain fetch (ex: après avoir
// modifié une catégorie, on invalide "categories:" pour que la liste publique
// se remette à jour au lieu de servir une version en cache périmée).
function invalidateCache(prefix: string) {
  for (const k of Array.from(getCache.keys())) if (k.startsWith(prefix)) getCache.delete(k);
}

// ─── Helpers HTTP ───────────────────────────────────────────────────────────────

export const api = {
  get: <T>(path: string, opts?: { skipAuth?: boolean }) => apiFetch<T>(path, opts),
  post: <T>(path: string, body?: unknown, opts?: { skipAuth?: boolean }) =>
    apiFetch<T>(path, { method: "POST", body: body !== undefined ? JSON.stringify(body) : undefined, ...opts }),
  put: <T>(path: string, body?: unknown, opts?: { skipAuth?: boolean }) =>
    apiFetch<T>(path, { method: "PUT", body: body !== undefined ? JSON.stringify(body) : undefined, ...opts }),
  delete: <T>(path: string, opts?: { skipAuth?: boolean }) => apiFetch<T>(path, { method: "DELETE", ...opts }),
  // PHP ne parse le corps multipart/form-data (donc $_FILES) que sur une vraie
  // requête POST — un PUT/DELETE avec FormData arrive vide côté Laravel. On
  // envoie donc un POST réel avec un champ `_method` (method spoofing, standard
  // Laravel) pour que les uploads de fichiers en PUT (ex: photo de profil)
  // soient effectivement reçus par le backend au lieu d'échouer silencieusement.
  upload: <T>(path: string, form: FormData, method: "POST" | "PUT" | "DELETE" = "POST") => {
    if (method !== "POST") form.append("_method", method);
    return apiFetch<T>(path, { method: "POST", body: form });
  },
};

function buildQuery(params?: Record<string, string | number | boolean | undefined>) {
  if (!params) return "";
  const entries = Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][];
  return entries.length ? "?" + new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString() : "";
}

// ─── Auth — /auth/* ─────────────────────────────────────────────────────────────

export const authApi = {
  // POST /auth/register (public, 3/h) → token + user immédiatement
  register: (data: {
    nom: string; prenom: string; email: string;
    password: string; password_confirmation: string;
    telephone?: string | null;
    type_utilisateur: "client" | "artisan" | "societe_partenaire";
  }) => apiFetch<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(data), skipAuth: true }),

  // POST /auth/login (public, 5/min)
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }), skipAuth: true }),

  // POST /auth/logout (Bearer)
  logout: () => apiFetch<{ message: string }>("/auth/logout", { method: "POST" }),

  // POST /auth/refresh (Bearer)
  refresh: () => apiFetch<{ message: string; data: { token: string; token_type: string } }>("/auth/refresh", { method: "POST" }),

  // GET /auth/me (Bearer)
  me: () => apiFetch<{ data: AuthUser }>("/auth/me"),

  // POST /auth/change-password (Bearer) — seul `password` (+confirmation) est requis par le backend
  changePassword: (data: { password: string; password_confirmation: string }) =>
    apiFetch<{ message: string }>("/auth/change-password", { method: "POST", body: JSON.stringify(data) }),

  // POST /auth/forgot-password (public, 3/h)
  forgotPassword: (email: string) =>
    apiFetch<{ message: string }>("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }), skipAuth: true }),

  // POST /auth/reset-password (public, 5/h) — champ `code` (6 chiffres), PAS `token`
  resetPassword: (data: { email: string; code: string; password: string; password_confirmation: string }) =>
    apiFetch<{ message: string }>("/auth/reset-password", { method: "POST", body: JSON.stringify(data), skipAuth: true }),

  // POST /auth/email/send-code (public, 3/h) — { email }, aucune auth requise
  sendEmailCode: (email: string) =>
    apiFetch<{ message: string }>("/auth/email/send-code", { method: "POST", body: JSON.stringify({ email }), skipAuth: true }),

  // POST /auth/email/verify (public, 5/h) — { email, code }
  verifyEmail: (email: string, code: string) =>
    apiFetch<{ message: string }>("/auth/email/verify", { method: "POST", body: JSON.stringify({ email, code }), skipAuth: true }),

  // POST /auth/email/resend (public, 1/60s) — { email }
  resendEmailCode: (email: string) =>
    apiFetch<{ message: string }>("/auth/email/resend", { method: "POST", body: JSON.stringify({ email }), skipAuth: true }),
};

// ─── Utilisateur connecté ───────────────────────────────────────────────────────
// Le backend n'expose pas de liste admin générique des utilisateurs ni de
// changement de rôle. En revanche, le profil (nom/prénom/téléphone/ville),
// la photo et l'email disposent maintenant de routes dédiées sous /users/me.
export const usersApi = {
  me: () => authApi.me(),
  // PUT /users/me — nom, prenom, telephone, ville. L'email n'est JAMAIS
  // modifiable via cette route (passer par requestEmailChange ci-dessous).
  // Confirmé Swagger : multipart/form-data (pas JSON) — d'où l'utilisation de
  // api.upload avec method-spoofing, comme pour uploadAvatar.
  updateMe: (data: Partial<{ nom: string; prenom: string; telephone: string; ville: string }>) => {
    const form = new FormData();
    Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== null) form.append(k, v); });
    return api.upload<{ data: AuthUser }>("/users/me", form, "PUT");
  },
  // PUT /users/me/photo — multipart, valable pour tous les rôles (pas
  // seulement artisan, contrairement à artisansApi.updateProfile).
  uploadAvatar: (file: File) => {
    const form = new FormData();
    form.append("photo", file);
    return api.upload<{ data: AuthUser }>("/users/me/photo", form, "PUT");
  },
  // PUT /users/me/email — { email } : envoie un code à 6 chiffres à la
  // NOUVELLE adresse (preuve de possession) ; le compte est bloqué tant que
  // le changement n'est pas confirmé. Champ "email" confirmé Swagger.
  requestEmailChange: (nouvelEmail: string) =>
    api.put<{ message: string }>("/users/me/email", { email: nouvelEmail }),
  // PUT /users/me/email/confirmer — { email, code } : valide le code à 6
  // chiffres et applique le changement. Swagger confirme que "email" est
  // requis en plus du code (pas seulement le code).
  confirmEmailChange: (email: string, code: string) =>
    api.put<{ message: string }>("/users/me/email/confirmer", { email, code }),
  // Pas de self-delete : la "suppression" (soft delete) est réservée à
  // l'admin via adminApi.updateUserStatus(id, "supprime").
  deleteMe: () => unsupported("La suppression de compte par soi-même (réservé à l'admin)"),
  changePassword: (data: { password: string; password_confirmation: string }) => authApi.changePassword(data),
  list: () => unsupported("La liste des utilisateurs (admin)"),
  getOne: (_id: string) => unsupported("Le détail d'un utilisateur (admin)"),
  changeRole: (_id: string, _role: UserType) => unsupported("Le changement de rôle utilisateur (admin)"),
};

// ─── Admin — permissions ────────────────────────────────────────────────────────

export const adminApi = {
  // GET /admin/permissions/check/{permissionCode}
  checkPermission: (permissionCode: string) =>
    api.get<{ message: string; permission: string }>(`/admin/permissions/check/${permissionCode}`),
  // PUT /admin/users/{user}/statut — { statut: "actif"|"suspendu"|"supprime" }
  // La "suppression" est un soft delete ; aucun utilisateur ne peut se
  // supprimer lui-même (voir usersApi.deleteMe).
  updateUserStatus: (userId: string, statut: "actif" | "suspendu" | "supprime") =>
    api.put<{ data: AuthUser }>(`/admin/users/${userId}/statut`, { statut }),
};

// ─── Catégories ───────────────────────────────────────────────────────────────

export const categoriesApi = {
  // Catalogue quasi-statique, appelé par plusieurs pages en parallèle → mis en
  // cache 2 min pour éviter de refaire l'appel réseau à chaque montage.
  list: (search?: string) =>
    cachedGet(`categories:${search ?? ""}`, () => api.get<{ data: Category[] }>(`/categories${buildQuery({ search })}`)),
  getOne: (id: string) => cachedGet(`category:${id}`, () => api.get<{ data: Category }>(`/categories/${id}`)),
  // Écriture : réservée à l'admin (`catalogue.gerer`), sous /admin/categories
  create: (data: { nom: string; description?: string; icone?: string; illustration?: string; delai_moyen_intervention?: string }) =>
    api.post<{ data: Category }>("/admin/categories", data).then((res) => { invalidateCache("categories:"); invalidateCache("category:"); invalidateCache("prestations:"); return res; }),
  update: (id: string, data: Partial<{ nom: string; description: string; icone: string; illustration: string; delai_moyen_intervention: string }>) =>
    api.put<{ data: Category }>(`/admin/categories/${id}`, data).then((res) => { invalidateCache("categories:"); invalidateCache("category:"); invalidateCache("prestations:"); return res; }),
  delete: (id: string) =>
    api.delete<{ message: string }>(`/admin/categories/${id}`).then((res) => { invalidateCache("categories:"); invalidateCache("category:"); invalidateCache("prestations:"); return res; }),
};

// ─── Artisans ─────────────────────────────────────────────────────────────────

export const artisansApi = {
  // GET /artisans — liste publique (ArtisanListResource), filtrable par catégorie
  list: (params?: { categorie_id?: string; page?: number }) =>
    api.get<{ data: PublicArtisan[] }>(`/artisans${buildQuery(params)}`),

  // GET /artisans/{id}/profil — profil public riche (ArtisanPublicResource) :
  // certifications, réalisations, badges et catégories inclus dans la réponse.
  // Chemin confirmé via Swagger (le simple "/artisans/{id}" n'existe pas).
  getOne: (id: string) => api.get<{ data: PublicArtisanProfil }>(`/artisans/${id}/profil`),
  getProfil: (id: string) => api.get<{ data: PublicArtisanProfil }>(`/artisans/${id}/profil`),

  // Avis publics d'un artisan — GET /artisans/{id}/avis
  getReviews: (id: string) => api.get<{ data: PublicReview[] }>(`/artisans/${id}/avis`),

  // Pas de GET séparé — utiliser les tableaux `certifications`/`realisations`/`categories`
  // déjà présents dans la réponse de getOne()/getProfil().
  getCatalogue: (_id: string) => unsupported("La liste séparée des réalisations (déjà incluse dans le profil)"),
  getCertifications: (_id: string) => unsupported("La liste séparée des certifications (déjà incluse dans le profil)"),
  getProfilCategories: (_id: string) => unsupported("La liste séparée des catégories (déjà incluse dans le profil)"),

  // Pas de /artisans/me — utiliser authApi.me() puis la relation `.artisan`
  me: () => unsupported("GET /artisans/me (utiliser authApi.me())"),

  // GET /artisans/me/missions — tableau de bord artisan : missions en cours /
  // terminées / contestées, filtrable par statut.
  mesMissions: (statut?: StatutMission) =>
    api.get<{ data: Mission[] }>(`/artisans/me/missions${buildQuery({ statut })}`),
  // GET /artisans/me/propositions — demandes proposées à l'artisan (mise en
  // relation directe), filtrable par statut.
  mesPropositions: (statut?: Proposition["statut"]) =>
    api.get<{ data: Proposition[] }>(`/artisans/me/propositions${buildQuery({ statut })}`),
  // GET /artisans/me/solde — somme des paiements de missions réussis, moins
  // la commission plateforme.
  // GET /artisans/me/solde — champs confirmés Swagger : total_brut, total_commission, solde_net, nombre_paiements.
  monSolde: () => api.get<{ data: { total_brut: number; total_commission: number; solde_net: number; nombre_paiements: number } }>("/artisans/me/solde"),

  // PUT /admin/artisans/{artisan}/statut — { statut_verification: "verifie"|"rejete", motif_rejet? }
  // Champ confirmé "motif_rejet" (et non "motif") d'après le schéma Swagger réel.
  updateStatus: (id: string, statut: "verifie" | "rejete", motif?: string) =>
    api.put<{ data: PublicArtisanProfil }>(`/admin/artisans/${id}/statut`, { statut_verification: statut, ...(motif ? { motif_rejet: motif } : {}) }),

  // PUT /artisans/{id}/profil (propriétaire uniquement) — multipart si `photo` fourni
  updateProfile: (id: string, data: {
    biographie?: string;
    ville?: string;
    adresse?: string;
    telephone?: string;
    annees_experience?: number;
    zone_intervention?: string;
    disponibilite?: boolean;
  }) => api.put<{ data: PublicArtisanProfil }>(`/artisans/${id}/profil`, data),
  // Note (Swagger confirmé) : PUT /artisans/{id}/profil n'accepte PAS de photo.
  // Pour changer la photo (tout rôle confondu) : usersApi.uploadAvatar → PUT /users/me/photo.

  // Pas de route pour qu'un artisan crée un "service" indépendant du catalogue
  // global de prestations — le catalogue est géré par l'admin uniquement.
  addService: (_data: { categorie_id: string; titre: string; description?: string; tarif?: number; unite?: string }) =>
    unsupported("L'ajout d'un service personnalisé par l'artisan"),

  // POST /artisans/{id}/profil/certifications — multipart: intitule, organisme, justificatif, date_obtention
  addCertification: (id: string, form: FormData) =>
    api.upload<{ data: ArtisanCertification }>(`/artisans/${id}/profil/certifications`, form),
  // DELETE /artisans/{id}/profil/certifications/{certifId}
  deleteCertification: (id: string, certifId: string) =>
    api.delete<{ message: string }>(`/artisans/${id}/profil/certifications/${certifId}`),

  // POST /artisans/{id}/profil/realisations — multipart: titre, description, photos[], date_realisation
  addRealisation: (id: string, form: FormData) =>
    api.upload<{ data: ArtisanRealisation }>(`/artisans/${id}/profil/realisations`, form),
  // DELETE /artisans/{id}/profil/realisations/{realId}
  deleteRealisation: (id: string, realId: string) =>
    api.delete<{ message: string }>(`/artisans/${id}/profil/realisations/${realId}`),

  // POST/DELETE /artisans/{id}/profil/badges — réservé admin/agent côté backend,
  // mais PAS sous le préfixe /admin/ (chemin confirmé via Swagger).
  addBadge: (id: string, badgeId: string) =>
    api.post<{ message: string }>(`/artisans/${id}/profil/badges`, { id_badge: badgeId }),
  deleteBadge: (id: string, badgeId: string) =>
    api.delete<{ message: string }>(`/artisans/${id}/profil/badges/${badgeId}`),

  // GET/PUT /artisans/{id}/profil/categories — PUT (pas POST) pour assigner,
  // réservé admin côté backend. Chemins confirmés via Swagger.
  updateCategories: (id: string, categorieIds: string[]) =>
    api.put<{ message: string; data: { id: string; nom: string }[] }>(`/artisans/${id}/profil/categories`, { categories: categorieIds }),
  listAdminCategories: (id: string) =>
    api.get<{ data: { id: string; nom: string }[] }>(`/artisans/${id}/profil/categories`),
};

// ─── Admin — Validation des artisans ───────────────────────────────────────────

export const adminArtisansApi = {
  // GET /admin/artisans?statut_verification=en_attente|verifie|rejete
  // Sans ce filtre backend, ces artisans n'étaient visibles nulle part ailleurs.
  list: (statut?: "en_attente" | "verifie" | "rejete") =>
    api.get<{ data: PublicArtisanProfil[] }>(`/admin/artisans${buildQuery({ statut_verification: statut })}`),
  updateStatus: artisansApi.updateStatus,
};

// ─── Prestations (catalogue public) ────────────────────────────────────────────

export const prestationsApi = {
  list: (params?: { categorie?: string; search?: string }) =>
    cachedGet(`prestations:${JSON.stringify(params ?? {})}`, () => api.get<{ data: Prestation[] }>(`/prestations${buildQuery(params)}`)),
  getOne: (id: string) => api.get<{ data: Prestation }>(`/prestations/${id}`),
  getTarification: (id: string) =>
    api.get<{ data: { prestation: string; type_tarification: TypeTarification; regles: RegleTarification[] } }>(`/prestations/${id}/tarification`),
  estimerPrix: (id: string, data: { quantite?: number; surface?: number; longueur?: number; largeur?: number; urgence?: boolean }) =>
    api.post<PrixEstimation>(`/prestations/${id}/estimer-prix`, data),
};

// ─── Admin — Prestations & tarification ────────────────────────────────────────

export const adminPrestationsApi = {
  create: (data: { id_categorie: string; nom: string; description?: string; type_tarification: TypeTarification | "unitaire" | "surface" | "sur_devis"; unite_mesure?: string; parcours: Parcours }) =>
    api.post<{ data: Prestation }>("/admin/prestations", data).then((res) => { invalidateCache("prestations:"); invalidateCache("categories:"); return res; }),
  update: (id: string, data: Partial<{ id_categorie: string; nom: string; description: string; type_tarification: string; unite_mesure: string; parcours: Parcours }>) =>
    api.put<{ data: Prestation }>(`/admin/prestations/${id}`, data).then((res) => { invalidateCache("prestations:"); invalidateCache("categories:"); return res; }),
  updateTarification: (id: string, data: Partial<{ cout_main_oeuvre: number; cout_deplacement: number; cout_fourniture: number; majoration_urgence_pct: number }>) =>
    api.put<{ data: RegleTarification }>(`/admin/prestations/${id}/tarification`, data),
  // Pas de DELETE /admin/prestations/{id} côté backend.
  delete: (_id: string) => unsupported("La suppression d'une prestation"),
};

// Alias conservé — anciennement "servicesApi" (gestion prestations côté admin)
export const servicesApi = {
  list: (params?: { categorie_id?: string }) => prestationsApi.list({ categorie: params?.categorie_id }),
  getOne: (id: string) => prestationsApi.getOne(id),
  update: adminPrestationsApi.update,
  delete: adminPrestationsApi.delete,
};

// ─── Demandes (client) ──────────────────────────────────────────────────────────
// GET /demandes et GET /missions sont réservés aux CLIENTS côté backend (403 pour
// tout autre rôle). Il n'existe à ce jour aucune route permettant à un artisan de
// lister les demandes à pourvoir ou ses missions en cours.

export const demandesApi = {
  // GET /demandes — réservé client
  list: () => api.get<{ data: Demande[] }>("/demandes"),

  // POST /demandes — multipart/form-data, unique pour Parcours A et B
  // Parcours A (A_standard) : id_categorie, id_prestation, quantite?, dimensions?
  // Parcours B (B_grands_travaux) : id_categorie, description, photos[]?, videos[]?, plans[]?, budget_estimatif?, localisation?
  // Communs : parcours, type_intervention, mode_attribution, date_souhaitee?, id_artisan (si mode_attribution=direct_premium)
  create: (form: FormData) => api.upload<{ data: Demande; pricing_breakdown?: unknown }>("/demandes", form),

  getOne: (id: string) => api.get<{ data: Demande }>(`/demandes/${id}`),

  annuler: (id: string) => api.put<{ data: Demande }>(`/demandes/${id}/annuler`, {}),

  // GET /demandes/{id}/artisans — liste des propositions (Parcours A, côté client)
  // GET /demandes/{id}/propositions — propositions d'artisans pour cette demande
  getPropositions: (id: string) => api.get<{ data: Proposition[] }>(`/demandes/${id}/propositions`),

  // PUT /demandes/{id}/propositions/{propositionId}/selectionner
  selectionnerProposition: (id: string, propositionId: string) =>
    api.put<{ data: Proposition }>(`/demandes/${id}/propositions/${propositionId}/selectionner`, {}),

  // POST /demandes/{id}/solliciter — sollicitation directe (client Premium)
  solliciter: (id: string, artisanId: string) =>
    api.post<{ data: Proposition }>(`/demandes/${id}/solliciter`, { id_artisan: artisanId }),

  // GET /demandes/{id}/devis — devis reçus (Parcours B, côté client)
  getDevis: (id: string) => api.get<{ data: DevisItem[] }>(`/demandes/${id}/devis`),

  // POST /demandes/{id}/devis — soumission par l'artisan
  submitDevis: (id: string, data: { montant_main_oeuvre: number; delai_propose?: string; description?: string; lignes?: DevisLigne[] }) =>
    api.post<{ data: DevisItem }>(`/demandes/${id}/devis`, data),

  // PUT /demandes/{id}/devis/{devisId}/repondre — { action: "accepter" | "refuser" }
  repondreDevis: (id: string, devisId: string, action: "accepter" | "refuser") =>
    api.put<{ data: DevisItem }>(`/demandes/${id}/devis/${devisId}/repondre`, { action }),
};

// ─── Missions (client) ──────────────────────────────────────────────────────────

export const missionsApi = {
  // GET /missions — réservé client
  list: () => api.get<{ data: Mission[] }>("/missions"),
  getOne: (id: string) => api.get<{ data: Mission }>(`/missions/${id}`),
  // POST — pas de body requis pour ces trois actions
  terminer: (id: string) => api.post<{ data: Mission }>(`/missions/${id}/terminer`, {}),
  confirmer: (id: string) => api.post<{ data: Mission }>(`/missions/${id}/confirmer`, {}),
  contester: (id: string) => api.post<{ data: Mission }>(`/missions/${id}/contester`, {}),
  // POST /missions/{id}/avis — { note (1-5), commentaire? }
  postAvis: (missionId: string, data: { note: number; commentaire?: string }) =>
    api.post<{ data: AdminAvis }>(`/missions/${missionId}/avis`, data),
};

// ─── Admin — Demandes ───────────────────────────────────────────────────────────

export const adminDemandesApi = {
  list: () => api.get<{ data: Demande[] }>("/admin/demandes"),
  updateStatut: (id: string, statut: StatutDemande) =>
    api.put<{ data: Demande }>(`/admin/demandes/${id}/statut`, { statut }),
  // GET/POST/DELETE /admin/demandes/{id}/propositions — chemin confirmé via
  // le Swagger déployé (et non "/artisans" comme précédemment codé).
  getPropositions: (id: string) => api.get<{ data: Proposition[] }>(`/admin/demandes/${id}/propositions`),
  addProposition: (id: string, artisanId: string) =>
    api.post<{ data: Proposition }>(`/admin/demandes/${id}/propositions`, { id_artisan: artisanId }),
  deleteProposition: (id: string, propositionId: string) =>
    api.delete<{ message: string }>(`/admin/demandes/${id}/propositions/${propositionId}`),
  getDevis: (id: string) => api.get<{ data: DevisItem[] }>(`/admin/demandes/${id}/devis`),
  createMission: (id: string, data: { id_devis?: string; date_debut?: string; garantie?: string; montant_final?: number }) =>
    api.post<{ data: Mission }>(`/admin/demandes/${id}/mission`, data),
};

// ─── Admin — Missions ───────────────────────────────────────────────────────────

export const adminMissionsApi = {
  list: () => api.get<{ data: Mission[] }>("/admin/missions"),
  updateStatut: (id: string, statut: StatutMission) =>
    api.put<{ data: Mission }>(`/admin/missions/${id}/statut`, { statut }),
};

// ─── Notifications ──────────────────────────────────────────────────────────────
// Pas d'endpoint "unread count" côté backend — le compte est dérivé côté client
// à partir de la liste complète (filtrée sur lu === false).

export const notificationsApi = {
  list: () => api.get<{ data: Notification[] }>("/notifications"),
  unreadCount: async () => {
    const res = await api.get<{ data: Notification[] }>("/notifications");
    return { data: { count: res.data.filter((n) => !n.lu).length } };
  },
  markRead: (id: string) => api.put<{ data: Notification }>(`/notifications/${id}/lu`, {}),
  markAllRead: () => api.put<{ message: string }>("/notifications/lire-tout", {}),
};

// ─── Messagerie (conversations) ────────────────────────────────────────────────
// Le backend n'a pas de compteur "messages non lus" agrégé — on additionne les
// derniers messages non lus connus via la liste des conversations (best-effort ;
// nécessite que chaque conversation charge `dernier_message`).

export const conversationsApi = {
  list: () => api.get<{ data: ConversationSummary[] }>("/conversations"),
  getOne: (id: string) => api.get<{ data: ConversationDetail }>(`/conversations/${id}`),
  // POST /conversations — { destinataire_id, id_demande? }. Idempotent : si
  // la conversation existe déjà, elle est renvoyée au lieu d'être dupliquée.
  create: (destinataireId: string, idDemande?: string) =>
    api.post<{ data: ConversationDetail }>("/conversations", { destinataire_id: destinataireId, id_demande: idDemande }),
  sendMessage: (conversationId: string, contenu: string, type: string = "texte") =>
    api.post<{ data: ConversationMessage }>(`/conversations/${conversationId}/messages`, { contenu, type }),
  markRead: (conversationId: string, messageId: string) =>
    api.put<{ data: ConversationMessage }>(`/conversations/${conversationId}/messages/${messageId}/lu`, {}),
  // Réservé aux clients Premium (abonnement.appel_video_inclus)
  planifierAppelVideo: (conversationId: string) =>
    api.post<{ message: string; data: { id_appel: string; statut: string; duree_max: number } }>(`/conversations/${conversationId}/appel-video`, {}),
};

// Ancien alias `messagesApi` — les routes `/messages*` (envoi 1-à-1 générique)
// n'existent pas côté backend ; la messagerie réelle passe par les conversations
// liées à une demande (`conversationsApi`).
export const messagesApi = {
  conversations: () => conversationsApi.list(),
  getWith: (_userId: string) => unsupported("La messagerie directe hors conversation liée à une demande"),
  send: (_destinataireId: string, _contenu: string) => unsupported("L'envoi direct hors conversation (utiliser conversationsApi.sendMessage)"),
  unreadCount: async () => {
    const res = await conversationsApi.list();
    const count = res.data.reduce((acc, c) => acc + (c.dernier_message && !c.dernier_message.lu ? 1 : 0), 0);
    return { data: { count } };
  },
};

// ─── Avis (admin) ───────────────────────────────────────────────────────────────

export const adminAvisApi = {
  // GET /admin/avis — liste tous les avis (aucun paramètre de filtre documenté)
  list: () => api.get<{ data: AdminAvis[] }>("/admin/avis"),
  // PUT /admin/avis/{id}/moderer — { statut_moderation: "publie"|"masque" }
  // (Swagger confirme que "en_attente" n'est pas une valeur cible valide, c'est
  // uniquement l'état initial avant toute modération.)
  moderer: (id: string, statut_moderation: "publie" | "masque") =>
    api.put<{ data: AdminAvis }>(`/admin/avis/${id}/moderer`, { statut_moderation }),
};

// L'artisan concerné répond publiquement à un avis client sur son profil.
export const avisApi = {
  // POST /avis/{avis}/reponse — { reponse }
  repondre: (avisId: string, reponse: string) =>
    api.post<{ data: AdminAvis }>(`/avis/${avisId}/reponse`, { reponse }),
};

// ─── Support / Contact ──────────────────────────────────────────────────────────

export const contactApi = {
  // POST /contact — public, 5/h. Champs requis : nom, email, sujet, message
  send: (data: { nom: string; email: string; sujet: string; message: string }) =>
    api.post<{ message: string }>("/contact", data, { skipAuth: true }),
  // GET /contact/me — l'utilisateur connecté consulte le statut/réponse de
  // ses propres demandes de contact.
  mine: () => api.get<{ data: SupportTicket[] }>("/contact/me"),
};

export const adminSupportApi = {
  list: (params?: { statut?: string }) => api.get<{ data: SupportTicket[] }>(`/admin/support${buildQuery(params)}`),
  // PUT /admin/support/{id}/traiter — pas de body
  traiter: (id: string) => api.put<{ data: SupportTicket }>(`/admin/support/${id}/traiter`, {}),
};

// ─── Blog ────────────────────────────────────────────────────────────────────

export const blogApi = {
  list: () => api.get<{ data: BlogPost[] }>("/blog"),
  getOne: (slug: string) => api.get<{ data: BlogPost }>(`/blog/${slug}`),
  // Admin — permission blog.rediger
  listAdmin: () => api.get<{ data: BlogPost[] }>("/admin/blog"),
  create: (data: { titre: string; contenu: string; extrait?: string; tags?: string[]; image_couverture?: string }) =>
    api.post<{ data: BlogPost }>("/admin/blog", data),
  update: (id: string, data: Partial<{ titre: string; contenu: string; extrait: string; tags: string[]; image_couverture: string }>) =>
    api.put<{ data: BlogPost }>(`/admin/blog/${id}`, data),
  publier: (id: string) => api.put<{ data: BlogPost }>(`/admin/blog/${id}/publier`, {}),
  // Pas de DELETE, ni de commentaires/likes côté backend.
  delete: (_id: string) => unsupported("La suppression d'un article de blog"),
  comment: (_id: string, _commentaire: string) => unsupported("Les commentaires sur le blog"),
  getComments: (_id: string) => unsupported("Les commentaires sur le blog"),
  toggleLike: (_id: string) => unsupported("Les likes sur le blog"),
};

export const blogCommentsApi = {
  delete: (_commentId: string) => unsupported("La suppression d'un commentaire de blog"),
};

// ─── Équipements ────────────────────────────────────────────────────────────────

export const adminEquipementsApi = {
  listForDemande: (demandeId: string) => api.get<{ data: DemandeEquipement[] }>(`/admin/demandes/${demandeId}/equipements`),
  createForDemande: (demandeId: string, data: { id_societe_partenaire: string; lignes: { designation: string; quantite: number }[] }) =>
    api.post<{ data: DemandeEquipement }>(`/admin/demandes/${demandeId}/equipements`, data),
  getOne: (equipementId: string) => api.get<{ data: DemandeEquipement }>(`/admin/equipements/${equipementId}`),
  repondreDevis: (equipementId: string, devisId: string, action: "valider" | "rejeter") =>
    api.put<{ message: string }>(`/admin/equipements/${equipementId}/devis/${devisId}/repondre`, { action }),
  addSuivi: (equipementId: string, data: { statut_etape: string; commentaire?: string }) =>
    api.post<{ data: EquipementSuivi }>(`/admin/equipements/${equipementId}/suivi`, data),
  getSuivis: (equipementId: string) => api.get<{ data: EquipementSuivi[] }>(`/admin/equipements/${equipementId}/suivis`),
};

export const equipementsApi = {
  // POST /equipements/{id}/devis — société partenaire uniquement, body { montant }
  submitDevis: (equipementId: string, montant: number) =>
    api.post<{ data: EquipementDevis }>(`/equipements/${equipementId}/devis`, { montant }),
};

// ─── Favoris (client) ───────────────────────────────────────────────────────────

export const favorisApi = {
  list: () => api.get<{ data: PublicArtisan[] }>("/favoris"),
  add: (artisanId: string) => api.post<{ message: string }>("/favoris", { artisan_id: artisanId }),
  remove: (artisanId: string) => api.delete<{ message: string }>(`/favoris/${artisanId}`),
};

// ─── Admin — Rôles & permissions ───────────────────────────────────────────────

export interface AdminRole {
  role: "super_admin" | "administrateur_gerant" | "manager";
  permissions: string[];
}

export const adminRolesApi = {
  // GET /admin/roles — les 3 rôles back-office avec leurs permissions actuelles
  list: () => api.get<{ data: AdminRole[] }>("/admin/roles"),
  // GET /admin/permissions — tous les codes de permission disponibles
  listPermissions: () => api.get<{ data: string[] }>("/admin/permissions"),
  // PUT /admin/roles/{role}/permissions — remplace la liste. Le rôle
  // super_admin est protégé côté backend (non modifiable).
  updatePermissions: (role: string, permissions: string[]) =>
    api.put<{ data: AdminRole }>(`/admin/roles/${role}/permissions`, { permissions }),
  // GET /admin/roles/{role}/utilisateurs — comptes admin ayant ce rôle
  listUsers: (role: string) => api.get<{ data: AuthUser[] }>(`/admin/roles/${role}/utilisateurs`),
};

// ─── Paramètres de la plateforme ────────────────────────────────────────────────
// Champs confirmés Swagger — très différents de ce qui avait été deviné :
// deux booléens séparés paiement_mobile_active/paiement_carte_active (pas un
// tableau moyens_paiement_actifs), "double_auth_active" (pas "activation_2fa"),
// et la réponse n'est PAS enveloppée dans "data" (contrairement à la plupart
// des autres endpoints).

export interface ParametresPublic {
  nom_plateforme: string | null;
  slogan: string | null;
  email_contact: string | null;
  paiement_mobile_active: boolean;
  paiement_carte_active: boolean;
}

export interface ParametresAdmin extends ParametresPublic {
  notifications_email: boolean;
  notifications_push: boolean;
  notifications_sms: boolean;
  double_auth_active: boolean;
}

export const parametresApi = {
  // GET /parametres — version publique, quasi-statique → mise en cache.
  // Réponse non enveloppée dans "data" (confirmé Swagger).
  get: () => cachedGet("parametres:public", () => api.get<ParametresPublic>("/parametres")),
};

export const adminParametresApi = {
  // GET /admin/parametres — version complète (+ contact, notifications, 2FA)
  get: () => api.get<ParametresAdmin>("/admin/parametres"),
  // PUT /admin/parametres — les champs non fournis conservent leur valeur actuelle
  update: (data: Partial<ParametresAdmin>) =>
    api.put<ParametresAdmin>("/admin/parametres", data).then((res) => {
      invalidateCache("parametres:");
      return res;
    }),
};

// ─── Journal d'activité (admin) ────────────────────────────────────────────────

export interface JournalEntry {
  id_journal: string;
  utilisateur?: { id: string; nom: string | null; prenom: string | null } | null;
  action: string;
  entite: string | null;
  id_entite?: string | null;
  details?: unknown;
  created_at: string;
}

export const adminJournalApi = {
  // GET /admin/journal — actions des comptes admin, filtrable et paginée
  list: (params?: { utilisateur_id?: string; action?: string; entite?: string; date?: string; page?: number }) =>
    api.get<{ data: JournalEntry[] }>(`/admin/journal${buildQuery(params)}`),
};

// ─── Société partenaire ────────────────────────────────────────────────────────
// Schéma confirmé par le Swagger réel — très différent de ce qui avait été
// deviné initialement (pas de "zones"/"materiaux" en tableaux, pas de "contact"
// unique ; statuts au féminin "validee"/"rejetee").

export type StatutValidationPartenaire = "en_attente" | "validee" | "rejetee";

export interface Partenaire {
  id: string;
  raison_sociale: string;
  type_equipements_fournis: string | null;
  zone_couverture: string | null;
  statut_validation: StatutValidationPartenaire;
  mode_creation?: string;
  email: string | null;
  telephone: string | null;
}

export const partenairesApi = {
  // GET /partenaires/me — son propre profil d'entreprise
  me: () => api.get<{ data: Partenaire }>("/partenaires/me"),
  // PUT /partenaires/me — modification du profil (champs confirmés Swagger)
  updateMe: (data: Partial<{ raison_sociale: string; type_equipements_fournis: string; zone_couverture: string }>) =>
    api.put<{ data: Partenaire }>("/partenaires/me", data),
  // POST /partenaires/me/documents — { type_document: registre_commerce|assurance|autre, fichier }
  addDocument: (typeDocument: "registre_commerce" | "assurance" | "autre", fichier: File) => {
    const form = new FormData();
    form.append("type_document", typeDocument);
    form.append("fichier", fichier);
    return api.upload<{ data: { id_document: string; type_document: string; nom_original: string; created_at: string } }>("/partenaires/me/documents", form);
  },
  // GET /partenaires/me/devis — historique consolidé de tous ses devis
  mesDevis: () => api.get<{ data: EquipementDevis[] }>("/partenaires/me/devis"),
};

export const adminPartenairesApi = {
  // GET /admin/partenaires — filtre "statut_validation", valeurs en_attente/validee/rejetee
  list: (statut?: StatutValidationPartenaire) =>
    api.get<{ data: Partenaire[] }>(`/admin/partenaires${buildQuery({ statut_validation: statut })}`),
  // PUT /admin/partenaires/{id}/statut — champ body "statut" (PAS "statut_validation"
  // malgré le nom du filtre GET — confirmé Swagger), valeurs validee/rejetee.
  updateStatus: (id: string, statut: "validee" | "rejetee") =>
    api.put<{ data: Partenaire }>(`/admin/partenaires/${id}/statut`, { statut }),
};

// ─── Recherche globale ──────────────────────────────────────────────────────────

export interface SearchResults {
  categories?: Category[];
  prestations?: Prestation[];
  artisans?: PublicArtisan[];
}

export const searchApi = {
  // GET /search?q=&type=&limit= — publique, unifie catégories/prestations/artisans
  search: (q: string, type?: "categories" | "prestations" | "artisans", limit?: number) =>
    api.get<{ data: SearchResults }>(`/search${buildQuery({ q, type, limit })}`, { skipAuth: true }),
};

// ─── Paiements (FedaPay) ────────────────────────────────────────────────────────

export type StatutPaiement = "en_attente" | "reussi" | "echoue" | "rembourse";

export interface Paiement {
  id_paiement: string;
  type: "mission" | "abonnement";
  methode: "mtn" | "moov" | "carte";
  montant: number;
  statut: StatutPaiement;
  id_mission?: string | null;
  id_abonnement?: string | null;
  created_at: string;
}

export const paiementsApi = {
  // POST /paiements — { type, methode, id_mission? | id_abonnement? }
  // Réponse confirmée Swagger : { message, data, checkout_url } — checkout_url
  // est un champ RACINE de la réponse, PAS imbriqué dans `data`.
  create: (data: {
    type: "mission" | "abonnement";
    methode: "mtn" | "moov" | "carte";
    id_mission?: string;
    id_abonnement?: string;
  }) => api.post<{ message: string; data: Paiement; checkout_url?: string }>("/paiements", data),
  // GET /paiements/{id} — propriétaire ou admin autorisé
  getOne: (id: string) => api.get<{ data: Paiement }>(`/paiements/${id}`),
  // POST /paiements/{id}/rembourser — client (mission en litige) ou admin (sans restriction)
  rembourser: (id: string) => api.post<{ data: Paiement }>(`/paiements/${id}/rembourser`, {}),
  // Note : POST /paiements/webhook est appelé par FedaPay côté serveur, pas
  // depuis le frontend — volontairement absent d'ici.
};

export const adminPaiementsApi = {
  // GET /admin/paiements/commissions — total transactions + commissions perçues
  commissions: () =>
    api.get<{ data: { total_transactions: number; total_commissions: number; nombre_paiements: number } }>("/admin/paiements/commissions"),
};

// ─── Abonnements Premium ────────────────────────────────────────────────────────

export type OffreAbonnement = "mensuel" | "annuel";
export type StatutAbonnement = "actif" | "expire" | "resilie" | "en_attente_paiement";

export interface Abonnement {
  id_abonnement: string;
  offre: OffreAbonnement;
  statut: StatutAbonnement;
  date_debut: string | null;
  date_fin: string | null;
  created_at?: string;
}

export const abonnementsApi = {
  // GET /abonnements/me — abonnement actuel (plan, dates, statut calculé) + historique
  me: () => api.get<{ data: Abonnement | null; historique?: Abonnement[] }>("/abonnements/me"),
  // POST /abonnements — { offre, methode_paiement } → initie un paiement FedaPay.
  // Par cohérence avec POST /paiements, checkout_url est probablement aussi un
  // champ racine (non confirmé par le Swagger pour cet endpoint précis, schéma
  // de réponse non détaillé — à vérifier en test réel).
  souscrire: (offre: OffreAbonnement, methodePaiement: "mtn" | "moov" | "carte") =>
    api.post<{ message?: string; data: Abonnement; checkout_url?: string }>("/abonnements", { offre, methode_paiement: methodePaiement }),
  // PUT /abonnements/{id} — change d'offre (mensuel <-> annuel), déclenche un
  // nouveau paiement pour la nouvelle période, sans proratisation.
  changerOffre: (id: string, offre: OffreAbonnement) =>
    api.put<{ message?: string; data: Abonnement; checkout_url?: string }>(`/abonnements/${id}`, { offre }),
  // DELETE /abonnements/{id} — résilie, repasse immédiatement sur l'offre gratuite
  resilier: (id: string) => api.delete<{ message: string }>(`/abonnements/${id}`),
};

// ─── Tableaux de bord ───────────────────────────────────────────────────────────
// Aucune route /dashboard/* côté backend. Les compteurs sont recalculés côté
// client à partir des listes déjà disponibles (demandes/missions), quand le rôle
// le permet. Les valeurs sans source fiable restent à 0.

export interface DashboardClient {
  total_demandes: number;
  demandes_en_cours: number;
  demandes_terminees: number;
  total_depenses: number;
}

export interface DashboardArtisan {
  total_missions: number;
  missions_en_cours: number;
  missions_terminees: number;
  total_revenus: number;
}

export interface DashboardAdmin {
  total_demandes: number;
  demandes_en_attente: number;
  total_artisans: number;
}

export const dashboardApi = {
  // Calculé à partir de demandesApi.list() (client uniquement)
  client: async (): Promise<{ data: DashboardClient }> => {
    const { data } = await demandesApi.list();
    return {
      data: {
        total_demandes: data.length,
        demandes_en_cours: data.filter((d) => ["validee", "liste_proposee", "artisan_selectionne", "en_cours"].includes(d.statut)).length,
        demandes_terminees: data.filter((d) => d.statut === "terminee").length,
        total_depenses: data.reduce((acc, d) => acc + (d.statut === "terminee" ? Number(d.prix_final ?? d.prix_estime ?? 0) : 0), 0),
      },
    };
  },
  // Calculé à partir de artisansApi.mesMissions() — désormais disponible via
  // GET /artisans/me/missions.
  artisan: async (): Promise<{ data: DashboardArtisan | null }> => {
    try {
      const { data } = await artisansApi.mesMissions();
      return {
        data: {
          total_missions: data.length,
          missions_en_cours: data.filter((m) => m.statut === "en_cours").length,
          missions_terminees: data.filter((m) => m.statut === "terminee").length,
          total_revenus: data.reduce((acc, m) => acc + (m.statut === "terminee" ? Number(m.montant_final ?? 0) : 0), 0),
        },
      };
    } catch {
      return { data: null };
    }
  },
  // Calculé à partir de adminDemandesApi.list() + artisansApi.list()
  admin: async (): Promise<{ data: DashboardAdmin }> => {
    const [demandesRes, artisansRes] = await Promise.all([adminDemandesApi.list(), artisansApi.list()]);
    return {
      data: {
        total_demandes: demandesRes.data.length,
        demandes_en_attente: demandesRes.data.filter((d) => d.statut === "en_attente_validation").length,
        total_artisans: artisansRes.data.length,
      },
    };
  },
};

// ─── Fonctionnalités sans équivalent backend — conservées en stubs masqués ─────
// (évaluations internes, paiements/payouts) : aucune route Payment n'est encore
// implémentée côté Laravel (module vide). À masquer entièrement côté UI.

export interface Evaluation {
  id: string;
  score: number;
  note_interne: string | null;
  date_creation: string;
}

export const evaluationsApi = {
  getForArtisan: (_artisanId: string) => unsupported("Les évaluations internes d'artisan").catch(() => ({ data: [] as Evaluation[] })),
  evaluate: (_artisanId: string, _data: { score: number; note_interne?: string }) => unsupported("L'évaluation interne d'un artisan"),
};

export interface Payout {
  id: string;
  montant: number;
  statut: "pending" | "paid" | "failed";
  date_creation: string;
}

export const payoutsApi = {
  history: () => unsupported("L'historique des paiements/reversements").catch(() => ({ data: [] as Payout[] })),
  labor: (_quoteId: string) => unsupported("Le versement main d'œuvre"),
  materials: (_quoteId: string) => unsupported("Le versement matériaux"),
};
