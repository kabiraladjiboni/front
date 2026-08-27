// ─── DATA CONSTANTS ───────────────────────────────────────────────────────────
// All pure data constants and interfaces used across the app.

import { Plug, Droplets, Paintbrush, Wind, Lock, Hammer, Wrench, Package, Trees, Smartphone, Sparkles, Truck } from "lucide-react";
import type React from "react";

export const TESTIMONIALS = [
  { id: 1, name: "Fatoumata Diallo", loc: "Cotonou", rating: 5, service: "Plomberie", date: "Il y a 2 jours", text: "Service excellent ! J'ai trouvé un plombier en moins de 30 minutes. Koffi est arrivé à l'heure, a réparé ma fuite rapidement et proprement. Je recommande vivement Benin Artisan !", img: "https://images.unsplash.com/photo-1646980241033-cd7abda2ee88?w=80&h=80&fit=crop&auto=format" },
  { id: 2, name: "Jean-Pierre Agossou", loc: "Porto-Novo", rating: 5, service: "Électricité", date: "Il y a 5 jours", text: "Très bonne expérience avec Benin Artisan. L'électricien Amidou était professionnel, ponctuel et compétent. Le paiement en ligne via Mobile Money est très pratique. Je reviendrai !", img: "https://images.unsplash.com/photo-1614023342667-6f060e9d1e04?w=80&h=80&fit=crop&auto=format" },
  { id: 3, name: "Aïssa Ouedraogo", loc: "Abomey-Calavi", rating: 5, service: "Menuiserie", date: "Il y a 1 semaine", text: "Je cherchais un menuisier pour refaire mes meubles de cuisine. J'ai trouvé Séraphin sur la plateforme, son travail est magnifique. Qualité premium à un prix raisonnable, vraiment satisfaite.", img: "https://images.unsplash.com/photo-1776597172706-08d4ef926a56?w=80&h=80&fit=crop&auto=format" },
];

export const FAQ_DATA = [
  { q: "Comment trouver un artisan disponible rapidement ?", a: "Utilisez notre barre de recherche en cochant l'option «Urgence». Vous verrez uniquement les artisans disponibles immédiatement dans votre zone. La plupart des interventions urgentes sont confirmées en moins de 30 minutes." },
  { q: "Les artisans sont-ils vérifiés et certifiés ?", a: "Oui, tous les artisans passent par un processus de vérification rigoureux : contrôle d'identité, vérification des certifications professionnelles et des antécédents. Les badges \"Vérifié\" et \"Certifié\" indiquent le niveau de validation." },
  { q: "Comment fonctionne le paiement en ligne ?", a: "Nous acceptons les paiements via Stripe, PayPal et Mobile Money (MTN, Moov). Le paiement est entièrement sécurisé et n'est libéré à l'artisan qu'après votre validation de la prestation réalisée." },
  { q: "Que faire si je ne suis pas satisfait du service ?", a: "Notre équipe support est disponible 7j/7. En cas de litige, nous disposons d'un mécanisme de médiation équitable. Si le problème persiste, nous procédons au remboursement intégral du montant payé." },
  { q: "Comment devenir artisan sur la plateforme ?", a: "Inscrivez-vous gratuitement, complétez votre profil, fournissez vos documents de certification, et notre équipe valide votre compte sous 48 heures. Vous pouvez ensuite immédiatement commencer à recevoir des demandes." },
];

export interface PrestationDef { id: string; name: string; unit: string; pricePerUnit: number; duration: string; popular?: boolean; }
export interface SubService { id: string; name: string; desc: string; priceFrom: number; priceUnit: string; duration: string; popular?: boolean; }
export type CatIcon = React.ElementType;
export interface ServiceCategory {
  id: number; name: string; icon: CatIcon; col: string; img: string;
  artisans: number; avgPrice: string;
  sub: SubService[];
  desc: string;
}

export const METIERS_LIST = [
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

export const PRICE_FACTORS: Record<string, { base: number; urgence: number; deplacement: number; fournitures: number }> = {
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

export const PRESTATIONS_DATA: Record<string, PrestationDef[]> = {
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

export const SERVICES_CATALOGUE: ServiceCategory[] = [
  {
    id: 1, name: "Électricité", icon: Plug, col: "#386f21",
    img: "https://images.unsplash.com/photo-1553873002-785d775854c9?w=600&h=400&fit=crop&auto=format",
    artisans: 63, avgPrice: "12 000", desc: "Installation, dépannage et mise aux normes électriques.",
    sub: [
      { id: "e1", name: "Installer une prise électrique", desc: "Pose d'une prise encastrée ou en saillie", priceFrom: 5000, priceUnit: "par prise", duration: "1–2h", popular: true },
      { id: "e2", name: "Installer un interrupteur", desc: "Interrupteur simple, double ou va-et-vient", priceFrom: 4000, priceUnit: "par interrupteur", duration: "1h" },
      { id: "e3", name: "Poser un luminaire / plafonnier", desc: "Installation et câblage de points lumineux", priceFrom: 6000, priceUnit: "par luminaire", duration: "1–2h", popular: true },
      { id: "e4", name: "Remplacer un disjoncteur", desc: "Remplacement ou ajout de disjoncteur dans le tableau", priceFrom: 8000, priceUnit: "par disjoncteur", duration: "1–3h" },
      { id: "e5", name: "Tirer un câble électrique", desc: "Passage de câble sous gaine, encastré ou apparent", priceFrom: 3000, priceUnit: "par mètre linéaire", duration: "selon longueur" },
      { id: "e6", name: "Installer un tableau électrique", desc: "Tableau neuf ou réfection complète", priceFrom: 80000, priceUnit: "installation complète", duration: "1 journée" },
      { id: "e7", name: "Dépannage électrique", desc: "Diagnostic et résolution de panne", priceFrom: 10000, priceUnit: "intervention", duration: "1–4h", popular: true },
    ]
  },
  {
    id: 2, name: "Plomberie", icon: Droplets, col: "#386e69",
    img: "https://images.unsplash.com/photo-1603024994284-6b602508ab9b?w=600&h=400&fit=crop&auto=format",
    artisans: 47, avgPrice: "15 000", desc: "Fuites, installations sanitaires, canalisations et eau chaude.",
    sub: [
      { id: "p1", name: "Réparer une fuite d'eau", desc: "Robinet, joint, tuyau ou flexible", priceFrom: 8000, priceUnit: "intervention", duration: "1–2h", popular: true },
      { id: "p2", name: "Déboucher une canalisation", desc: "Évier, toilettes, douche ou baignoire bouchés", priceFrom: 12000, priceUnit: "intervention", duration: "1–3h", popular: true },
      { id: "p3", name: "Installer un robinet / mitigeur", desc: "Pose et raccordement de robinetterie neuve", priceFrom: 10000, priceUnit: "unité", duration: "1–2h" },
      { id: "p4", name: "Installer un lavabo / évier", desc: "Pose, raccordement eau et évacuation", priceFrom: 20000, priceUnit: "unité", duration: "2–4h" },
      { id: "p5", name: "Installer un chauffe-eau", desc: "Électrique ou solaire, pose et raccordement", priceFrom: 25000, priceUnit: "installation", duration: "demi-journée" },
      { id: "p6", name: "Installation sanitaire complète", desc: "WC, lavabo, douche — salle de bain neuve", priceFrom: 150000, priceUnit: "projet", duration: "2–5 jours" },
    ]
  },
  {
    id: 3, name: "Peinture", icon: Paintbrush, col: "#b6f022",
    img: "https://images.unsplash.com/photo-1574359411659-15573a27fd0c?w=600&h=400&fit=crop&auto=format",
    artisans: 51, avgPrice: "18 000", desc: "Peinture intérieure, extérieure, décoration et revêtements.",
    sub: [
      { id: "pe1", name: "Peinture 1 couche", desc: "Application d'une seule couche de finition", priceFrom: 800, priceUnit: "par m²", duration: "selon surface" },
      { id: "pe2", name: "Peinture 2 couches", desc: "Sous-couche + couche de finition", priceFrom: 1400, priceUnit: "par m²", duration: "2 jours", popular: true },
      { id: "pe3", name: "Peinture 3 couches (premium)", desc: "Sous-couche + 2 couches de finition", priceFrom: 2000, priceUnit: "par m²", duration: "3 jours" },
      { id: "pe4", name: "Rebouchage fissures / trous", desc: "Enduit de rebouchage et ponçage", priceFrom: 500, priceUnit: "par m²", duration: "1 jour" },
      { id: "pe5", name: "Application d'enduit de lissage", desc: "Enduit de finition pour mur parfaitement lisse", priceFrom: 1200, priceUnit: "par m²", duration: "2 jours" },
      { id: "pe6", name: "Préparation des murs", desc: "Nettoyage, décapage, ponçage avant peinture", priceFrom: 600, priceUnit: "par m²", duration: "1 jour" },
      { id: "pe7", name: "Peinture extérieure façade", desc: "Façade, murs extérieurs, anti-humidité", priceFrom: 1800, priceUnit: "par m²", duration: "selon surface", popular: true },
    ]
  },
  {
    id: 4, name: "Carrelage", icon: Hammer, col: "#aadf3a",
    img: "https://images.unsplash.com/photo-1574359411659-15573a27fd0c?w=600&h=400&fit=crop&auto=format",
    artisans: 38, avgPrice: "20 000", desc: "Pose de carrelages, pavés, faïences et revêtements de sol.",
    sub: [
      { id: "ca1", name: "Pose de carreaux de sol", desc: "Chape, colle, joints — sol neuf", priceFrom: 4000, priceUnit: "par m²", duration: "selon surface", popular: true },
      { id: "ca2", name: "Pose de faïence murale", desc: "Salle de bain, cuisine — murs carrelés", priceFrom: 5000, priceUnit: "par m²", duration: "selon surface" },
      { id: "ca3", name: "Pose de pavés extérieurs", desc: "Terrasse, cour, allée — pavés autobloquants", priceFrom: 6000, priceUnit: "par m²", duration: "selon surface", popular: true },
      { id: "ca4", name: "Réfection joints carrelage", desc: "Remplacement et nettoyage des joints anciens", priceFrom: 2000, priceUnit: "par m²", duration: "selon surface" },
      { id: "ca5", name: "Remplacement carreaux cassés", desc: "Dépose et repose de carreaux endommagés", priceFrom: 3000, priceUnit: "par carreau", duration: "demi-journée" },
    ]
  },
  {
    id: 5, name: "Climatisation", icon: Wind, col: "#6db916",
    img: "https://images.unsplash.com/photo-1660330589693-99889d60181e?w=600&h=400&fit=crop&auto=format",
    artisans: 28, avgPrice: "25 000", desc: "Installation, maintenance et dépannage de climatiseurs.",
    sub: [
      { id: "cl1", name: "Installer un climatiseur split", desc: "Pose unité intérieure + extérieure, câblage", priceFrom: 40000, priceUnit: "installation", duration: "demi-journée", popular: true },
      { id: "cl2", name: "Entretien / nettoyage clim", desc: "Nettoyage filtres, vérification gaz, test", priceFrom: 12000, priceUnit: "unité", duration: "1–2h", popular: true },
      { id: "cl3", name: "Recharge gaz frigorigène", desc: "Détection fuite et recharge R32 ou R410A", priceFrom: 25000, priceUnit: "intervention", duration: "1–3h" },
      { id: "cl4", name: "Dépannage climatiseur", desc: "Diagnostic panne et réparation", priceFrom: 15000, priceUnit: "intervention", duration: "1–4h" },
      { id: "cl5", name: "Déplacement d'une unité clim", desc: "Démontage et réinstallation à nouvel emplacement", priceFrom: 30000, priceUnit: "intervention", duration: "demi-journée" },
    ]
  },
  {
    id: 6, name: "Menuiserie", icon: Hammer, col: "#386e69",
    img: "https://images.unsplash.com/photo-1687422810663-c316494f725a?w=600&h=400&fit=crop&auto=format",
    artisans: 42, avgPrice: "20 000", desc: "Fabrication sur mesure, installation et réparation de menuiseries.",
    sub: [
      { id: "m1", name: "Installer une porte intérieure", desc: "Fourniture ou pose d'une porte existante", priceFrom: 25000, priceUnit: "unité", duration: "demi-journée", popular: true },
      { id: "m2", name: "Fabriquer un meuble sur mesure", desc: "Bibliothèque, armoire, dressing, plan de travail", priceFrom: 60000, priceUnit: "projet", duration: "selon projet" },
      { id: "m3", name: "Réparer un meuble abîmé", desc: "Charnières, tiroirs, structure — réparation", priceFrom: 8000, priceUnit: "intervention", duration: "1–4h" },
      { id: "m4", name: "Poser un parquet / plancher", desc: "Parquet massif, stratifié ou bambou", priceFrom: 8000, priceUnit: "par m²", duration: "selon surface" },
      { id: "m5", name: "Installer une cuisine équipée", desc: "Montage et fixation d'éléments de cuisine", priceFrom: 100000, priceUnit: "projet", duration: "1–3 jours", popular: true },
    ]
  },
  {
    id: 7, name: "Maçonnerie", icon: Wrench, col: "#386f21",
    img: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600&h=400&fit=crop&auto=format",
    artisans: 55, avgPrice: "22 000", desc: "Gros œuvre, ravalement, crépissage et travaux de construction.",
    sub: [
      { id: "ma1", name: "Crépissage / ravalement façade", desc: "Enduit ciment, finition lissée ou tyrolienne", priceFrom: 3000, priceUnit: "par m²", duration: "selon surface", popular: true },
      { id: "ma2", name: "Construction d'un mur en parpaings", desc: "Fondation, élévation et crépissage", priceFrom: 15000, priceUnit: "par m²", duration: "selon surface" },
      { id: "ma3", name: "Réaliser une chape béton", desc: "Chape lissée pour pose de carrelage", priceFrom: 4000, priceUnit: "par m²", duration: "2–3 jours" },
      { id: "ma4", name: "Boucher une fissure / crevasse", desc: "Injection, mortier et finition", priceFrom: 5000, priceUnit: "intervention", duration: "demi-journée" },
      { id: "ma5", name: "Casser un mur non-porteur", desc: "Démolition, évacuation gravats", priceFrom: 20000, priceUnit: "par mur", duration: "1 journée" },
    ]
  },
  {
    id: 8, name: "Jardinage", icon: Trees, col: "#aadf3a",
    img: "https://images.unsplash.com/photo-1613844044163-1ad2f2d0b152?w=600&h=400&fit=crop&auto=format",
    artisans: 35, avgPrice: "10 000", desc: "Entretien d'espaces verts, plantation et aménagement extérieur.",
    sub: [
      { id: "j1", name: "Tonte de pelouse", desc: "Tonte, bordures et ramassage", priceFrom: 8000, priceUnit: "séance", duration: "1–3h", popular: true },
      { id: "j2", name: "Taille de haies et arbustes", desc: "Taille et évacuation des déchets verts", priceFrom: 10000, priceUnit: "séance", duration: "2–4h" },
      { id: "j3", name: "Débroussaillage terrain", desc: "Nettoyage de terrain envahi", priceFrom: 15000, priceUnit: "intervention", duration: "selon surface" },
      { id: "j4", name: "Création espace vert", desc: "Conception, plantation, gazon", priceFrom: 50000, priceUnit: "projet", duration: "selon projet" },
      { id: "j5", name: "Arrosage automatique", desc: "Installation d'un système d'arrosage", priceFrom: 80000, priceUnit: "installation", duration: "1–3 jours" },
    ]
  },
  {
    id: 9, name: "Nettoyage", icon: Wrench, col: "#386f21",
    img: "https://images.unsplash.com/photo-1646980241033-cd7abda2ee88?w=600&h=400&fit=crop&auto=format",
    artisans: 89, avgPrice: "8 000", desc: "Ménage, nettoyage après travaux, vitres et nettoyage spécialisé.",
    sub: [
      { id: "n1", name: "Ménage régulier", desc: "Nettoyage complet domicile ou bureau", priceFrom: 8000, priceUnit: "séance", duration: "2–4h", popular: true },
      { id: "n2", name: "Nettoyage après travaux", desc: "Élimination poussières, résidus, finitions", priceFrom: 15000, priceUnit: "intervention", duration: "demi-journée", popular: true },
      { id: "n3", name: "Nettoyage de vitres", desc: "Lavage intérieur et extérieur", priceFrom: 500, priceUnit: "par m²", duration: "selon surface" },
      { id: "n4", name: "Nettoyage de canapés / sièges", desc: "Shampooing et extraction à sec", priceFrom: 5000, priceUnit: "par siège", duration: "1–2h" },
      { id: "n5", name: "Grand ménage saisonnier", desc: "Nettoyage complet en profondeur", priceFrom: 30000, priceUnit: "journée", duration: "1 journée" },
    ]
  },
  {
    id: 10, name: "Serrurerie", icon: Lock, col: "#e2e221",
    img: "https://images.unsplash.com/photo-1660330590022-9f4ff56b63f6?w=600&h=400&fit=crop&auto=format",
    artisans: 31, avgPrice: "14 000", desc: "Ouverture, remplacement et sécurisation de serrures et accès.",
    sub: [
      { id: "se1", name: "Ouverture de porte claquée", desc: "Ouverture sans dégât en urgence", priceFrom: 15000, priceUnit: "intervention", duration: "< 1h", popular: true },
      { id: "se2", name: "Changer une serrure", desc: "Remplacement cylindre ou serrure complète", priceFrom: 12000, priceUnit: "unité", duration: "1–2h", popular: true },
      { id: "se3", name: "Installer une serrure multipoints", desc: "Pose de serrure haute sécurité 3 ou 5 points", priceFrom: 35000, priceUnit: "installation", duration: "2–4h" },
      { id: "se4", name: "Installer un digicode / interphone", desc: "Systèmes d'accès électroniques", priceFrom: 25000, priceUnit: "installation", duration: "demi-journée" },
      { id: "se5", name: "Duplicate de clés", desc: "Copie de clés plates, sécurisées ou mécaniques", priceFrom: 2000, priceUnit: "par clé", duration: "< 30 min" },
    ]
  },
  {
    id: 11, name: "Informatique", icon: Smartphone, col: "#386e69",
    img: "https://images.unsplash.com/photo-1588702547923-7093a6c3ba33?w=600&h=400&fit=crop&auto=format",
    artisans: 44, avgPrice: "15 000", desc: "Dépannage, installation, réseau et maintenance informatique.",
    sub: [
      { id: "i1", name: "Réparer un ordinateur", desc: "Diagnostic et réparation panne matérielle ou logicielle", priceFrom: 10000, priceUnit: "intervention", duration: "1–4h", popular: true },
      { id: "i2", name: "Installer / configurer Windows", desc: "Réinstallation système d'exploitation", priceFrom: 15000, priceUnit: "ordinateur", duration: "2–4h" },
      { id: "i3", name: "Configurer un réseau WiFi", desc: "Box, routeur, répéteur, sécurisation", priceFrom: 12000, priceUnit: "installation", duration: "1–3h", popular: true },
      { id: "i4", name: "Récupérer des données", desc: "Récupération sur disque dur ou clé USB", priceFrom: 20000, priceUnit: "intervention", duration: "2–8h" },
      { id: "i5", name: "Supprimer virus / malware", desc: "Nettoyage et sécurisation du PC", priceFrom: 8000, priceUnit: "intervention", duration: "1–3h" },
    ]
  },
  {
    id: 12, name: "Déménagement", icon: Truck, col: "#6db916",
    img: "https://images.unsplash.com/photo-1729006186028-defa9bb2bbcb?w=600&h=400&fit=crop&auto=format",
    artisans: 23, avgPrice: "35 000", desc: "Transport de meubles, emballage et déménagement complet.",
    sub: [
      { id: "de1", name: "Transport de meubles", desc: "Véhicule utilitaire + manutentionnaires", priceFrom: 25000, priceUnit: "demi-journée", duration: "demi-journée", popular: true },
      { id: "de2", name: "Déménagement studio", desc: "Emballage, transport, déballage", priceFrom: 50000, priceUnit: "déménagement", duration: "1 journée", popular: true },
      { id: "de3", name: "Déménagement appartement", desc: "F2, F3, F4 — devis sur mesure", priceFrom: 120000, priceUnit: "déménagement", duration: "1–2 jours" },
      { id: "de4", name: "Montage / démontage meubles", desc: "Armoires, lits, bibliothèques IKEA etc.", priceFrom: 8000, priceUnit: "meuble", duration: "selon quantité" },
    ]
  },
];

export const AYA_RESPONSES: [RegExp, string][] = [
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

export const AYA_QUICK = [
  "Comment trouver un artisan ?",
  "Les artisans sont-ils vérifiés ?",
  "Comment fonctionne le paiement ?",
  "Accéder aux espaces démo",
];
