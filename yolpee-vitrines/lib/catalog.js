'use strict';
// Catalogue des 1000 sites de démonstration Yolpee.
// Tout est généré de façon déterministe : mêmes entrées, mêmes 1000 sites à chaque démarrage.
// Les entreprises sont fictives. Les numéros utilisent la tranche 02 61 91 xx xx, réservée par l'ARCEP à la fiction.

const CATS = {
  batiment: 'Bâtiment et dépannage',
  exterieur: 'Jardin et extérieur',
  bouche: 'Commerces de bouche',
  resto: 'Restaurants et cafés',
  beaute: 'Beauté et bien-être',
  sante: 'Santé et accompagnement',
  services: 'Services aux particuliers',
  loisirs: 'Tourisme et loisirs',
};

// t : gabarits adaptés ; a : action principale (call, devis, rdv, resa, commande)
// s : services [titre, description] ; p : produits ou prestations [nom, prix] ; w : mots pour le nom
// h : accroches ({v} = ville)
const M = [
  { id: 'plombier', n: 'Plombier chauffagiste', c: 'batiment', t: ['telephone', 'classique', 'carte'], a: 'call', w: ['Plomberie', 'Dépannage'],
    h: ['Fuite, chauffe-eau, chaudière : un plombier du coin à {v}', 'Votre plombier chauffagiste à {v} et alentours'],
    s: [['Dépannage plomberie', 'Fuites, WC bouchés, robinetterie, recherche de fuite.'], ['Salle de bain', 'Douche à l’italienne, adaptation seniors, du devis au dernier joint.'], ['Chaudière et entretien', 'Entretien annuel, attestation, remplacement.'], ['Pompe à chaleur', 'Étude, pose et suivi, aide au dossier de primes.']] },
  { id: 'electricien', n: 'Électricien', c: 'batiment', t: ['telephone', 'classique', 'carte'], a: 'call', w: ['Élec', 'Électricité'],
    h: ['Une installation électrique sûre, à {v} et autour', 'Dépannage et rénovation électrique à {v}'],
    s: [['Dépannage', 'Coupure, disjoncteur qui saute, prise qui chauffe.'], ['Rénovation', 'Remise aux normes NF C 15-100, pièce par pièce.'], ['Tableau électrique', 'Tableau neuf, différentiels 30 mA, repérage.'], ['Borne de recharge', 'Recharge à domicile, étude de puissance comprise.']] },
  { id: 'couvreur', n: 'Couvreur', c: 'batiment', t: ['classique', 'portfolio', 'carte'], a: 'devis', w: ['Couverture', 'Toitures'],
    h: ['Ardoise, zinc et charpente : votre toit entre de bonnes mains à {v}', 'Couvreur à {v}, de la fuite à la réfection complète'],
    s: [['Réfection de toiture', 'Ardoise naturelle, tuile, bac acier.'], ['Zinguerie', 'Gouttières, chéneaux, noues, descentes.'], ['Démoussage', 'Nettoyage et traitement hydrofuge.'], ['Urgence fuite', 'Bâchage et réparation après tempête.']] },
  { id: 'menuisier', n: 'Menuisier', c: 'batiment', t: ['portfolio', 'editorial', 'classique'], a: 'devis', w: ['Menuiserie', 'Atelier'],
    h: ['Du bois travaillé sur mesure à {v}', 'Fenêtres, escaliers et agencements fabriqués à {v}'],
    s: [['Fenêtres et portes', 'Bois, alu ou PVC, pose en rénovation.'], ['Escaliers', 'Dessinés et fabriqués à l’atelier.'], ['Agencement', 'Placards, dressings, bibliothèques.'], ['Terrasses bois', 'Pin traité, douglas ou bois exotique.']] },
  { id: 'macon', n: 'Maçon', c: 'batiment', t: ['classique', 'portfolio', 'carte'], a: 'devis', w: ['Maçonnerie', 'Bâti'],
    h: ['Maçonnerie traditionnelle et rénovation de pierre à {v}', 'Extensions, murs et dallages à {v}'],
    s: [['Rénovation de pierre', 'Rejointoiement à la chaux, ouvertures, linteaux.'], ['Extension', 'Agrandissement de maison, des fondations au toit.'], ['Dalles et terrasses', 'Béton, pavés, murets.'], ['Assainissement', 'Raccordement et mise en conformité.']] },
  { id: 'peintre', n: 'Peintre en bâtiment', c: 'batiment', t: ['portfolio', 'classique', 'editorial'], a: 'devis', w: ['Peinture', 'Couleurs'],
    h: ['Des murs nets et des couleurs qui durent à {v}', 'Peinture intérieure et ravalement à {v}'],
    s: [['Peinture intérieure', 'Préparation soignée, finitions mates ou satinées.'], ['Ravalement', 'Façades, enduits, peintures minérales.'], ['Papier peint', 'Pose de papiers peints et toiles.'], ['Boiseries', 'Volets, portails, lasures.']] },
  { id: 'carreleur', n: 'Carreleur', c: 'batiment', t: ['portfolio', 'classique'], a: 'devis', w: ['Carrelage', 'Sols'],
    h: ['Carrelage et faïence posés au millimètre à {v}', 'Sols et salles de bain carrelés à {v}'],
    s: [['Carrelage de sol', 'Grands formats, imitation parquet, tomettes.'], ['Faïence murale', 'Cuisines, salles de bain, crédences.'], ['Douche à l’italienne', 'Étanchéité sous carrelage soignée.'], ['Terrasses', 'Carrelage extérieur sur plots ou chape.']] },
  { id: 'serrurier', n: 'Serrurier', c: 'batiment', t: ['telephone', 'classique'], a: 'call', w: ['Serrurerie', 'Clés'],
    h: ['Porte claquée, serrure cassée : un serrurier à {v}', 'Ouverture de porte et sécurisation à {v}'],
    s: [['Ouverture de porte', 'Sans casse dans la plupart des cas.'], ['Changement de serrure', 'Cylindres de sécurité, serrures 3 points.'], ['Blindage', 'Portes blindées et cornières anti-pince.'], ['Double de clés', 'Clés plates, sécurisées et badges.']] },
  { id: 'charpentier', n: 'Charpentier', c: 'batiment', t: ['portfolio', 'editorial', 'classique'], a: 'devis', w: ['Charpente', 'Ossature'],
    h: ['Charpentes et ossatures bois taillées à {v}', 'Le bois de structure, de l’atelier au chantier, à {v}'],
    s: [['Charpente traditionnelle', 'Taille et levage, chêne ou douglas.'], ['Ossature bois', 'Extensions et maisons à ossature bois.'], ['Traitement', 'Diagnostic et traitement des bois.'], ['Carports et abris', 'Sur mesure, en kit ou posés.']] },
  { id: 'plaquiste', n: 'Plaquiste et isolation', c: 'batiment', t: ['classique', 'carte'], a: 'devis', w: ['Isolation', 'Cloisons'],
    h: ['Isolation et cloisons pour une maison plus confortable à {v}', 'Plâtrerie et isolation à {v}'],
    s: [['Isolation des combles', 'Soufflage ou rouleaux, combles perdus ou aménagés.'], ['Cloisons', 'Redistribution des pièces, portes à galandage.'], ['Faux plafonds', 'Plafonds suspendus et spots intégrés.'], ['Isolation des murs', 'Par l’intérieur, avec pare-vapeur.']] },
  { id: 'vitrier', n: 'Vitrier', c: 'batiment', t: ['telephone', 'classique'], a: 'call', w: ['Miroiterie', 'Vitrerie'],
    h: ['Vitre cassée ? Remplacement rapide à {v}', 'Vitrerie et miroiterie sur mesure à {v}'],
    s: [['Remplacement de vitrage', 'Simple ou double vitrage, sur place.'], ['Miroirs sur mesure', 'Découpe, façonnage et pose.'], ['Crédences en verre', 'Verre laqué, couleur au choix.'], ['Urgence', 'Mise en sécurité après effraction.']] },
  { id: 'chauffagiste', n: 'Chauffagiste', c: 'batiment', t: ['classique', 'telephone', 'carte'], a: 'devis', w: ['Chauffage', 'Thermique'],
    h: ['Un chauffage efficace et bien réglé à {v}', 'Poêles, pompes à chaleur et chaudières à {v}'],
    s: [['Pompe à chaleur', 'Air-eau ou air-air, dimensionnée sur votre maison.'], ['Poêle à bois et granulés', 'Pose, tubage et ramonage.'], ['Chaudière', 'Remplacement et entretien annuel.'], ['Plancher chauffant', 'Basse température, confort homogène.']] },
  { id: 'paysagiste', n: 'Paysagiste', c: 'exterieur', t: ['portfolio', 'editorial', 'classique'], a: 'devis', w: ['Jardins', 'Paysages'],
    h: ['Des jardins qui vivent avec le climat breton, à {v}', 'Création et entretien de jardins à {v}'],
    s: [['Création de jardin', 'Plan, plantations, allées et massifs.'], ['Entretien', 'Tonte, taille, désherbage, contrats à l’année.'], ['Clôtures et haies', 'Haies bocagères, clôtures bois.'], ['Terrasses', 'Bois, pierre ou dallage.']] },
  { id: 'elagueur', n: 'Élagueur', c: 'exterieur', t: ['classique', 'telephone', 'portfolio'], a: 'devis', w: ['Élagage', 'Arbres'],
    h: ['Élagage et abattage en sécurité à {v}', 'Vos arbres entre de bonnes mains à {v}'],
    s: [['Élagage', 'Taille douce, respect de l’arbre.'], ['Abattage', 'Démontage par rétention en zone difficile.'], ['Dessouchage', 'Rognage de souches.'], ['Après tempête', 'Intervention rapide, arbres tombés.']] },
  { id: 'pisciniste', n: 'Pisciniste', c: 'exterieur', t: ['portfolio', 'classique'], a: 'devis', w: ['Piscines', 'Bassins'],
    h: ['Piscines et spas installés à {v}', 'Construction et entretien de piscines à {v}'],
    s: [['Construction', 'Piscines maçonnées ou coques.'], ['Rénovation', 'Liner, margelles, filtration.'], ['Entretien', 'Ouverture, hivernage, contrats.'], ['Spas', 'Installation et maintenance.']] },
  { id: 'terrassier', n: 'Terrassier', c: 'exterieur', t: ['classique', 'carte'], a: 'devis', w: ['Terrassement', 'TP'],
    h: ['Terrassement et assainissement à {v}', 'Mini-pelle et travaux de terrain à {v}'],
    s: [['Terrassement', 'Fondations, plateformes, viabilisation.'], ['Assainissement', 'Fosses, micro-stations, épandage.'], ['Allées et cours', 'Empierrement, enrobé, bicouche.'], ['Drainage', 'Drains, puisards, gestion des eaux.']] },
  { id: 'boulangerie', n: 'Boulangerie', c: 'bouche', t: ['boutique', 'editorial', 'classique'], a: 'commande', w: ['Fournil', 'Boulangerie'],
    h: ['Pain au levain cuit chaque matin à {v}', 'La boulangerie de {v}, du pain et des kouign-amann'],
    s: [['Pains au levain', 'Farines bio de meuniers bretons.'], ['Viennoiseries', 'Pur beurre, faites maison.'], ['Pâtisseries', 'Far, kouign-amann, tartes de saison.'], ['Commandes', 'Pièces montées et grosses commandes.']],
    p: [['Pain de campagne au levain', '4,20 €'], ['Baguette tradition', '1,30 €'], ['Kouign-amann individuel', '2,60 €'], ['Far breton (part)', '2,40 €'], ['Croissant pur beurre', '1,20 €'], ['Pain complet aux graines', '3,90 €']] },
  { id: 'patisserie', n: 'Pâtisserie', c: 'bouche', t: ['boutique', 'editorial'], a: 'commande', w: ['Pâtisserie', 'Maison'],
    h: ['Pâtisseries fines et gâteaux de fête à {v}', 'Des gâteaux faits maison à {v}'],
    s: [['Entremets', 'Gâteaux de fête sur commande.'], ['Macarons', 'Parfums de saison.'], ['Gâteaux bretons', 'Pur beurre salé.'], ['Mariages', 'Pièces montées et wedding cakes.']],
    p: [['Gâteau breton (6 parts)', '14,00 €'], ['Tarte aux fraises (4 parts)', '16,00 €'], ['Boîte de 12 macarons', '15,50 €'], ['Paris-brest individuel', '4,80 €'], ['Éclair au chocolat', '3,40 €'], ['Entremets du moment (6 parts)', '24,00 €']] },
  { id: 'boucherie', n: 'Boucherie charcuterie', c: 'bouche', t: ['boutique', 'classique'], a: 'commande', w: ['Boucherie', 'Maison'],
    h: ['Viande d’élevages voisins et charcuterie maison à {v}', 'Votre boucher à {v}'],
    s: [['Viandes locales', 'Bœuf, porc et volailles d’élevages voisins.'], ['Charcuterie maison', 'Pâtés, andouille, saucisses.'], ['Traiteur', 'Plats cuisinés chaque jour.'], ['Barbecue', 'Colis et brochettes sur commande.']],
    p: [['Entrecôte (le kg)', '32,00 €'], ['Saucisses fermières (le kg)', '13,90 €'], ['Pâté de campagne (le kg)', '18,50 €'], ['Rôti de porc (le kg)', '15,90 €'], ['Poulet fermier (pièce)', '16,00 €'], ['Colis barbecue 4 personnes', '35,00 €']] },
  { id: 'fromagerie', n: 'Fromagerie', c: 'bouche', t: ['boutique', 'editorial'], a: 'commande', w: ['Fromagerie', 'Crèmerie'],
    h: ['Fromages affinés et producteurs fermiers à {v}', 'La crèmerie de {v}'],
    s: [['Fromages fermiers', 'Lait cru, producteurs bretons et d’ailleurs.'], ['Affinage', 'Caves d’affinage maison.'], ['Plateaux', 'Plateaux de fromages sur commande.'], ['Beurre et crème', 'Beurre de baratte au sel de Guérande.']],
    p: [['Tomme fermière (le kg)', '26,00 €'], ['Comté 18 mois (le kg)', '29,90 €'], ['Beurre de baratte (250 g)', '4,60 €'], ['Plateau 6 personnes', '38,00 €'], ['Fromage de chèvre frais', '3,20 €'], ['Raclette (le kg)', '22,00 €']] },
  { id: 'poissonnerie', n: 'Poissonnerie', c: 'bouche', t: ['boutique', 'classique'], a: 'commande', w: ['Marée', 'Poissonnerie'],
    h: ['Poisson de criée et fruits de mer à {v}', 'Le poisson du jour à {v}'],
    s: [['Pêche du jour', 'Arrivages des criées de Bretagne.'], ['Fruits de mer', 'Huîtres, coquillages, crustacés.'], ['Plateaux', 'Plateaux de fruits de mer sur commande.'], ['Traiteur de la mer', 'Soupes, rillettes, plats cuisinés.']],
    p: [['Huîtres creuses n°3 (douzaine)', '9,50 €'], ['Filet de lieu jaune (le kg)', '28,00 €'], ['Moules de bouchot (le kg)', '5,90 €'], ['Plateau 2 personnes', '58,00 €'], ['Soupe de poisson (1 L)', '7,80 €'], ['Coquilles Saint-Jacques (le kg)', '24,00 €']] },
  { id: 'caviste', n: 'Caviste', c: 'bouche', t: ['boutique', 'editorial'], a: 'commande', w: ['Cave', 'Vins'],
    h: ['Vins, cidres et bières choisis à {v}', 'La cave de {v}'],
    s: [['Vins', 'Petits domaines, vins nature et classiques.'], ['Cidres et chouchens', 'Producteurs bretons.'], ['Bières locales', 'Brasseries artisanales du coin.'], ['Dégustations', 'Soirées à thème chaque mois.']],
    p: [['Cidre brut fermier (75 cl)', '5,50 €'], ['Muscadet sur lie', '9,90 €'], ['Bière blonde artisanale (33 cl)', '3,20 €'], ['Chouchen (75 cl)', '14,50 €'], ['Coffret découverte 3 vins', '39,00 €'], ['Whisky breton (70 cl)', '45,00 €']] },
  { id: 'epicerie', n: 'Épicerie fine', c: 'bouche', t: ['boutique', 'editorial', 'classique'], a: 'commande', w: ['Épicerie', 'Comptoir'],
    h: ['Produits locaux et épicerie fine à {v}', 'Le comptoir des bons produits à {v}'],
    s: [['Produits locaux', 'Conserves, biscuits, caramels.'], ['Vrac', 'Légumineuses, céréales, épices.'], ['Paniers garnis', 'Composés à la demande.'], ['Retrait en boutique', 'Commandez, on prépare.']],
    p: [['Caramel au beurre salé (pot)', '6,90 €'], ['Galettes pur beurre (boîte)', '5,40 €'], ['Rillettes de sardines', '4,80 €'], ['Panier garni découverte', '35,00 €'], ['Miel de bruyère', '8,50 €'], ['Sel de Guérande (1 kg)', '3,90 €']] },
  { id: 'chocolatier', n: 'Chocolatier', c: 'bouche', t: ['boutique', 'editorial'], a: 'commande', w: ['Chocolaterie', 'Cacao'],
    h: ['Chocolats fabriqués à la main à {v}', 'Le chocolatier de {v}'],
    s: [['Bonbons de chocolat', 'Ganaches et pralinés maison.'], ['Tablettes', 'Grands crus et tablettes garnies.'], ['Fêtes', 'Pâques, Noël, moulages.'], ['Entreprises', 'Coffrets cadeaux personnalisés.']],
    p: [['Ballotin 250 g', '19,00 €'], ['Tablette noir 70 %', '5,50 €'], ['Caramels au beurre salé (200 g)', '8,90 €'], ['Pâte à tartiner maison', '7,50 €'], ['Coffret 16 bonbons', '16,00 €'], ['Mendiants (sachet)', '6,80 €']] },
  { id: 'restaurant', n: 'Restaurant', c: 'resto', t: ['menu', 'editorial', 'carte'], a: 'resa', w: ['Restaurant', 'Table'],
    h: ['Une cuisine de saison avec les produits du coin, à {v}', 'Le restaurant de {v}'],
    s: [['Menu du midi', 'Entrée, plat, dessert, en semaine.'], ['Carte du soir', 'Produits de saison, cuisine maison.'], ['Groupes', 'Repas de famille et d’entreprise.'], ['Terrasse', 'Aux beaux jours.']],
    p: [['Menu du midi', '16,50 €'], ['Pavé de lieu, beurre blanc', '19,00 €'], ['Cochon fermier confit', '18,00 €'], ['Risotto de saison', '16,00 €'], ['Far breton maison', '6,50 €'], ['Café gourmand', '8,00 €']] },
  { id: 'creperie', n: 'Crêperie', c: 'resto', t: ['menu', 'editorial', 'carte'], a: 'resa', w: ['Crêperie', 'Ty Krampouezh'],
    h: ['Galettes de blé noir et crêpes à {v}', 'La crêperie de {v}, billig et cidre fermier'],
    s: [['Galettes', 'Blé noir de Bretagne, garnitures maison.'], ['Crêpes', 'Froment, caramel au beurre salé.'], ['Cidre', 'Cidres fermiers à la bolée.'], ['À emporter', 'Galettes et crêpes à emporter.']],
    p: [['Complète (jambon, œuf, fromage)', '9,50 €'], ['Andouille et oignons confits', '11,00 €'], ['Saint-Jacques et poireaux', '15,50 €'], ['Beurre sucre', '3,50 €'], ['Caramel au beurre salé maison', '5,50 €'], ['Bolée de cidre fermier', '3,00 €']] },
  { id: 'pizzeria', n: 'Pizzeria', c: 'resto', t: ['menu', 'carte'], a: 'commande', w: ['Pizzeria', 'Pizza'],
    h: ['Pizzas au feu de bois à {v}, sur place ou à emporter', 'La pizzeria de {v}'],
    s: [['Pizzas au feu de bois', 'Pâte maturée 48 h.'], ['À emporter', 'Commande par téléphone.'], ['Desserts maison', 'Tiramisu et panna cotta.'], ['Soirées', 'Privatisation possible.']],
    p: [['Margherita', '10,00 €'], ['Reine', '12,50 €'], ['Quatre fromages', '13,50 €'], ['Bretonne (andouille, pommes)', '14,00 €'], ['Calzone', '13,00 €'], ['Tiramisu maison', '6,00 €']] },
  { id: 'bar', n: 'Bar café', c: 'resto', t: ['menu', 'editorial'], a: 'resa', w: ['Café', 'Bar'],
    h: ['Le café du bourg à {v}, concerts le vendredi', 'Un comptoir, une terrasse et des bières locales à {v}'],
    s: [['Bières locales', 'Pression de brasseries bretonnes.'], ['Concerts', 'Musique live le vendredi soir.'], ['Petite restauration', 'Planches et tartines.'], ['Jeux', 'Fléchettes, jeux de société.']],
    p: [['Café', '1,80 €'], ['Demi pression', '3,00 €'], ['Bière artisanale (pinte)', '6,50 €'], ['Cidre (bolée)', '3,00 €'], ['Planche mixte', '14,00 €'], ['Chocolat chaud', '3,20 €']] },
  { id: 'foodtruck', n: 'Food truck', c: 'resto', t: ['menu', 'carte'], a: 'commande', w: ['Truck', 'Cuisine roulante'],
    h: ['Le food truck qui tourne autour de {v}', 'Cuisine de rue maison, de marché en marché autour de {v}'],
    s: [['Planning de la semaine', 'Marchés et soirées du coin.'], ['Burgers maison', 'Pain artisanal, viande locale.'], ['Événements', 'Mariages, fêtes, entreprises.'], ['Commande', 'Par téléphone, prêt à l’heure.']],
    p: [['Burger classique', '11,00 €'], ['Burger végétarien', '11,00 €'], ['Frites maison', '3,50 €'], ['Galette-saucisse', '4,50 €'], ['Menu complet', '15,00 €'], ['Boisson', '2,50 €']] },
  { id: 'traiteur', n: 'Traiteur', c: 'resto', t: ['menu', 'editorial', 'classique'], a: 'devis', w: ['Traiteur', 'Réceptions'],
    h: ['Traiteur pour mariages et fêtes autour de {v}', 'Des réceptions réussies, de 10 à 300 personnes, autour de {v}'],
    s: [['Mariages', 'Cocktail, repas, service compris.'], ['Entreprises', 'Plateaux repas et buffets.'], ['Fêtes de famille', 'Menus clés en main.'], ['Cochon grillé', 'À la broche, sur place.']],
    p: [['Cocktail 10 pièces / personne', '14,00 €'], ['Buffet campagnard / personne', '18,00 €'], ['Menu mariage / personne', '52,00 €'], ['Plateau repas', '16,50 €'], ['Cochon grillé (30 pers.)', '420,00 €'], ['Pièce montée / personne', '4,50 €']] },
  { id: 'coiffeur', n: 'Salon de coiffure', c: 'beaute', t: ['rdv', 'editorial', 'portfolio'], a: 'rdv', w: ['Coiffure', 'Salon'],
    h: ['Coupes, couleurs et soins à {v}', 'Le salon de coiffure de {v}, réservez en ligne'],
    s: [['Coupe femme', 'Shampoing, coupe, brushing.'], ['Coupe homme', 'Coupe et finitions.'], ['Couleur', 'Coloration, balayage, mèches.'], ['Soins', 'Soins profonds et rituels.']],
    p: [['Coupe femme (45 min)', '38,00 €'], ['Coupe homme (30 min)', '22,00 €'], ['Coupe enfant (20 min)', '15,00 €'], ['Couleur (1 h)', '52,00 €'], ['Balayage (2 h)', '85,00 €'], ['Brushing (30 min)', '25,00 €']] },
  { id: 'barbier', n: 'Barbier', c: 'beaute', t: ['rdv', 'editorial'], a: 'rdv', w: ['Barbier', 'Barber'],
    h: ['Coupe et barbe à l’ancienne à {v}', 'Le barbier de {v}'],
    s: [['Coupe', 'Dégradés et coupes classiques.'], ['Barbe', 'Taille, contours, serviette chaude.'], ['Rasage', 'Rasage traditionnel au coupe-chou.'], ['Soins', 'Huiles et baumes.']],
    p: [['Coupe (30 min)', '20,00 €'], ['Barbe (20 min)', '15,00 €'], ['Coupe et barbe (45 min)', '32,00 €'], ['Rasage traditionnel (30 min)', '25,00 €'], ['Coupe enfant (20 min)', '14,00 €'], ['Soin visage (20 min)', '18,00 €']] },
  { id: 'esthetique', n: 'Institut de beauté', c: 'beaute', t: ['rdv', 'editorial', 'portfolio'], a: 'rdv', w: ['Institut', 'Beauté'],
    h: ['Soins du visage et du corps à {v}', 'Votre institut de beauté à {v}'],
    s: [['Soins du visage', 'Nettoyage, hydratation, éclat.'], ['Épilations', 'Cire tiède et orientale.'], ['Massages', 'Relaxants, aux huiles chaudes.'], ['Beauté des mains', 'Manucure et vernis semi-permanent.']],
    p: [['Soin visage éclat (1 h)', '55,00 €'], ['Épilation jambes complètes', '30,00 €'], ['Massage relaxant (1 h)', '60,00 €'], ['Manucure (45 min)', '28,00 €'], ['Vernis semi-permanent', '32,00 €'], ['Beauté des pieds (45 min)', '35,00 €']] },
  { id: 'onglerie', n: 'Prothésiste ongulaire', c: 'beaute', t: ['rdv', 'portfolio'], a: 'rdv', w: ['Nails', 'Ongles'],
    h: ['Ongles en gel et nail art à {v}', 'Des mains soignées à {v}'],
    s: [['Pose gel', 'Capsules ou chablon.'], ['Remplissage', 'Toutes les 3 à 4 semaines.'], ['Semi-permanent', 'Tenue jusqu’à 3 semaines.'], ['Nail art', 'Décors sur mesure.']],
    p: [['Pose gel complète (1 h 30)', '50,00 €'], ['Remplissage (1 h)', '38,00 €'], ['Semi-permanent mains', '30,00 €'], ['Dépose', '15,00 €'], ['Nail art (par ongle)', '2,00 €'], ['Semi-permanent pieds', '32,00 €']] },
  { id: 'tatoueur', n: 'Salon de tatouage', c: 'beaute', t: ['portfolio', 'rdv', 'editorial'], a: 'rdv', w: ['Ink', 'Tattoo'],
    h: ['Tatouages sur mesure à {v}', 'Un salon de tatouage à {v}, dessins originaux'],
    s: [['Projets sur mesure', 'Dessin original après rendez-vous.'], ['Flash', 'Motifs disponibles le jour même.'], ['Recouvrement', 'Cover de tatouages anciens.'], ['Hygiène', 'Matériel stérile et à usage unique.']],
    p: [['Rendez-vous projet (30 min)', 'Gratuit'], ['Petit flash', 'dès 60 €'], ['Séance demi-journée', '200,00 €'], ['Séance journée', '380,00 €'], ['Retouche', 'Offerte'], ['Recouvrement', 'Sur devis']] },
  { id: 'osteopathe', n: 'Ostéopathe', c: 'sante', t: ['rdv', 'classique', 'editorial'], a: 'rdv', w: ['Cabinet', 'Ostéopathie'],
    h: ['Cabinet d’ostéopathie à {v}', 'Ostéopathe à {v}, adultes, enfants et sportifs'],
    s: [['Adultes', 'Douleurs de dos, de cou, articulaires.'], ['Nourrissons et enfants', 'Approche douce et adaptée.'], ['Sportifs', 'Prévention et récupération.'], ['Femmes enceintes', 'Accompagnement pendant la grossesse.']],
    p: [['Consultation adulte (45 min)', '60,00 €'], ['Consultation enfant (30 min)', '50,00 €'], ['Nourrisson (30 min)', '50,00 €'], ['Sportif (45 min)', '60,00 €'], ['Femme enceinte (45 min)', '60,00 €'], ['Domicile (45 min)', '75,00 €']] },
  { id: 'kine', n: 'Masseur-kinésithérapeute', c: 'sante', t: ['rdv', 'classique'], a: 'rdv', w: ['Cabinet', 'Kiné'],
    h: ['Cabinet de kinésithérapie à {v}', 'Rééducation et suivi à {v}'],
    s: [['Rééducation', 'Après opération ou blessure.'], ['Kiné du sport', 'Reprise et prévention.'], ['Respiratoire', 'Adultes et enfants.'], ['À domicile', 'Pour les personnes peu mobiles.']],
    p: [['Séance au cabinet (30 min)', 'Conventionné'], ['Bilan initial', 'Conventionné'], ['Séance à domicile', 'Conventionné'], ['Kiné respiratoire', 'Conventionné'], ['Drainage lymphatique', 'Conventionné'], ['Rééducation périnéale', 'Conventionné']] },
  { id: 'sophrologue', n: 'Sophrologue', c: 'sante', t: ['rdv', 'editorial'], a: 'rdv', w: ['Sophrologie', 'Cabinet'],
    h: ['Sophrologie pour mieux gérer le stress à {v}', 'Séances de sophrologie à {v} et en visio'],
    s: [['Stress et anxiété', 'Retrouver du calme au quotidien.'], ['Sommeil', 'Mieux dormir, durablement.'], ['Préparation aux examens', 'Concentration et confiance.'], ['Groupes', 'Séances collectives.']],
    p: [['Séance individuelle (1 h)', '55,00 €'], ['Séance enfant (45 min)', '45,00 €'], ['Forfait 5 séances', '250,00 €'], ['Séance en visio (1 h)', '50,00 €'], ['Séance de groupe', '15,00 €'], ['Premier échange (15 min)', 'Gratuit']] },
  { id: 'dieteticien', n: 'Diététicienne', c: 'sante', t: ['rdv', 'classique', 'editorial'], a: 'rdv', w: ['Cabinet', 'Nutrition'],
    h: ['Diététicienne à {v}, une alimentation qui vous ressemble', 'Un suivi nutritionnel bienveillant à {v}'],
    s: [['Bilan nutritionnel', 'Habitudes, objectifs, plan d’action.'], ['Suivi', 'Rendez-vous réguliers et ajustements.'], ['Sport', 'Nutrition du sportif.'], ['Ateliers', 'Ateliers cuisine et collectifs.']],
    p: [['Bilan initial (1 h)', '50,00 €'], ['Suivi (30 min)', '35,00 €'], ['Forfait 3 mois', '150,00 €'], ['Consultation en visio', '35,00 €'], ['Atelier cuisine', '25,00 €'], ['Bilan sportif (1 h)', '55,00 €']] },
  { id: 'garage', n: 'Garage automobile', c: 'services', t: ['classique', 'telephone', 'carte'], a: 'rdv', w: ['Garage', 'Auto'],
    h: ['Entretien et réparation toutes marques à {v}', 'Le garage de {v}'],
    s: [['Entretien', 'Vidange, révision, plaquettes.'], ['Diagnostic', 'Valise électronique toutes marques.'], ['Pneus', 'Montage, équilibrage, géométrie.'], ['Carrosserie', 'Petits chocs et pare-brise.']] },
  { id: 'taxi', n: 'Taxi', c: 'services', t: ['telephone', 'classique'], a: 'call', w: ['Taxi', 'Transports'],
    h: ['Taxi à {v}, 7 jours sur 7', 'Votre taxi à {v} : gares, aéroports, hôpitaux'],
    s: [['Transport médical', 'Taxi conventionné sur prescription.'], ['Gares et aéroports', 'Brest, Quimper, Rennes, Lorient.'], ['Longues distances', 'Sur réservation.'], ['Colis urgents', 'Transport de plis.']] },
  { id: 'autoecole', n: 'Auto-école', c: 'services', t: ['classique', 'carte', 'editorial'], a: 'rdv', w: ['Auto-école', 'Conduite'],
    h: ['Permis B, conduite accompagnée et code à {v}', 'Passez votre permis à {v}'],
    s: [['Permis B', 'Formule 20 heures et sur mesure.'], ['Conduite accompagnée', 'Dès 15 ans.'], ['Code', 'En salle et en ligne.'], ['Boîte automatique', 'Formation en 13 heures.']] },
  { id: 'photographe', n: 'Photographe', c: 'services', t: ['portfolio', 'editorial'], a: 'devis', w: ['Studio', 'Photographie'],
    h: ['Photographe de mariage et de famille autour de {v}', 'Des photos qui racontent vos histoires, autour de {v}'],
    s: [['Mariages', 'Reportage de la préparation à la soirée.'], ['Famille', 'Séances en extérieur ou à la maison.'], ['Entreprises', 'Portraits et photos de produits.'], ['Tirages', 'Albums et tirages d’art.']] },
  { id: 'fleuriste', n: 'Fleuriste', c: 'services', t: ['boutique', 'portfolio', 'editorial'], a: 'commande', w: ['Fleurs', 'Atelier floral'],
    h: ['Fleurs de saison et bouquets à {v}', 'L’atelier floral de {v}'],
    s: [['Bouquets', 'Composés devant vous.'], ['Mariages', 'Décoration florale complète.'], ['Deuil', 'Couronnes et compositions.'], ['Plantes', 'Plantes d’intérieur et de jardin.']],
    p: [['Bouquet de saison', 'dès 25 €'], ['Composition en coupe', 'dès 35 €'], ['Orchidée', '29,00 €'], ['Couronne de deuil', 'dès 90 €'], ['Bouquet de mariée', 'dès 80 €'], ['Abonnement hebdomadaire', '22,00 €']] },
  { id: 'toiletteur', n: 'Toiletteur', c: 'services', t: ['rdv', 'portfolio'], a: 'rdv', w: ['Toilettage', 'Pattes'],
    h: ['Toilettage chiens et chats à {v}', 'Un toilettage doux pour votre animal à {v}'],
    s: [['Bain et séchage', 'Produits adaptés à chaque pelage.'], ['Coupe', 'Ciseaux et tondeuse.'], ['Épilation', 'Pour les races à poil dur.'], ['Chats', 'Toilettage félin sur rendez-vous.']],
    p: [['Petit chien, bain et coupe', '40,00 €'], ['Chien moyen, bain et coupe', '55,00 €'], ['Grand chien, bain et coupe', '70,00 €'], ['Coupe des griffes', '10,00 €'], ['Chat, toilettage complet', '60,00 €'], ['Épilation (1 h)', '50,00 €']] },
  { id: 'informatique', n: 'Dépannage informatique', c: 'services', t: ['telephone', 'classique', 'carte'], a: 'call', w: ['Info Services', 'Informatique'],
    h: ['Ordinateur lent, virus, imprimante : dépannage à {v}', 'Dépannage informatique à domicile à {v}'],
    s: [['Dépannage', 'À domicile ou à l’atelier.'], ['Installation', 'Ordinateur, box, imprimante.'], ['Récupération de données', 'Disques et clés USB.'], ['Formation', 'Prise en main pas à pas.']] },
  { id: 'immobilier', n: 'Agence immobilière', c: 'services', t: ['editorial', 'carte', 'classique'], a: 'rdv', w: ['Immobilier', 'Immo'],
    h: ['Achat, vente et estimation à {v}', 'L’agence immobilière de {v}'],
    s: [['Estimation', 'Gratuite et argumentée.'], ['Vente', 'Photos, visites, accompagnement.'], ['Location', 'Gestion locative.'], ['Achat', 'Recherche selon vos critères.']] },
  { id: 'architecte', n: 'Architecte', c: 'services', t: ['editorial', 'portfolio'], a: 'rdv', w: ['Atelier', 'Architecture'],
    h: ['Architecture et rénovation de bâti ancien autour de {v}', 'Un atelier d’architecture à {v}'],
    s: [['Maisons neuves', 'Conception et suivi de chantier.'], ['Rénovation', 'Longères, maisons de bourg.'], ['Permis de construire', 'Dossiers et démarches.'], ['Extensions', 'Agrandissements contemporains.']] },
  { id: 'gite', n: 'Gîte', c: 'loisirs', t: ['editorial', 'portfolio', 'carte'], a: 'resa', w: ['Gîte', 'Ty'],
    h: ['Un gîte au calme près de {v}', 'Séjours en pleine nature autour de {v}'],
    s: [['Le gîte', '6 personnes, 3 chambres, jardin clos.'], ['Équipements', 'Wi-Fi, poêle à bois, linge fourni.'], ['Autour', 'Randonnées, rivières, chemins creux.'], ['Tarifs', 'À la semaine ou en week-end.']] },
  { id: 'chambrehote', n: 'Chambres d’hôtes', c: 'loisirs', t: ['editorial', 'portfolio'], a: 'resa', w: ['Chambres d’hôtes', 'Maison'],
    h: ['Chambres d’hôtes et petit-déjeuner maison à {v}', 'Une maison d’hôtes à {v}'],
    s: [['Chambres', 'Quatre chambres avec salle d’eau.'], ['Petit-déjeuner', 'Produits locaux et confitures maison.'], ['Table d’hôtes', 'Sur réservation le soir.'], ['Jardin', 'Grand jardin et terrasse.']] },
  { id: 'camping', n: 'Camping', c: 'loisirs', t: ['carte', 'editorial', 'portfolio'], a: 'resa', w: ['Camping', 'Camp'],
    h: ['Camping nature au bord de l’eau près de {v}', 'Le camping de {v}'],
    s: [['Emplacements', 'Tentes, caravanes, camping-cars.'], ['Locations', 'Mobil-homes et cabanes.'], ['Activités', 'Canoë, vélo, pêche.'], ['Services', 'Snack, laverie, Wi-Fi.']] },
  { id: 'coach', n: 'Coach sportif', c: 'loisirs', t: ['rdv', 'editorial', 'classique'], a: 'rdv', w: ['Coaching', 'Forme'],
    h: ['Coaching sportif à domicile et en extérieur à {v}', 'Retrouver la forme à {v}, à votre rythme'],
    s: [['Coaching individuel', 'Programme sur mesure.'], ['Petits groupes', 'Séances à 4 personnes maximum.'], ['Remise en forme', 'Reprise douce.'], ['Préparation physique', 'Trail, course à pied.']],
    p: [['Séance individuelle (1 h)', '45,00 €'], ['Carte 10 séances', '400,00 €'], ['Séance en petit groupe', '15,00 €'], ['Bilan forme', '35,00 €'], ['Séance en visio', '30,00 €'], ['Programme sur 3 mois', '290,00 €']] },
  { id: 'musique', n: 'École de musique', c: 'loisirs', t: ['editorial', 'rdv', 'classique'], a: 'rdv', w: ['École de musique', 'Musique'],
    h: ['Cours de musique pour tous les âges à {v}', 'Apprendre la musique à {v}'],
    s: [['Instruments', 'Piano, guitare, violon, batterie.'], ['Musique bretonne', 'Bombarde, biniou, accordéon.'], ['Éveil musical', 'Dès 4 ans.'], ['Ensembles', 'Jouer ensemble, du bagad au rock.']],
    p: [['Cours individuel (30 min)', '22,00 €'], ['Trimestre enfant', '180,00 €'], ['Éveil musical (trimestre)', '90,00 €'], ['Atelier d’ensemble', '60,00 €'], ['Location d’instrument (mois)', '15,00 €'], ['Cours d’essai', 'Gratuit']] },
  { id: 'librairie', n: 'Librairie', c: 'loisirs', t: ['boutique', 'editorial'], a: 'commande', w: ['Librairie', 'Livres'],
    h: ['Une librairie indépendante à {v}', 'Romans, BD et livres bretons à {v}'],
    s: [['Conseils de lecture', 'Coups de cœur de l’équipe.'], ['Régionalisme', 'Histoire et culture bretonnes.'], ['Jeunesse', 'Albums, romans, BD.'], ['Commandes', 'Tout livre en 48 h.']],
    p: [['Roman de la rentrée', '22,00 €'], ['Bande dessinée', '15,95 €'], ['Album jeunesse', '13,90 €'], ['Guide de randonnée', '14,50 €'], ['Carte cadeau', 'dès 15 €'], ['Livre de cuisine bretonne', '24,00 €']] },
];

const VILLES = [
  ['Carhaix-Plouguer', '29270'], ['Spézet', '29540'], ['Châteauneuf-du-Faou', '29520'], ['Gourin', '56110'], ['Rostrenen', '22110'],
  ['Huelgoat', '29690'], ['Callac', '22160'], ['Maël-Carhaix', '22340'], ['Pleyben', '29190'], ['Quimper', '29000'],
  ['Brest', '29200'], ['Morlaix', '29600'], ['Landerneau', '29800'], ['Concarneau', '29900'], ['Douarnenez', '29100'],
  ['Quimperlé', '29300'], ['Lorient', '56100'], ['Pontivy', '56300'], ['Vannes', '56000'], ['Guingamp', '22200'],
  ['Lannion', '22300'], ['Saint-Brieuc', '22000'], ['Loudéac', '22600'], ['Paimpol', '22500'], ['Rennes', '35000'],
  ['Fougères', '35300'], ['Dinan', '22100'], ['Landivisiau', '29400'], ['Châteaulin', '29150'], ['Crozon', '29160'],
  ['Pont-l’Abbé', '29120'], ['Scaër', '29390'], ['Le Faouët', '56320'], ['Plouay', '56240'], ['Auray', '56400'],
  ['Ploërmel', '56800'], ['Redon', '35600'], ['Vitré', '35500'], ['Lamballe', '22400'], ['Saint-Malo', '35400'],
];

const BRETON = ['Ar Mor', 'Ty Glaz', 'Kreiz Breizh', 'Avel', 'Menez', 'Brug', 'Gwenn', 'Steredenn', 'Heol', 'Koad', 'Lann', 'Enez', 'Douar',
  'Mor Braz', 'Ar Stêr', 'Penn ar Bed', 'Kerlann', 'Ty Nevez', 'Ar Gwez', 'Glazig', 'Aval', 'Ti Koz', 'Ar Vro', 'Bihan', 'Kastell', 'Ar Maen',
  'Hent Glas', 'Kerzu', 'Gwalarn', 'Morgan', 'Argoat', 'Arvor', 'Ys', 'Brocéliande', 'Ker Avel', 'Ar Pont', 'Lagad', 'Ti Ruz', 'Goued', 'Dour Glas'];
const PRENOMS = ['Yann', 'Gwenaëlle', 'Erwan', 'Maïwenn', 'Loïc', 'Nolwenn', 'Ronan', 'Soazig', 'Tanguy', 'Anaïg', 'Goulven', 'Katell', 'Corentin', 'Morgane', 'Gaël', 'Enora'];
const LIEUX = ['Port', 'Bourg', 'Canal', 'Moulin', 'Vallon', 'Pont', 'Marché', 'Lavoir'];

const PALETTES = [
  { id: 'ocean', bg: '#F4F8FB', ink: '#10233F', pri: '#0E5FA8', acc: '#F2B134', dark: '#0B1E36' },
  { id: 'lande', bg: '#F6F3EE', ink: '#2B2A26', pri: '#6B3FA0', acc: '#E0A43A', dark: '#231A33' },
  { id: 'granit', bg: '#F2F3F4', ink: '#1E2327', pri: '#3D4B57', acc: '#D9822B', dark: '#15191C' },
  { id: 'foret', bg: '#F3F6F1', ink: '#1C2B1F', pri: '#2F6B3B', acc: '#D8B24A', dark: '#14231A' },
  { id: 'sable', bg: '#FBF6EC', ink: '#30261B', pri: '#B5562D', acc: '#2E7D7A', dark: '#2A1E14' },
  { id: 'nuit', bg: '#EEF0F8', ink: '#141A33', pri: '#3446C2', acc: '#F25F4C', dark: '#0E1330' },
  { id: 'cidre', bg: '#FFF8EE', ink: '#3A2412', pri: '#C2410C', acc: '#15803D', dark: '#2C1A0C' },
  { id: 'algue', bg: '#EFF7F5', ink: '#12302B', pri: '#0F766E', acc: '#E9A23B', dark: '#0B241F' },
  { id: 'ardoise', bg: '#F1F4F8', ink: '#1F2A37', pri: '#334E68', acc: '#E35D6A', dark: '#102A43' },
  { id: 'bruyere', bg: '#FBF4F7', ink: '#33162A', pri: '#9D2B6B', acc: '#2B7A9D', dark: '#2A1023' },
  { id: 'phare', bg: '#FFFFFF', ink: '#14161A', pri: '#C21F1F', acc: '#003049', dark: '#11151A' },
  { id: 'galet', bg: '#F5F5F0', ink: '#26261F', pri: '#5C6B3C', acc: '#C9733F', dark: '#1F2117' },
];
const FONTS = [
  { id: 'archivo', css: 'Archivo:wght@400;600;800', head: "'Archivo', sans-serif", body: "'Archivo', sans-serif" },
  { id: 'fraunces', css: 'Fraunces:opsz,wght@9..144,600;9..144,800&family=Karla:wght@400;600', head: "'Fraunces', serif", body: "'Karla', sans-serif" },
  { id: 'sora', css: 'Sora:wght@600;800&family=Hanken+Grotesk:wght@400;600', head: "'Sora', sans-serif", body: "'Hanken Grotesk', sans-serif" },
  { id: 'playfair', css: 'Playfair+Display:wght@700;900&family=Source+Sans+3:wght@400;600', head: "'Playfair Display', serif", body: "'Source Sans 3', sans-serif" },
  { id: 'bricolage', css: 'Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;600', head: "'Bricolage Grotesque', sans-serif", body: "'Figtree', sans-serif" },
  { id: 'barlow', css: 'Barlow+Condensed:wght@600;800&family=Barlow:wght@400;600', head: "'Barlow Condensed', sans-serif", body: "'Barlow', sans-serif" },
  { id: 'dmserif', css: 'DM+Serif+Display&family=DM+Sans:wght@400;600', head: "'DM Serif Display', serif", body: "'DM Sans', sans-serif" },
  { id: 'outfit', css: 'Outfit:wght@400;600;800', head: "'Outfit', sans-serif", body: "'Outfit', sans-serif" },
];
const STYLES = {
  classique: 'Classique', telephone: 'Appel direct', editorial: 'Éditorial', carte: 'Local', menu: 'Carte et menu',
  portfolio: 'Réalisations', rdv: 'Prise de rendez-vous', boutique: 'Boutique',
};

// générateur pseudo-aléatoire déterministe (mulberry32)
function rng(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
function slugify(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const TOTAL = 1000; // 54 métiers, 18 ou 19 sites chacun, 1000 au total
function build() {
  const list = [];
  const used = new Set();
  const rngs = M.map((m, mi) => rng(1000 + mi * 7919));
  for (let k = 0; list.length < TOTAL; k++) {
    for (let mi = 0; mi < M.length && list.length < TOTAL; mi++) {
      const m = M[mi], r = rngs[mi];
      let ville, nom, slug, guard = 0;
      do {
        ville = VILLES[(k * 7 + mi * 3 + guard) % VILLES.length];
        const b = pick(r, BRETON);
        const mode = Math.floor(r() * 4);
        if (mode === 0) nom = `${pick(r, m.w)} ${b}`;
        else if (mode === 1) nom = `${b} ${m.w[0]}`;
        else if (mode === 2) nom = `${pick(r, m.w)} ${pick(r, PRENOMS)}`;
        else nom = `${pick(r, m.w)} du ${pick(r, LIEUX)}`;
        slug = slugify(`${m.id}-${nom}-${ville[0]}`);
        guard++;
      } while (used.has(slug) && guard < 60);
      if (used.has(slug)) slug = `${slug}-${k}`;
      used.add(slug);
      const style = m.t[k % m.t.length];
      list.push({
        slug, nom, metier: m.id, metierNom: m.n, cat: m.c, catNom: CATS[m.c], ville: ville[0], cp: ville[1], style, styleNom: STYLES[style],
        palette: PALETTES[(k + mi * 5) % PALETTES.length], font: FONTS[(k * 3 + mi) % FONTS.length],
        accroche: m.h[k % m.h.length].replace('{v}', ville[0]),
        action: m.a, services: m.s, produits: m.p || null,
        annees: 3 + Math.floor(r() * 25), seed: Math.floor(r() * 1e9),
        prenom: pick(r, PRENOMS), mi, k,
      });
    }
  }
  list.sort((a, b) => a.mi - b.mi || a.k - b.k);
  list.forEach((s, i) => {
    s.n = i + 1;
    s.tel = `02 61 91 ${String(Math.floor(s.n / 100)).padStart(2, '0')} ${String(s.n % 100).padStart(2, '0')}`;
  });
  return list;
}

const SITES = build();
const BY_SLUG = new Map(SITES.map(s => [s.slug, s]));

module.exports = { SITES, BY_SLUG, METIERS: M, CATS, STYLES, VILLES, slugify, rng };
