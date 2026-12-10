# Yolpee — atelier de sites vitrines

1000 modèles de sites vitrines, chacun ouvrable comme un vrai site, un catalogue pour les trier et un système de comptes. La charte est celle de yolpee.com : même logo, mêmes couleurs, même feuille de style.

Les entreprises des modèles sont **fictives**. Les numéros utilisent la tranche `02 61 91 xx xx`, réservée à la fiction. Les avis et les prix sont signalés comme des exemples.

## Ce qu'il y a dedans

- **1000 modèles** couvrant 54 métiers et 8 secteurs : bâtiment, jardin, commerces de bouche, restaurants, beauté, santé, services, tourisme. Ils utilisent 40 villes de Bretagne.
- **8 mises en page**, chacune avec son interaction de démonstration :

  | Mise en page | Démonstration |
  | --- | --- |
  | Classique | — |
  | Appel direct | tri des urgences |
  | Éditorial | — |
  | Local | carte de la zone et vérification de la commune |
  | Carte et menu | — |
  | Réalisations | — |
  | Prise de rendez-vous | choix du jour et de l'heure |
  | Boutique | panier click & collect |

- **12 palettes et 8 typographies.** Chaque modèle reçoit une combinaison différente.
- **Le catalogue** (`/exemples/`) se filtre par recherche, secteur, métier, mise en page et ville. Il se pagine et gère les favoris.
- **Les comptes** :
  - inscription, connexion et déconnexion ;
  - favoris synchronisés ; ceux enregistrés avant la connexion sont repris ;
  - demandes « Je veux ce site » et suivi des demandes ;
  - suppression du compte par l'utilisateur ;
  - page `/admin` pour voir les comptes et les demandes.

## Deux façons de l'utiliser

### 1. Ajouter les modèles au site actuel (le plus simple)

1. Double-cliquez sur `INSTALLER-YOLPEE.bat`.
2. L'installateur copie l'atelier dans `E:\yolpai\vitrines`.
3. Il cherche ensuite le dossier public du site actuel : celui qui contient `css\site.css` et `img\logo.svg`.
4. Il y ajoute le dossier `exemples\` (les 1000 modèles et le catalogue) et `css\vitrines.css`.
5. Redémarrez le site : le catalogue est sur `https://www.yolpee.com/exemples/`.

Le script **ne supprime rien**. Un ancien dossier `exemples` est renommé `exemples.avant-<date>`. Le journal se trouve dans `E:\yolpai\vitrines\installation.log`.

Dans ce mode, les pages sont de simples fichiers HTML :
- les favoris sont gardés dans le navigateur ;
- « Connexion » renvoie vers le compte existant (`/app/#/connexion`) ;
- « Je veux ce site » renvoie vers `/contact?modele=<modèle>`.

### 2. Lancer l'atelier complet, avec ses propres comptes

1. Installez Node.js 18 ou plus récent. Aucun `npm install` n'est nécessaire.
2. Double-cliquez sur `demarrer-vitrines.bat`, ou lancez `node server.js`.
3. Ouvrez `http://localhost:3100/exemples/`.
4. Pour avoir accès à `/admin`, écrivez votre adresse email dans un fichier `admin.txt`, à côté de `server.js`, puis relancez.

Pour le mettre en ligne derrière Cloudflare, ajoutez une route du tunnel vers `http://localhost:3100`, par exemple sur `vitrines.yolpee.com`.

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `PORT` | port d'écoute | `3100` |
| `HOST` | adresse d'écoute | `127.0.0.1` (pas visible du réseau local) |
| `YOLPEE_BASE` | préfixe si servi dans un sous-dossier, ex. `/vitrines` | vide |
| `YOLPEE_MAIN` | adresse du site principal pour les liens du menu | vide (même domaine) |
| `YOLPEE_ADMIN` | emails administrateurs, séparés par des virgules | lu dans `admin.txt` |
| `YOLPEE_DATA` | dossier des comptes | `data/` |

Les comptes sont dans `data/users.json` et les demandes dans `data/requests.json`. Sauvegardez ce dossier.

Côté sécurité :
- les mots de passe sont hachés avec scrypt ;
- la session tient dans un cookie signé, `HttpOnly` et `SameSite=Lax` ;
- les envois venant d'un autre site sont refusés ;
- les tentatives de connexion et d'inscription sont limitées ;
- les formulaires sont limités à 16 Ko.

## Commandes

```bash
node server.js                       # lance l'atelier
node scripts/export-static.js        # régénère les 1000 pages statiques dans static/
PORT=3100 node test/comptes.test.js  # teste le parcours de compte (serveur lancé)
```

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `lib/catalog.js` | les 54 métiers, les villes, les palettes ; génère les 1000 fiches de façon déterministe |
| `lib/demo.js` | affiche un modèle selon ses 8 mises en page |
| `lib/pages.js` | catalogue, pages de compte, administration |
| `lib/auth.js` | mots de passe, sessions, limitation des tentatives |
| `lib/store.js` | enregistrement des comptes et demandes (fichiers JSON, écriture atomique) |
| `server.js` | serveur HTTP sans dépendance, avec un cache des pages générées |
| `scripts/export-static.js` | version statique des 1000 pages |
| `INSTALLER-YOLPEE.bat` et `windows/installer.ps1` | installation dans `E:\yolpai` (copie uniquement) |
| `demarrer-vitrines.bat` | lancement de l'atelier sous Windows |
