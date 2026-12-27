# StockShop : rapport de projet

**Établissement :** École Polytechnique de Sousse
**Enseignant :** Dr. Abdelweheb GUEDDES
**Dépôt :** https://github.com/BennjimaTakwa/stockshop

## 1. Problème et objectif

Une petite entreprise qui suit son stock et ses commandes à la main risque les erreurs de quantité et perd l'historique des ventes. StockShop centralise le catalogue, les fournisseurs et les commandes, et met le stock à jour à chaque commande.

## 2. Architecture

```mermaid
flowchart LR
  A[React sur Vercel] -->|Axios, JSON, Bearer token| B[Express sur Render]
  B -->|Mongoose| C[(MongoDB Atlas)]
```

Le schéma montre l'hébergement cible. Le frontend ne contacte jamais la base directement. Dans le backend, une requête suit toujours le même chemin : route, middlewares, controller, modèle, réponse.

## 3. Modèles et relations

```mermaid
erDiagram
  USER ||--|| PROFILE : possede
  USER ||--o{ ORDER : passe
  PRODUCT }o--o{ SUPPLIER : "est fourni par"
  ORDER }o--|{ PRODUCT : contient
```

| Modèle | Rôle |
|---|---|
| `User` | Compte, mot de passe hashé et rôle |
| `Profile` | Téléphone et adresse d'un utilisateur |
| `Supplier` | Fournisseur |
| `Product` | Article, prix, stock et fournisseurs |
| `Order` | Commande d'un utilisateur, articles et statut |

- **One-to-One :** `Profile.user` référence `User` avec un index unique.
- **One-to-Many :** chaque `Order` référence un seul `User`, qui peut avoir plusieurs commandes.
- **Many-to-Many :** `Product.suppliers` est un tableau d'ObjectId avec `ref: "Supplier"`, affiché grâce à `.populate()`.
- **Articles d'une commande :** `Order.items` est un tableau de sous-documents, car chaque article a une quantité et un prix.

## 4. Choix principaux

- **Prix figé :** le nom et le prix sont copiés dans la commande. L'historique reste exact si le produit change ou disparaît.
- **Stock sûr :** la vérification et la diminution du stock se font dans une seule opération MongoDB. Deux clients ne peuvent pas acheter le même dernier article.
- **Prix calculé par le backend :** le client envoie les identifiants, les quantités et le prix affiché. Ce prix sert seulement à refuser la commande s'il a changé ; le prix enregistré vient toujours de la base.
- **Suppression contrôlée :** un fournisseur lié à un produit ne peut pas être supprimé.

## 5. Sécurité

- Mots de passe hashés avec bcrypt et jamais renvoyés par l'API.
- Token JWT valable un jour, vérifié par le middleware `protect`.
- Rôle vérifié côté serveur par `adminOnly`.
- Rôle ignoré à l'inscription ; l'administrateur est créé par un script.
- Secrets placés dans des variables d'environnement, hors de Git.

**Limites connues :** le token est stocké dans `localStorage`, donc lisible en cas de faille XSS. Une commande n'utilise pas de transaction MongoDB : si le serveur s'arrête au milieu de sa création, un stock peut rester diminué.

## 6. Captures

| Catalogue | Panier |
|---|---|
| ![Catalogue](screenshots/catalogue.png) | ![Panier](screenshots/panier.png) |

| Mes commandes | Profil |
|---|---|
| ![Mes commandes](screenshots/mes-commandes.png) | ![Profil](screenshots/profil.png) |

| Admin : produits | Admin : commandes |
|---|---|
| ![Produits](screenshots/admin-produits.png) | ![Commandes](screenshots/admin-commandes.png) |

| Admin : fournisseurs | Erreur de connexion |
|---|---|
| ![Fournisseurs](screenshots/admin-fournisseurs.png) | ![Erreur](screenshots/login-error.png) |

## 7. Déploiement

| Service | Adresse |
|---|---|
| Frontend (Vercel) | À compléter après le déploiement |
| Backend (Render) | À compléter après le déploiement |
