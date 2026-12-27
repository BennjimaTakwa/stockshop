# StockShop

Application MERN de gestion de produits, de fournisseurs et de commandes.

- Un **visiteur** consulte le catalogue et crée un compte.
- Un **utilisateur** remplit un panier, commande, suit ou annule ses commandes et gère son profil.
- Un **administrateur** gère les produits, les fournisseurs et le statut des commandes.

## Technologies

| Partie | Outils |
|---|---|
| Backend | Node.js, Express 5, Mongoose, bcrypt, jsonwebtoken |
| Frontend | React (Vite), React Router, Context API, Axios |
| Hébergement prévu | MongoDB Atlas M0, Render, Vercel |

## Structure

```
backend/
  models/        les cinq schémas Mongoose
  controllers/   la logique de chaque requête
  routes/        URL vers controller
  middlewares/   authentification, rôles, erreurs
  scripts/       création de l'administrateur, données de démonstration
frontend/src/
  api/           instance Axios et interceptors
  context/       session et panier
  components/    barre de navigation, routes protégées
  pages/         pages utilisateur et admin
docs/            rapport, checklist et captures
```

## Installation

Prérequis : Node.js 22.12 ou plus récent et une base MongoDB (Atlas ou locale).

### Backend

```powershell
cd backend
npm install
copy .env.example .env
```

Compléter `backend/.env` :

| Variable | Rôle |
|---|---|
| `PORT` | Port de l'API en local |
| `MONGO_URI` | Adresse de la base |
| `JWT_SECRET` | Clé longue et aléatoire qui signe les tokens |
| `CLIENT_URL` | Adresse du frontend autorisée par CORS, sans `/` final |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Utilisées par `create-admin` |

Générer une clé JWT :

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

```powershell
npm run create-admin
npm run seed
npm run dev
```

### Frontend

Dans un deuxième terminal :

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Ouvrir http://localhost:5173.

## API

| Méthode | URL | Accès |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Connecté |
| GET, PUT | `/api/profile` | Connecté |
| GET | `/api/products`, `/api/products/:id` | Public |
| POST | `/api/products` | Admin |
| PUT, DELETE | `/api/products/:id` | Admin |
| GET, POST | `/api/suppliers` | Admin |
| GET, PUT, DELETE | `/api/suppliers/:id` | Admin |
| POST | `/api/orders` | Connecté |
| GET | `/api/orders/mine` | Connecté |
| PATCH | `/api/orders/:id/cancel` | Propriétaire de la commande |
| GET | `/api/orders` | Admin |
| PATCH | `/api/orders/:id/status` | Admin |

## Déploiement

1. **Atlas** : créer un cluster M0 et un utilisateur, puis autoriser `0.0.0.0/0` dans Network Access pour que Render puisse se connecter.
2. **Render** (Web Service) : Root Directory `backend`, Build Command `npm install`, Start Command `npm start`. Ajouter `MONGO_URI`, `JWT_SECRET` et `CLIENT_URL`.
3. **Vercel** : Root Directory `frontend`, preset Vite. Ajouter `VITE_API_URL` = `https://<service>.onrender.com/api`.
4. Mettre l'adresse Vercel dans `CLIENT_URL` sur Render, puis redéployer.
