// ─── UI Utility Components ────────────────────────────────────────────────────
// LoadingState, EmptyState, ErrorState, Skeleton variants,
// ConfirmDialog, SuccessToast helper, ErrorToast helper

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Loader2, AlertCircle, RefreshCw, Inbox, WifiOff,
  ServerCrash, ShieldAlert, X, Check, Trash2,
} from "lucide-react";
import { ApiError, NetworkError, TimeoutError } from "./api";

// ─── Toast helpers ────────────────────────────────────────────────────────────

export function showSuccess(msg: string, desc?: string) {
  toast.success(msg, { description: desc });
}

export function showError(err: unknown) {
  if (err instanceof NetworkError) {
    toast.error("Réseau indisponible", {
      description: "Vérifiez votre connexion internet et réessayez.",
    });
    return;
  }
  if (err instanceof TimeoutError) {
    toast.error("Le serveur met trop de temps à répondre", { description: "Réessayez dans un instant." });
    return;
  }
  if (err instanceof ApiError) {
    toast.error(err.message);
    return;
  }
  toast.error("Une erreur est survenue. Réessayez.");
}

// ─── Field-level error from API validation ────────────────────────────────────

export function apiFieldError(err: unknown, field: string): string | undefined {
  if (err instanceof ApiError && err.fieldErrors) {
    const msgs = err.fieldErrors[field];
    return msgs?.[0];
  }
  return undefined;
}

// ─── LoadingState ─────────────────────────────────────────────────────────────

export function LoadingState({ label = "Chargement..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-12 h-12 rounded-full bg-[#b6f022]/15 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#386f21] animate-spin" />
      </div>
      <p className="text-sm text-[#5a5a57] font-medium">{label}</p>
    </div>
  );
}

// ─── ErrorState ───────────────────────────────────────────────────────────────

export function ErrorState({
  error,
  onRetry,
  label = "Une erreur est survenue",
}: {
  error?: unknown;
  onRetry?: () => void;
  label?: string;
}) {
  const isNetwork = error instanceof NetworkError || error instanceof TimeoutError;
  const isServer = error instanceof ApiError && error.status >= 500;
  const isAuth = error instanceof ApiError && error.status === 403;

  const Icon = isNetwork ? WifiOff : isServer ? ServerCrash : isAuth ? ShieldAlert : AlertCircle;
  const msg = error instanceof Error ? error.message : label;

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center px-4">
      <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
        <Icon className="w-7 h-7 text-red-400" />
      </div>
      <div>
        <p className="font-bold text-[#242421] text-sm mb-1">{label}</p>
        {msg !== label && <p className="text-xs text-[#5a5a57] max-w-xs leading-relaxed">{msg}</p>}
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 text-xs font-bold text-[#386f21] hover:text-[#6db916] transition-colors mt-1"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Réessayer
        </button>
      )}
    </div>
  );
}

// ─── ApiWarning — inline banner, doesn't block page ──────────────────────────

export function ApiWarning({
  error,
  onRetry,
  label,
}: {
  error?: unknown;
  onRetry?: () => void;
  label?: string;
}) {
  const isAuth = error instanceof ApiError && (error.status === 401 || error.status === 403);
  const is404 = error instanceof ApiError && error.status === 404;
  const msg = is404
    ? (label ? `${label} — endpoint non disponible` : "Endpoint non disponible")
    : isAuth
    ? "Session expirée ou accès refusé"
    : label ?? "Impossible de charger les données";

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs bg-orange-50 border border-orange-200 text-orange-700">
      <AlertCircle className="w-4 h-4 shrink-0 text-orange-400" />
      <span className="flex-1">{msg}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-bold flex items-center gap-1 hover:text-orange-900 transition-colors whitespace-nowrap">
          <RefreshCw className="w-3 h-3" /> Réessayer
        </button>
      )}
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}: {
  icon?: React.ElementType;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center px-4">
      <div className="w-14 h-14 rounded-2xl bg-[#e9eae5] flex items-center justify-center">
        <Icon className="w-7 h-7 text-[#5a5a57]" />
      </div>
      <div>
        <p className="font-bold text-[#242421] text-sm mb-1">{title}</p>
        {description && (
          <p className="text-xs text-[#5a5a57] max-w-xs leading-relaxed">{description}</p>
        )}
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-1 bg-[#b6f022] hover:bg-[#aadf3a] active:scale-95 text-[#242421] font-bold text-xs px-5 py-2.5 rounded-xl transition-all"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// ─── Skeleton variants ────────────────────────────────────────────────────────

function SkeletonPulse({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-[#242421]/8 ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl p-5 border border-[#242421]/6 space-y-3">
      <div className="flex items-center gap-3">
        <SkeletonPulse className="w-10 h-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <SkeletonPulse className="h-3.5 w-2/3" />
          <SkeletonPulse className="h-3 w-1/2" />
        </div>
      </div>
      <SkeletonPulse className="h-3 w-full" />
      <SkeletonPulse className="h-3 w-4/5" />
      <SkeletonPulse className="h-8 w-1/3" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-3 px-4 border-b border-[#e9eae5]">
          <SkeletonPulse className="w-8 h-8 rounded-lg" />
          <SkeletonPulse className="h-3.5 flex-1" />
          <SkeletonPulse className="h-3.5 w-24" />
          <SkeletonPulse className="h-6 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-[#242421]/6 space-y-3">
            <SkeletonPulse className="h-3 w-20" />
            <SkeletonPulse className="h-8 w-16" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}

// ─── ConfirmDialog ────────────────────────────────────────────────────────────

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open, onCancel]);

  if (!open) return null;

  const isDanger = variant === "danger";

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className="absolute inset-0 bg-[#242421]/65 backdrop-blur-sm"
        onClick={onCancel}
      />
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 28, stiffness: 360 }}
        className="relative bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#e9eae5] transition-colors"
        >
          <X className="w-4 h-4 text-[#5a5a57]" />
        </button>

        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${isDanger ? "bg-red-50" : "bg-[#b6f022]/15"}`}>
          {isDanger
            ? <Trash2 className="w-6 h-6 text-red-500" />
            : <Check className="w-6 h-6 text-[#386f21]" />}
        </div>

        <h3 className="font-display font-black text-lg text-[#242421] mb-2">{title}</h3>
        <p className="text-sm text-[#5a5a57] leading-relaxed mb-6">{message}</p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl border border-[#242421]/12 text-sm font-bold text-[#5a5a57] hover:bg-[#e9eae5] transition-all"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 ${
              isDanger
                ? "bg-red-500 hover:bg-red-600 text-white"
                : "bg-[#b6f022] hover:bg-[#aadf3a] text-[#242421]"
            }`}
          >
            {loading ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Traitement...</> : confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── useApiCall — fetching helper hook ───────────────────────────────────────
// Wraps an async API call with loading/error/data state.

export function useApiCall<T>() {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const call = useCallback(async (fn: () => Promise<T>) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fn();
      setData(result);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, call, reset, setData };
}

// ─── useFetch — auto-fetch on mount ──────────────────────────────────────────

export function useFetch<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const fetch_ = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fn();
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { fetch_(); }, [fetch_]);

  return { data, loading, error, refetch: fetch_, setData };
}

// ─── StatusBadge ─────────────────────────────────────────────────────────────

const STATUS_MAP: Record<string, { label: string; bg: string; text: string }> = {
  PENDING:     { label: "En attente",   bg: "#fef3c7", text: "#92400e" },
  ASSIGNED:    { label: "Assignée",     bg: "#dbeafe", text: "#1e40af" },
  IN_PROGRESS: { label: "En cours",     bg: "#ede9fe", text: "#5b21b6" },
  COMPLETED:   { label: "Terminée",     bg: "#dcfce7", text: "#166534" },
  CANCELLED:   { label: "Annulée",      bg: "#fee2e2", text: "#991b1b" },
  soumis:      { label: "Soumis",       bg: "#fef3c7", text: "#92400e" },
  valide:      { label: "Validé",       bg: "#dcfce7", text: "#166534" },
  rejete:      { label: "Rejeté",       bg: "#fee2e2", text: "#991b1b" },
  approuve:    { label: "Approuvé",     bg: "#dcfce7", text: "#166534" },
  en_attente:  { label: "En attente",   bg: "#fef3c7", text: "#92400e" },
  actif:       { label: "Actif",        bg: "#dcfce7", text: "#166534" },
  suspendu:    { label: "Suspendu",     bg: "#fee2e2", text: "#991b1b" },
  supprime:    { label: "Supprimé",     bg: "#f3f4f6", text: "#6b7280" },

  // ── Demande (StatutDemande) ──────────────────────────────────────────────
  brouillon:            { label: "Brouillon",         bg: "#f3f4f6", text: "#6b7280" },
  en_attente_validation:{ label: "En attente",        bg: "#fef3c7", text: "#92400e" },
  validee:               { label: "Validée",           bg: "#dbeafe", text: "#1e40af" },
  liste_proposee:        { label: "Artisans proposés",  bg: "#ede9fe", text: "#5b21b6" },
  artisan_selectionne:   { label: "Artisan sélectionné",bg: "#dbeafe", text: "#1e40af" },
  en_cours:               { label: "En cours",          bg: "#ede9fe", text: "#5b21b6" },
  terminee:               { label: "Terminée",          bg: "#dcfce7", text: "#166534" },
  annulee:                { label: "Annulée",           bg: "#fee2e2", text: "#991b1b" },

  // ── Proposition ──────────────────────────────────────────────────────────
  proposee:      { label: "Proposée",       bg: "#fef3c7", text: "#92400e" },
  selectionnee:  { label: "Sélectionnée",   bg: "#dcfce7", text: "#166534" },
  non_retenue:   { label: "Non retenue",    bg: "#f3f4f6", text: "#6b7280" },

  // ── Devis (DevisItem) ────────────────────────────────────────────────────
  accepte: { label: "Accepté", bg: "#dcfce7", text: "#166534" },
  refuse:  { label: "Refusé",  bg: "#fee2e2", text: "#991b1b" },

  // ── Mission (StatutMission) ──────────────────────────────────────────────
  en_attente_reception: { label: "En attente de réception", bg: "#fef3c7", text: "#92400e" },
  litige:                { label: "Litige",                  bg: "#fee2e2", text: "#991b1b" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_MAP[status] || { label: status, bg: "#f3f4f6", text: "#6b7280" };
  return (
    <span
      className="inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full"
      style={{ backgroundColor: s.bg, color: s.text }}
    >
      {s.label}
    </span>
  );
}

// ─── Relative time formatter ─────────────────────────────────────────────────

export function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `Il y a ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Il y a ${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `Il y a ${days}j`;
  return new Date(dateStr).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

// ─── Currency formatter ───────────────────────────────────────────────────────

export function formatFcfa(amount: number): string {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}
