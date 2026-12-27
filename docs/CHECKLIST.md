# Checklist des exigences

| Exigence | Fichier et élément | Test |
|---|---|---|
| Cinq modèles | `backend/models/` | Cinq appels à `mongoose.model` |
| One-to-One | `Profile.js`, champ `user` unique | `GET /api/profile` |
| One-to-Many | `Order.js`, champ `user` | `GET /api/orders/mine` |
| Many-to-Many | `Product.js`, champ `suppliers` | Créer un produit avec deux fournisseurs |
| `.populate()` | `productController.js`, `getProducts` | `GET /api/products` affiche les noms |
| Inscription | `authController.js`, `register` | 201 ; email existant : 409 |
| Connexion | `authController.js`, `login` | 200 ; mauvais mot de passe : 401 |
| bcrypt | `register` (`hash`), `login` (`compare`) | Le hash est visible dans Atlas, pas dans l'API |
| JWT | `authController.js`, `createToken` | La connexion renvoie un token |
| `protect` | `authMiddleware.js` | Sans token : 401 |
| Rôles | `authMiddleware.js`, `adminOnly` | User sur `/api/suppliers` : 403 |
| CRUD complet | `productController.js`, `supplierController.js` | Pages admin |
| Codes HTTP | `errorMiddleware.js` et controllers | 200, 201, 400, 401, 403, 404, 409 |
| `useState`, `useEffect` | `pages/Products.jsx` | Recherche et chargement du catalogue |
| Formulaires contrôlés | `Login.jsx`, `AdminProducts.jsx` | Saisie et envoi |
| Routing | `App.jsx`, `ProtectedRoute.jsx` | `/cart` sans session mène à `/login` |
| État global | `AuthContext.jsx`, `CartContext.jsx` | Compteur du panier dans la barre |
| Interceptors | `api/axios.js` | En-tête `Authorization` dans l'onglet Réseau |
| Session | `AuthContext.jsx`, `loadUser` | Actualiser la page garde la session |
| Rendu conditionnel | `Navbar.jsx` | Menus différents pour User et Admin |
| Variables d'environnement | `.env.example`, `.gitignore` | `git check-ignore -v backend/.env` |
| Atlas, Render, Vercel | `README.md`, section Déploiement | **À faire** |
| 80 % des techniques React du cours | Supports du cours | **À vérifier** |
