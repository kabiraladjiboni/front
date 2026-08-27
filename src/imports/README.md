# 🛠️ Bénin Artisans — API REST

**Plateforme de mise en relation clients & artisans — maintenance à domicile au Bénin.**

[![PHP](https://img.shields.io/badge/PHP-8.4-777bb4?logo=php)](https://php.net)
[![Laravel](https://img.shields.io/badge/Laravel-10-FF2D20?logo=laravel)](https://laravel.com)
[![Tests](https://img.shields.io/badge/Tests-194%20✅-22c55e)](https://laravel.com)
[![Swagger](https://img.shields.io/badge/Swagger-72%20endpoints-orange?logo=swagger)](http://localhost:8000/api/documentation)

---

## 🚀 Démarrage rapide

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# Configurer .env (DB_DATABASE, DB_USERNAME, DB_PASSWORD)
php artisan migrate --seed
php artisan l5-swagger:generate
php artisan serve
```

➡️ **http://localhost:8000** — Landing page
➡️ **http://localhost:8000/overview** — Parcours interactif
➡️ **http://localhost:8000/api/documentation** — Swagger UI

---

## 📦 Stack

| Technologie | Version |
|-------------|---------|
| Laravel | 10.50 |
| PHP | 8.4 |
| Base de données | MySQL |
| Auth | Sanctum (UUID tokens) |
| IDs | UUID v4 |
| Documentation | OpenAPI 3.0 (l5-swagger) |
| Frontend | Next.js (port 3000) |
| Tests | PHPUnit — 194 tests / 507 assertions |

---

## 📁 Architecture modulaire

```
app/Domain/
├── Auth/             Inscription OTP, connexion, reset password
├── User/             Profils, avatar, mot de passe
├── Category/         Catégories de services
├── Artisan/          Profils, services, certifications, portfolio
├── ServiceRequest/   Demandes, historique des statuts
├── Assignment/       Assignation agent → artisan
├── Quote/            Devis, validation, rejet
├── Payment/          Paiements et séquestre
├── Review/           Notation clients (1-5)
├── Evaluation/       Évaluation plateforme par agent
├── Message/          Messagerie temps réel
├── Blog/             Articles, commentaires, likes
├── Notification/     Notifications base de données
└── Dashboard/        Statistiques par rôle
```

---

## 📡 Référence complète des endpoints

### 🔐 Auth

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/v1/auth/register` | Inscription — envoie OTP par email *(3/h)* |
| `POST` | `/api/v1/auth/verify` | Vérifie le code OTP (6 chiffres, 10 min) |
| `POST` | `/api/v1/auth/login` | Connexion — renvoie un token *(5/min)* |
| `POST` | `/api/v1/auth/logout` | Révoque le token actuel |
| `GET` | `/api/v1/auth/me` | Profil de l'utilisateur connecté |
| `POST` | `/api/v1/auth/resend-code` | Renvoie un nouveau code OTP *(5/min)* |
| `POST` | `/api/v1/auth/forgot-password` | Demande de réinitialisation *(5/min)* |
| `POST` | `/api/v1/auth/reset-password` | Réinitialise le mot de passe |

### 👤 Utilisateurs

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/users` | Liste tous les utilisateurs (admin) |
| `GET` | `/api/v1/users/me` | Profil du connecté |
| `PUT` | `/api/v1/users/me` | Modifie son profil |
| `DELETE` | `/api/v1/users/me` | Supprime son compte |
| `POST` | `/api/v1/users/me/avatar` | Change l'avatar |
| `PUT` | `/api/v1/users/me/password` | Change le mot de passe |
| `GET` | `/api/v1/users/{user}` | Profil d'un utilisateur |
| `PUT` | `/api/v1/users/{user}/role` | Change le rôle (admin) |

### 📂 Catégories

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/categories` | Liste toutes les catégories |
| `POST` | `/api/v1/categories` | Crée une catégorie |
| `GET` | `/api/v1/categories/{category}` | Détail d'une catégorie |
| `PUT` | `/api/v1/categories/{category}` | Modifie une catégorie |
| `DELETE` | `/api/v1/categories/{category}` | Supprime une catégorie |

### 👷 Artisans

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/artisans` | Liste des artisans |
| `GET` | `/api/v1/artisans/me` | Profil artisan du connecté |
| `POST` | `/api/v1/artisans/profile` | Crée le profil artisan |
| `PUT` | `/api/v1/artisans/profile` | Modifie le profil artisan |
| `POST` | `/api/v1/artisans/profile/services` | Ajoute un service |
| `POST` | `/api/v1/artisans/profile/catalogue` | Ajoute au catalogue |
| `POST` | `/api/v1/artisans/profile/certifications` | Ajoute une certification |
| `GET` | `/api/v1/artisans/{artisan}` | Détail d'un artisan |
| `PUT` | `/api/v1/artisans/{artisan}/status` | Approuve/rejette (admin) |
| `GET` | `/api/v1/artisans/{artisan}/catalogue` | Catalogue de l'artisan |
| `GET` | `/api/v1/artisans/{artisan}/certifications` | Certifications |
| `GET` | `/api/v1/artisans/{artisan}/reviews` | Avis reçus |

#### Services

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/services` | Liste tous les services |
| `GET` | `/api/v1/services/{service}` | Détail d'un service |
| `PUT` | `/api/v1/services/{service}` | Modifie un service |
| `DELETE` | `/api/v1/services/{service}` | Supprime un service |

#### Catalogue & Certifications

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `DELETE` | `/api/v1/catalogue/{catalogueItem}` | Supprime un item du catalogue |
| `DELETE` | `/api/v1/certifications/{certification}` | Supprime une certification |

### 📋 Demandes de service

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/requests` | Liste des demandes |
| `POST` | `/api/v1/requests` | Crée une demande |
| `GET` | `/api/v1/requests/{request}` | Détail d'une demande |
| `GET` | `/api/v1/requests/{request}/history` | Historique des statuts |
| `POST` | `/api/v1/requests/{request}/attachments` | Ajoute une pièce jointe |

### 🤝 Assignations

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/v1/assignments` | Assigne un artisan (agent) |
| `GET` | `/api/v1/assignments/pending` | Assignations en attente |
| `GET` | `/api/v1/assignments/history` | Historique des assignations |
| `GET` | `/api/v1/assignments/{service_request}/available-artisans` | Artisans disponibles |
| `PUT` | `/api/v1/assignments/{service_request}/reassign` | Réassigne (agent) |

#### Côté Artisan

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/artisan/assignments` | Mes assignations |
| `POST` | `/api/v1/artisan/assignments/{assignment}/accept` | Accepte la mission |
| `POST` | `/api/v1/artisan/assignments/{assignment}/decline` | Refuse la mission |

### 💰 Devis

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/v1/quotes/{service_request}/submit` | Soumet un devis (artisan) |
| `GET` | `/api/v1/quotes/{quote}` | Détail d'un devis |
| `POST` | `/api/v1/quotes/{quote}/validate` | Valide le devis (client) |
| `POST` | `/api/v1/quotes/{quote}/reject` | Rejette le devis (client) |
| `GET` | `/api/v1/artisan/quotes` | Mes devis soumis (artisan) |
| `GET` | `/api/v1/client/quotes` | Mes devis reçus (client) |

#### Paiements & Déblocages

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/payouts/history` | Historique des déblocages |
| `POST` | `/api/v1/payouts/{quote}/labor` | Débloque main-d'œuvre |
| `POST` | `/api/v1/payouts/{quote}/materials` | Débloque matériaux |

### 💬 Messagerie

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/messages` | Liste les conversations |
| `POST` | `/api/v1/messages` | Envoie un message |
| `GET` | `/api/v1/messages/unread/count` | Nombre de messages non lus |
| `POST` | `/api/v1/messages/{message}/seen` | Marque comme lu |
| `GET` | `/api/v1/messages/{otherUser}` | Conversation avec un utilisateur |

### ⭐ Avis

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/v1/reviews/{service_request}` | Dépose un avis (client) |
| `GET` | `/api/v1/reviews/{review}` | Détail d'un avis |
| `PUT` | `/api/v1/reviews/{review}` | Modifie l'avis |
| `DELETE` | `/api/v1/reviews/{review}` | Supprime l'avis |

### 📊 Évaluations

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/evaluations/{artisan_profile}` | Évaluations d'un artisan |
| `POST` | `/api/v1/evaluations/{artisan_profile}` | Évalue un artisan (agent) |

### 📝 Blog

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/blog/posts` | Liste les articles |
| `POST` | `/api/v1/blog/posts` | Crée un article |
| `GET` | `/api/v1/blog/posts/{post}` | Détail d'un article |
| `PUT` | `/api/v1/blog/posts/{post}` | Modifie un article |
| `DELETE` | `/api/v1/blog/posts/{post}` | Supprime un article |
| `POST` | `/api/v1/blog/posts/{post}/comments` | Commente un article |
| `DELETE` | `/api/v1/blog/comments/{comment}` | Supprime un commentaire |
| `POST` | `/api/v1/blog/posts/{post}/like` | Like/unlike un article |

### 🔔 Notifications

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/notifications` | Liste mes notifications |
| `GET` | `/api/v1/notifications/unread/count` | Nombre de non lues |
| `POST` | `/api/v1/notifications/{notification}/read` | Marque comme lue |
| `POST` | `/api/v1/notifications/read-all` | Marque tout comme lu |

### 📈 Dashboard

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/dashboard/admin` | Statistiques admin |
| `GET` | `/api/v1/dashboard/agent` | Statistiques agent |
| `GET` | `/api/v1/dashboard/artisan` | Statistiques artisan |
| `GET` | `/api/v1/dashboard/client` | Statistiques client |

---

## 🔐 Authentification — Flux OTP

```
1. POST /auth/register      → 📧 Code 6 chiffres (valide 10 min)
2. POST /auth/verify        → ✅ Compte activé
3. POST /auth/login         → 🔑 Token Sanctum
```

- **403 EMAIL_NOT_VERIFIED** si `login` avant `verify`
- Token requis dans l'en-tête : `Authorization: Bearer {token}`

---

## 🧪 Tests

```bash
php artisan test                   # 194 tests · 507 assertions
php artisan test --testsuite=Feature
```

---

## 🌱 Données de démonstration

```bash
php artisan db:seed
```

| Type | Quantité |
|------|----------|
| Utilisateurs | 7 (admin, agent, 3 artisans, 2 clients) |
| Catégories | 8 (plomberie, électricité, jardinage, peinture, menuiserie, nettoyage, climatisation, maçonnerie) |
| Artisans | 3 profils approuvés, 9 services |
| Demandes | 3 en statut PENDING |
| Blog | 3 articles, 6 commentaires |

---

## ⚙️ Rate limiting

| Groupe | Limite |
|--------|--------|
| Login | 5 requêtes / minute |
| Register | 3 requêtes / heure |
| Resend code | 5 requêtes / minute |
| Forgot password | 5 requêtes / minute |
| API générale | 60 requêtes / minute |

---

## 🧹 Commandes utiles

```bash
php artisan serve                           # Lance le serveur
php artisan migrate                         # Migrations
php artisan migrate:fresh --seed            # Reset + seeds
php artisan l5-swagger:generate             # Génère la doc Swagger
php artisan route:list --path=api/v1        # Liste les routes API
php artisan tinker                          # Console interactive
```

---

<p align="center">
  <a href="http://localhost:8000">🌐 Landing</a> · 
  <a href="http://localhost:8000/overview">🎬 Parcours</a> · 
  <a href="http://localhost:8000/api/documentation">📖 Swagger</a>
</p>
