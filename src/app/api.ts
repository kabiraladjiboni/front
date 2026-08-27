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
  id: string;
  note: number;
  commentaire: string | null;
  date_avis: string | null;
  created_at: string;
  client?: { nom: string | null; prenom: string | null } | null;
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
// Le backend n'expose PAS de module /users (aucune route). La seule source de
// vérité pour "mon profil" est GET /auth/me. Il n'y a pas d'endpoint générique
// pour modifier nom/prénom/ville d'un client, ni de liste admin des utilisateurs,
// ni de changement de rôle. Ces fonctions restent typées pour ne pas casser les
// appels existants mais rejettent clairement — à masquer côté UI.
export const usersApi = {
  me: () => authApi.me(),
  updateMe: (_data: Partial<{ nom: string; prenom: string; telephone: string; ville: string }>) =>
    unsupported("La modification du profil client"),
  deleteMe: () => unsupported("La suppression de compte"),
  uploadAvatar: (_file: File) => unsupported("Le changement de photo de profil (hors artisan)"),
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

  // GET /artisans/{id} — profil public riche (ArtisanPublicResource) : certifications,
  // réalisations, badges et catégories sont déjà inclus dans la réponse, il n'existe
  // pas d'endpoints séparés pour les récupérer individuellement côté public.
  getOne: (id: string) => api.get<{ data: PublicArtisanProfil }>(`/artisans/${id}`),
  getProfil: (id: string) => api.get<{ data: PublicArtisanProfil }>(`/artisans/${id}`),

  // Avis publics d'un artisan — GET /artisans/{id}/avis
  getReviews: (id: string) => api.get<{ data: PublicReview[] }>(`/artisans/${id}/avis`),

  // Pas de GET séparé — utiliser les tableaux `certifications`/`realisations`/`categories`
  // déjà présents dans la réponse de getOne()/getProfil().
  getCatalogue: (_id: string) => unsupported("La liste séparée des réalisations (déjà incluse dans le profil)"),
  getCertifications: (_id: string) => unsupported("La liste séparée des certifications (déjà incluse dans le profil)"),
  getProfilCategories: (_id: string) => unsupported("La liste séparée des catégories (déjà incluse dans le profil)"),

  // Pas de /artisans/me — utiliser authApi.me() puis la relation `.artisan`
  me: () => unsupported("GET /artisans/me (utiliser authApi.me())"),

  // Pas d'endpoint pour approuver/rejeter un artisan (seule la lecture de
  // `statut_verification` est disponible ; aucune route ne le modifie).
  updateStatus: (_id: string, _statut: "approuve" | "rejete") =>
    unsupported("La validation/rejet d'un artisan par l'admin"),

  // PUT /artisans/{id} (propriétaire uniquement) — multipart si `photo` fourni
  updateProfile: (id: string, data: {
    biographie?: string;
    ville?: string;
    adresse?: string;
    telephone?: string;
    annees_experience?: number;
    zone_intervention?: string;
    disponibilite?: boolean;
    photo?: File;
  }) => {
    if (data.photo) {
      const form = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v === undefined) return;
        // Laravel valide `disponibilite` avec la règle "boolean", qui n'accepte
        // que true/false/1/0/"1"/"0" — pas les chaînes "true"/"false" que
        // produirait String(v) ; on normalise donc explicitement en "1"/"0".
        if (typeof v === "boolean") { form.append(k, v ? "1" : "0"); return; }
        form.append(k, v instanceof File ? v : String(v));
      });
      return api.upload<{ data: PublicArtisanProfil }>(`/artisans/${id}`, form, "PUT");
    }
    return api.put<{ data: PublicArtisanProfil }>(`/artisans/${id}`, data);
  },

  // Pas de route pour qu'un artisan crée un "service" indépendant du catalogue
  // global de prestations — le catalogue est géré par l'admin uniquement.
  addService: (_data: { categorie_id: string; titre: string; description?: string; tarif?: number; unite?: string }) =>
    unsupported("L'ajout d'un service personnalisé par l'artisan"),

  // POST /artisans/{id}/certifications — multipart: intitule, organisme, justificatif, date_obtention
  addCertification: (id: string, form: FormData) =>
    api.upload<{ data: ArtisanCertification }>(`/artisans/${id}/certifications`, form),
  // DELETE /artisans/{id}/certifications/{certifId}
  deleteCertification: (id: string, certifId: string) =>
    api.delete<{ message: string }>(`/artisans/${id}/certifications/${certifId}`),

  // POST /artisans/{id}/realisations — multipart: titre, description, photos[], date_realisation
  addRealisation: (id: string, form: FormData) =>
    api.upload<{ data: ArtisanRealisation }>(`/artisans/${id}/realisations`, form),
  // DELETE /artisans/{id}/realisations/{realId}
  deleteRealisation: (id: string, realId: string) =>
    api.delete<{ message: string }>(`/artisans/${id}/realisations/${realId}`),

  // Réservé admin (permission artisans.valider) — POST/DELETE /admin/artisans/{id}/badges
  addBadge: (id: string, badgeId: string) =>
    api.post<{ message: string }>(`/admin/artisans/${id}/badges`, { id_badge: badgeId }),
  deleteBadge: (id: string, badgeId: string) =>
    api.delete<{ message: string }>(`/admin/artisans/${id}/badges/${badgeId}`),

  // Réservé admin — POST (pas PUT) /admin/artisans/{id}/categories, body { categories: uuid[] }
  updateCategories: (id: string, categorieIds: string[]) =>
    api.post<{ message: string; data: { id: string; nom: string }[] }>(`/admin/artisans/${id}/categories`, { categories: categorieIds }),
  listAdminCategories: (id: string) =>
    api.get<{ data: { id: string; nom: string }[] }>(`/admin/artisans/${id}/categories`),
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
  getPropositions: (id: string) => api.get<{ data: Proposition[] }>(`/demandes/${id}/artisans`),

  // PUT /demandes/{id}/artisans/{propositionId}/selectionner
  selectionnerProposition: (id: string, propositionId: string) =>
    api.put<{ data: Proposition }>(`/demandes/${id}/artisans/${propositionId}/selectionner`, {}),

  // POST /demandes/{id}/solliciter-artisan — sollicitation directe (client Premium)
  solliciter: (id: string, artisanId: string) =>
    api.post<{ data: Proposition }>(`/demandes/${id}/solliciter-artisan`, { id_artisan: artisanId }),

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
  getPropositions: (id: string) => api.get<{ data: Proposition[] }>(`/admin/demandes/${id}/artisans`),
  addProposition: (id: string, artisanId: string) =>
    api.post<{ data: Proposition }>(`/admin/demandes/${id}/artisans`, { id_artisan: artisanId }),
  deleteProposition: (id: string, propositionId: string) =>
    api.delete<{ message: string }>(`/admin/demandes/${id}/artisans/${propositionId}`),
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
  // GET /artisans/{id}/avis pour le public — ceci est la vue admin :
  list: (params?: { statut?: string }) => api.get<{ data: AdminAvis[] }>(`/admin/avis${buildQuery(params)}`),
  // PUT /admin/avis/{id}/moderer — { statut_moderation: "en_attente"|"publie"|"masque" }
  moderer: (id: string, statut_moderation: "en_attente" | "publie" | "masque") =>
    api.put<{ data: AdminAvis }>(`/admin/avis/${id}/moderer`, { statut_moderation }),
};

// ─── Support / Contact ──────────────────────────────────────────────────────────

export const contactApi = {
  // POST /contact — public, 5/h. Champs requis : nom, email, sujet, message
  send: (data: { nom: string; email: string; sujet: string; message: string }) =>
    api.post<{ message: string }>("/contact", data, { skipAuth: true }),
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
  // Pas de source backend pour un artisan (GET /missions est réservé client) — masquer côté UI.
  artisan: (): Promise<{ data: DashboardArtisan | null }> => unsupported("Le tableau de bord artisan").catch(() => ({ data: null })),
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
