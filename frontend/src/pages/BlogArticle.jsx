import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import DOMPurify from 'dompurify';
import StaticHeader from '../components/StaticHeader';
import SEOHead from '../components/SEOHead';
import ShareButtons from '../components/ShareButtons';
import NewsletterForm from '../components/NewsletterForm';
import BlogComments from '../components/BlogComments';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';
import './ResourcePages.css';
import './BlogArticle.css';

// Base de données des articles
export const blogArticles = [
  {
    id: 1,
    slug: 'economiser-500-euros-par-mois',
    title: 'Comment économiser 500€ par mois sans changer de style de vie',
    excerpt: 'Découvrez les stratégies éprouvées pour réduire vos dépenses quotidiennes tout en maintenant votre qualité de vie. Des astuces simples mais efficaces.',
    category: 'epargne',
    author: 'Marie Dupont',
    authorRole: 'Experte Finance Personnelle',
    authorBio: 'Marie accompagne les français dans leur gestion financière depuis 10 ans. Elle est l\'auteure de plusieurs guides sur l\'épargne.',
    date: '2 février 2026',
    readTime: '8 min',
    image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1200&h=600&fit=crop',
    tags: ['épargne', 'budget', 'astuces'],
    featured: true,
    content: `
## Introduction

Économiser 500€ par mois peut sembler un objectif ambitieux, mais avec les bonnes stratégies, c'est tout à fait réalisable sans bouleverser votre quotidien. Dans cet article, nous allons explorer des méthodes concrètes et éprouvées pour réduire vos dépenses de manière intelligente.

## 1. Analysez vos dépenses actuelles

La première étape cruciale est de comprendre où va votre argent. Utilisez BudgetPro pendant un mois pour tracker chaque dépense, même les plus petites.

**Ce que vous découvrirez probablement :**
- Des abonnements oubliés (streaming, applications, box...)
- Des achats impulsifs récurrents
- Des frais bancaires évitables

> 💡 **Astuce BudgetPro** : La catégorisation automatique vous permet d'identifier rapidement les postes de dépenses les plus importants.

## 2. La règle des 48 heures

Avant tout achat non essentiel supérieur à 30€, attendez 48 heures. Cette simple règle vous permettra d'éviter 60% des achats impulsifs selon les études.

**Comment l'appliquer :**
1. Notez l'envie d'achat dans votre téléphone
2. Attendez 48 heures
3. Si l'envie persiste, évaluez si c'est vraiment nécessaire
4. Si oui, cherchez la meilleure offre

## 3. Optimisez vos abonnements

Les français dépensent en moyenne 250€/mois en abonnements divers. Voici comment réduire cette facture :

| Type d'abonnement | Économie potentielle |
|-------------------|---------------------|
| Streaming (regroupement) | 30-50€/mois |
| Téléphone (forfait adapté) | 20-40€/mois |
| Assurances (comparaison) | 50-100€/mois |
| Box internet (négociation) | 10-20€/mois |

## 4. L'alimentation intelligente

L'alimentation représente souvent 20-30% du budget. Sans vous priver, vous pouvez économiser significativement :

**Stratégies efficaces :**
- Planifiez vos repas à la semaine
- Faites vos courses avec une liste (et respectez-la !)
- Privilégiez les produits de saison
- Cuisinez en batch le week-end

**Économie moyenne : 150-200€/mois**

## 5. Les transports repensés

Les déplacements sont un poste de dépense majeur. Quelques alternatives à considérer :

- **Covoiturage** : Divisez vos frais par 2 ou 3
- **Vélo électrique** : Amortissement en 6-12 mois
- **Télétravail** : Négociez 1-2 jours/semaine
- **Transport en commun** : Comparez avec votre voiture

## 6. L'énergie au quotidien

Avec la hausse des prix de l'énergie, ce poste mérite une attention particulière :

- Baissez le chauffage de 1°C (7% d'économie)
- Utilisez des multiprises avec interrupteur
- Privilégiez les heures creuses
- Comparez régulièrement les fournisseurs

## Conclusion

En appliquant ces 6 stratégies progressivement, vous pouvez facilement atteindre 500€ d'économies mensuelles. L'important est de commencer petit et d'automatiser vos bonnes habitudes.

**Récapitulatif des économies potentielles :**
- Abonnements : 100-150€
- Alimentation : 150-200€
- Transport : 100-150€
- Énergie : 50-100€

---

*Commencez dès aujourd'hui à tracker vos dépenses avec BudgetPro et identifiez vos premières économies !*
    `
  },
  {
    id: 2,
    slug: 'regle-50-30-20-guide-complet',
    title: 'La règle 50/30/20 : Guide complet pour gérer son budget',
    excerpt: 'Apprenez à appliquer cette méthode simple et efficace pour organiser vos finances personnelles et atteindre l\'équilibre financier.',
    category: 'budget',
    author: 'Thomas Martin',
    authorRole: 'Conseiller Financier',
    authorBio: 'Thomas est conseiller financier indépendant et aide les particuliers à optimiser leur budget depuis 8 ans.',
    date: '30 janvier 2026',
    readTime: '6 min',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&h=600&fit=crop',
    tags: ['budget', 'méthode', 'organisation'],
    content: `
## Qu'est-ce que la règle 50/30/20 ?

La règle 50/30/20 est une méthode de gestion budgétaire popularisée par Elizabeth Warren, sénatrice américaine et experte en faillite. Elle propose une répartition simple de vos revenus nets :

- **50%** pour les besoins essentiels
- **30%** pour les envies
- **20%** pour l'épargne et le remboursement de dettes

## Les 50% : Besoins essentiels

Cette catégorie regroupe tout ce qui est indispensable à votre vie quotidienne :

**Inclus dans les 50% :**
- Loyer ou crédit immobilier
- Charges (eau, électricité, gaz)
- Alimentation de base
- Assurances obligatoires
- Transport domicile-travail
- Santé (mutuelle, médicaments)

> ⚠️ **Attention** : Si vos besoins dépassent 50%, c'est un signal d'alerte. Il faut soit augmenter vos revenus, soit revoir vos charges fixes.

## Les 30% : Envies et loisirs

Cette partie est consacrée à ce qui rend la vie agréable mais n'est pas strictement nécessaire :

- Sorties (restaurants, cinéma, bars)
- Shopping non essentiel
- Abonnements streaming
- Hobbies et sports
- Vacances
- Cadeaux

**L'erreur courante** : Confondre envies et besoins. Un café quotidien à 4€ représente 120€/mois, soit 1440€/an !

## Les 20% : Épargne et dettes

C'est la partie cruciale pour votre avenir financier :

**Priorité 1 : Fonds d'urgence**
Constituez 3 à 6 mois de dépenses essentielles.

**Priorité 2 : Remboursement des dettes**
Concentrez-vous sur les dettes à taux élevé.

**Priorité 3 : Épargne long terme**
Investissez pour votre retraite et vos projets.

## Comment appliquer la règle avec BudgetPro

1. **Configurez vos catégories** selon les 3 piliers
2. **Définissez des budgets** pour chaque catégorie
3. **Suivez en temps réel** votre répartition
4. **Ajustez chaque mois** selon vos résultats

## Exemple concret

Pour un revenu net de **2500€/mois** :

| Catégorie | Pourcentage | Montant |
|-----------|-------------|---------|
| Besoins | 50% | 1250€ |
| Envies | 30% | 750€ |
| Épargne | 20% | 500€ |

## Adapter la règle à votre situation

La règle 50/30/20 est un point de départ, pas une obligation rigide :

- **Revenus faibles** : Passez à 60/20/20
- **Objectif épargne** : Essayez 50/20/30
- **Dettes importantes** : Adoptez 50/30/20 puis 50/20/30

## Conclusion

La règle 50/30/20 offre un cadre simple pour reprendre le contrôle de vos finances. Commencez par analyser votre situation actuelle, puis ajustez progressivement vers cet équilibre.

---

*Créez votre budget 50/30/20 en quelques clics avec BudgetPro !*
    `
  },
  {
    id: 3,
    slug: 'investir-2026-meilleures-opportunites',
    title: 'Investir en 2026 : Les meilleures opportunités',
    excerpt: 'Tour d\'horizon des placements les plus prometteurs pour cette année et comment diversifier intelligemment votre portefeuille.',
    category: 'investissement',
    author: 'Sophie Bernard',
    authorRole: 'Analyste Financière',
    authorBio: 'Sophie est analyste financière et partage ses analyses sur les marchés et les opportunités d\'investissement.',
    date: '28 janvier 2026',
    readTime: '10 min',
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=600&fit=crop',
    tags: ['investissement', 'placements', '2026'],
    content: `
## Le contexte économique 2026

L'année 2026 s'annonce avec son lot d'opportunités et de défis pour les investisseurs. Inflation maîtrisée, taux d'intérêt stabilisés, et nouvelles technologies créent un environnement propice à l'investissement réfléchi.

## 1. Le Livret A et les livrets réglementés

**Taux actuel : 3%**

Toujours la base de toute stratégie d'épargne :
- Liquidité totale
- Garantie de l'État
- Exonération fiscale

**Notre conseil** : Gardez 3 à 6 mois de dépenses sur ces supports.

## 2. L'assurance-vie

L'assurance-vie reste le placement préféré des français avec de bonnes raisons :

**Avantages :**
- Fiscalité avantageuse après 8 ans
- Transmission optimisée
- Diversification possible (fonds euros + UC)

**Rendement attendu en 2026 :**
- Fonds euros : 2,5% à 3,5%
- Unités de compte : Variable selon les supports

## 3. Le Plan d'Épargne en Actions (PEA)

Pour investir en bourse avec une fiscalité allégée :

**Les secteurs prometteurs en 2026 :**
- Technologies vertes
- Intelligence artificielle
- Santé et biotechnologies
- Cybersécurité

> 💡 **Conseil** : Privilégiez les ETF pour une diversification à moindre coût.

## 4. L'immobilier

Malgré un marché en transition, l'immobilier reste une valeur sûre :

**Options à considérer :**
- SCPI (pierre-papier) : Rendement 4-5%
- Crowdfunding immobilier : Rendement 8-10%
- Investissement locatif : Zones tendues

**Attention** : Les taux de crédit ont impacté les prix. Négociez !

## 5. Les obligations

Avec les taux actuels, les obligations redeviennent attractives :

- Obligations d'État : Sécurité maximale
- Obligations d'entreprises : Meilleur rendement
- Fonds obligataires : Diversification

## 6. Les cryptomonnaies

Pour les profils dynamiques uniquement :

**Règles d'or :**
- Maximum 5% de votre patrimoine
- Privilégiez BTC et ETH
- Investissez ce que vous pouvez perdre

## Comment répartir son portefeuille ?

**Profil prudent :**
- 60% Fonds euros
- 25% Actions (ETF)
- 15% Immobilier

**Profil équilibré :**
- 40% Fonds euros
- 35% Actions
- 20% Immobilier
- 5% Alternatif

**Profil dynamique :**
- 20% Fonds euros
- 50% Actions
- 20% Immobilier
- 10% Alternatif

## Les erreurs à éviter

1. **Mettre tous ses œufs dans le même panier**
2. **Investir sans fonds d'urgence**
3. **Suivre les modes sans comprendre**
4. **Paniquer lors des baisses**
5. **Négliger les frais**

## Conclusion

2026 offre de réelles opportunités pour les investisseurs patients et diversifiés. Commencez par définir votre profil de risque, puis construisez progressivement votre portefeuille.

---

*Suivez l'évolution de vos investissements avec BudgetPro et restez maître de votre patrimoine !*
    `
  },
  {
    id: 4,
    slug: '10-erreurs-premier-salaire',
    title: '10 erreurs à éviter avec son premier salaire',
    excerpt: 'Les pièges classiques et comment les éviter pour bien démarrer sa vie financière et construire de bonnes habitudes.',
    category: 'conseils',
    author: 'Marie Dupont',
    authorRole: 'Experte Finance Personnelle',
    authorBio: 'Marie accompagne les français dans leur gestion financière depuis 10 ans.',
    date: '25 janvier 2026',
    readTime: '5 min',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&h=600&fit=crop',
    tags: ['conseils', 'débutants', 'premier emploi'],
    content: `
## Introduction

Recevoir son premier salaire est une étape importante. C'est aussi le moment où de nombreuses mauvaises habitudes financières peuvent s'installer. Voici les 10 erreurs les plus courantes et comment les éviter.

## Erreur n°1 : Ne pas créer de budget

**Le piège** : "Je gagne de l'argent maintenant, je n'ai pas besoin de compter."

**La solution** : Créez un budget dès le premier mois. Utilisez la règle 50/30/20 comme point de départ.

## Erreur n°2 : Lifestyle inflation

**Le piège** : Augmenter son train de vie proportionnellement à ses revenus.

**La solution** : Gardez vos habitudes de vie étudiante quelques mois. Épargnez la différence.

## Erreur n°3 : Ignorer l'épargne de précaution

**Le piège** : Se dire qu'on épargnera "plus tard".

**La solution** : Automatisez un virement de 10% minimum vers un livret dès le premier salaire.

## Erreur n°4 : S'endetter pour des envies

**Le piège** : Crédits conso pour la dernière TV, le voyage, la voiture neuve...

**La solution** : Si vous ne pouvez pas payer comptant, vous ne pouvez probablement pas vous le permettre.

## Erreur n°5 : Négliger la retraite

**Le piège** : "J'ai le temps d'y penser."

**La solution** : Grâce aux intérêts composés, 100€/mois à 25 ans valent plus que 300€/mois à 45 ans.

## Erreur n°6 : Prêter de l'argent inconsidérément

**Le piège** : Dire oui à tous les amis et famille qui demandent.

**La solution** : N'accordez que ce que vous pouvez considérer comme un don.

## Erreur n°7 : Ignorer les impôts

**Le piège** : Oublier que le prélèvement à la source peut être ajusté.

**La solution** : Vérifiez votre taux et provisionnez pour les régularisations éventuelles.

## Erreur n°8 : Ne pas négocier

**Le piège** : Accepter le premier prix pour tout (loyer, assurance, banque...).

**La solution** : Comparez et négociez. Quelques appels peuvent faire économiser des centaines d'euros.

## Erreur n°9 : Multiplier les comptes et cartes

**Le piège** : Ouvrir des comptes partout pour les offres de bienvenue.

**La solution** : Simplifiez. Un compte courant + un livret + un compte épargne long terme suffisent pour commencer.

## Erreur n°10 : Ne pas se former

**Le piège** : Penser que la finance c'est compliqué et pas pour soi.

**La solution** : Lisez, formez-vous, utilisez des outils comme BudgetPro. La finance personnelle s'apprend !

## Checklist du premier salaire

✅ Créer un budget mensuel
✅ Ouvrir un Livret A
✅ Automatiser l'épargne (minimum 10%)
✅ Constituer un fonds d'urgence
✅ Comparer les assurances et banques
✅ Se former aux bases de la finance

## Conclusion

Votre premier salaire pose les fondations de votre avenir financier. En évitant ces erreurs dès le départ, vous vous donnez les meilleures chances de succès.

---

*Commencez votre parcours financier du bon pied avec BudgetPro - gratuit pour toujours !*
    `
  },
  {
    id: 5,
    slug: 'budgetpro-objectifs-epargne-automatiques',
    title: 'BudgetPro lance les objectifs d\'épargne automatiques',
    excerpt: 'Nouvelle fonctionnalité : définissez vos objectifs et laissez l\'app vous guider vers leur réalisation.',
    category: 'actualites',
    author: 'Équipe BudgetPro',
    authorRole: 'Communication',
    authorBio: 'L\'équipe BudgetPro vous tient informé des dernières nouveautés et mises à jour.',
    date: '22 janvier 2026',
    readTime: '3 min',
    image: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=1200&h=600&fit=crop',
    tags: ['actualités', 'fonctionnalités', 'mise à jour'],
    content: `
## Une nouvelle façon d'épargner

Nous sommes ravis d'annoncer le lancement des **objectifs d'épargne automatiques**, une fonctionnalité très demandée par notre communauté !

## Comment ça marche ?

### 1. Définissez votre objectif

Créez un objectif avec :
- Un nom (Vacances, Voiture, Fonds d'urgence...)
- Un montant cible
- Une date souhaitée

### 2. L'IA calcule pour vous

Notre algorithme analyse vos revenus et dépenses pour vous proposer :
- Un montant d'épargne réaliste par mois
- Des ajustements selon vos habitudes
- Des alertes si vous déviez de la trajectoire

### 3. Suivez votre progression

Visualisez en temps réel :
- Le montant épargné
- Le pourcentage atteint
- La date prévisionnelle d'atteinte

## Fonctionnalités incluses

✨ **Objectifs multiples** : Gérez plusieurs projets simultanément

📊 **Graphiques de progression** : Visualisez votre avancée

🔔 **Notifications intelligentes** : Rappels et encouragements

🎯 **Suggestions personnalisées** : L'IA vous aide à optimiser

💡 **Conseils contextuels** : Astuces adaptées à votre situation

## Disponibilité

- **Plan Gratuit** : 1 objectif
- **Plan Plus** : 5 objectifs
- **Plan Pro** : Objectifs illimités

## Comment activer la fonctionnalité ?

1. Connectez-vous à votre compte BudgetPro
2. Allez dans "Épargne" > "Objectifs"
3. Cliquez sur "Nouvel objectif"
4. Suivez l'assistant de configuration

## Vos retours comptent

Cette fonctionnalité a été développée grâce à vos suggestions. Continuez à nous faire part de vos idées via le formulaire de feedback dans l'application !

---

*Mettez à jour votre app et commencez à définir vos premiers objectifs dès aujourd'hui !*
    `
  },
  {
    id: 6,
    slug: 'creer-fonds-urgence-6-mois',
    title: 'Comment créer un fonds d\'urgence en 6 mois',
    excerpt: 'Plan d\'action étape par étape pour constituer votre matelas de sécurité financière et dormir sur vos deux oreilles.',
    category: 'epargne',
    author: 'Thomas Martin',
    authorRole: 'Conseiller Financier',
    authorBio: 'Thomas est conseiller financier indépendant et aide les particuliers à optimiser leur budget.',
    date: '20 janvier 2026',
    readTime: '7 min',
    image: 'https://images.unsplash.com/photo-1633158829585-23ba8f7c8caf?w=1200&h=600&fit=crop',
    tags: ['épargne', 'urgence', 'sécurité'],
    content: `
## Pourquoi un fonds d'urgence ?

Un fonds d'urgence est votre première ligne de défense financière. Il vous protège contre les imprévus : perte d'emploi, réparation voiture, problème de santé, appareil qui lâche...

**Sans fonds d'urgence, vous êtes vulnérable** aux crédits à la consommation coûteux et au stress financier.

## Combien faut-il épargner ?

La règle généralement admise :

| Situation | Montant recommandé |
|-----------|-------------------|
| CDI stable | 3 mois de dépenses |
| CDD/Freelance | 6 mois de dépenses |
| Entrepreneur | 6-12 mois de dépenses |

**Exemple** : Si vos dépenses mensuelles sont de 2000€, visez 6000€ à 12000€.

## Le plan en 6 mois

### Mois 1 : L'état des lieux

**Actions :**
1. Calculez vos dépenses mensuelles essentielles
2. Définissez votre objectif (3 ou 6 mois)
3. Ouvrez un compte dédié (Livret A idéalement)
4. Automatisez un premier virement, même petit

**Objectif** : Épargner 10% de l'objectif final

### Mois 2-3 : L'accélération

**Actions :**
1. Identifiez les dépenses à réduire temporairement
2. Vendez ce dont vous n'avez plus besoin
3. Cherchez des revenus complémentaires
4. Augmentez le virement automatique

**Objectif** : Atteindre 40% de l'objectif

### Mois 4-5 : La persévérance

C'est la phase critique où la motivation peut baisser.

**Actions :**
1. Visualisez votre progression dans BudgetPro
2. Célébrez les paliers atteints
3. Maintenez le cap malgré les tentations
4. Ajustez si nécessaire mais n'abandonnez pas

**Objectif** : Atteindre 75% de l'objectif

### Mois 6 : La ligne d'arrivée

**Actions :**
1. Un dernier effort pour boucler l'objectif
2. Automatisez un virement de maintenance
3. Définissez les règles d'utilisation
4. Planifiez votre prochain objectif financier

**Objectif** : 100% atteint !

## Où placer son fonds d'urgence ?

**Le placement idéal doit être :**
- Disponible immédiatement
- Sans risque de perte
- Légèrement rémunéré

**Recommandation** : Le Livret A ou le LDDS
- Taux : 3%
- Disponibilité : Immédiate
- Plafond : 22 950€ (Livret A)

## Les règles d'utilisation

Définissez clairement ce qui constitue une "urgence" :

**C'est une urgence :**
- Perte d'emploi
- Problème de santé urgent
- Réparation véhicule nécessaire au travail
- Remplacement d'un appareil essentiel cassé

**Ce n'est PAS une urgence :**
- Soldes/promotions
- Vacances de dernière minute
- Le dernier smartphone
- Un restaurant pour se faire plaisir

## Après le fonds d'urgence

Une fois constitué, ne vous arrêtez pas :

1. **Maintenez-le** : Rechargez après chaque utilisation
2. **Passez à l'étape suivante** : Épargne retraite, investissement
3. **Réévaluez régulièrement** : Ajustez selon l'évolution de vos dépenses

## Conclusion

Un fonds d'urgence n'est pas sexy, mais c'est la fondation de toute santé financière. En 6 mois d'efforts, vous vous offrez la tranquillité d'esprit pour des années.

---

*Créez votre objectif "Fonds d'urgence" dans BudgetPro et suivez votre progression jour après jour !*
    `
  },
  {
    id: 7,
    slug: 'budget-courses-reduire-facture-30-pourcent',
    title: 'Budget courses : réduire sa facture de 30%',
    excerpt: 'Techniques et applications pour optimiser vos dépenses alimentaires sans sacrifier la qualité.',
    category: 'budget',
    author: 'Sophie Bernard',
    authorRole: 'Analyste Financière',
    authorBio: 'Sophie est analyste financière et partage ses conseils pour optimiser le budget des ménages.',
    date: '18 janvier 2026',
    readTime: '6 min',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=600&fit=crop',
    tags: ['budget', 'courses', 'alimentation'],
    content: `
## Le constat

L'alimentation représente en moyenne **350€ à 500€/mois** pour un foyer français. C'est le deuxième poste de dépense après le logement. Bonne nouvelle : c'est aussi l'un des plus optimisables !

## Stratégie n°1 : La planification des repas

**Le meal planning** consiste à planifier tous vos repas de la semaine avant de faire vos courses.

**Avantages :**
- Fini le gaspillage alimentaire
- Liste de courses précise
- Moins de tentations
- Gain de temps en semaine

**Comment faire :**
1. Le dimanche, planifiez les 7 dîners de la semaine
2. Prévoyez les restes pour les déjeuners
3. Faites votre liste en fonction du menu
4. Respectez cette liste !

**Économie estimée : 15-20%**

## Stratégie n°2 : Les applications anti-gaspi

Plusieurs applications permettent d'acheter des invendus à prix réduit :

| Application | Réduction | Type de produits |
|-------------|-----------|------------------|
| Too Good To Go | -60% à -70% | Paniers surprises |
| Phenix | -40% à -50% | Courses classiques |
| Optimiam | -30% à -50% | Commerces locaux |

**Économie estimée : 10-15%**

## Stratégie n°3 : Les marques distributeurs

Les marques de distributeurs (MDD) offrent souvent un rapport qualité/prix imbattable :

- **Qualité équivalente** pour de nombreux produits
- **Prix 20-40% moins cher** que les marques nationales
- **Même usine de fabrication** dans certains cas

**Produits où la MDD excelle :**
- Produits d'hygiène basiques
- Conserves et surgelés
- Produits laitiers standards
- Pâtes et riz

## Stratégie n°4 : L'achat en vrac et gros volumes

**Le vrac :**
- Réduction de 10-30% sur de nombreux produits
- Quantités adaptées à vos besoins
- Moins d'emballages

**Les gros volumes :**
- Produits non périssables
- Promotions "lots"
- Attention à la date de péremption

## Stratégie n°5 : Les bons moments pour acheter

**Évitez :**
- Les courses le ventre vide
- Le samedi après-midi (affluence, moins de promos)
- Les têtes de gondole (rarement les meilleures offres)

**Privilégiez :**
- Le matin tôt ou en fin de journée (promos anti-gaspi)
- Le mardi ou mercredi (moins de monde)
- Les applications de cashback

## Stratégie n°6 : Cuisiner maison

**Comparatif plat préparé vs fait maison :**

| Plat | Tout prêt | Fait maison | Économie |
|------|-----------|-------------|----------|
| Lasagnes (4 pers.) | 12€ | 6€ | 50% |
| Pizza | 8€ | 3€ | 62% |
| Sandwich | 5€ | 1,50€ | 70% |

**Le batch cooking** du dimanche permet de préparer plusieurs repas d'avance.

## Application concrète

**Budget initial** : 500€/mois
**Après optimisation** :

- Meal planning : -75€
- Apps anti-gaspi : -50€
- Marques distributeurs : -25€

**Nouveau budget** : 350€/mois
**Économie** : 150€/mois soit **30%** !

## Suivi avec BudgetPro

1. Créez une catégorie "Alimentation"
2. Fixez un budget hebdomadaire
3. Trackez chaque dépense
4. Analysez mois par mois votre progression

## Conclusion

Réduire son budget courses de 30% est atteignable sans se priver. La clé : planification + astuce + constance. Testez ces stratégies progressivement et trouvez celles qui vous conviennent.

---

*Trackez votre budget alimentation avec BudgetPro et visualisez vos économies en temps réel !*
    `
  },
  {
    id: 8,
    slug: 'inflation-2026-proteger-pouvoir-achat',
    title: 'L\'inflation en 2026 : protéger son pouvoir d\'achat',
    excerpt: 'Stratégies concrètes pour faire face à la hausse des prix et préserver votre niveau de vie.',
    category: 'conseils',
    author: 'Marie Dupont',
    authorRole: 'Experte Finance Personnelle',
    authorBio: 'Marie accompagne les français dans leur gestion financière depuis 10 ans.',
    date: '15 janvier 2026',
    readTime: '8 min',
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=600&fit=crop',
    tags: ['inflation', 'conseils', 'économie'],
    content: `
## Comprendre l'inflation

L'inflation, c'est la hausse généralisée des prix. En 2026, elle se stabilise autour de 2-3%, mais les effets cumulés des années précédentes se font toujours sentir.

**Impact concret** : 100€ de 2022 n'achètent plus que l'équivalent de 88€ aujourd'hui.

## Les postes les plus touchés

### Énergie (+40% depuis 2022)
- Électricité
- Gaz
- Carburant

### Alimentation (+25% depuis 2022)
- Produits frais
- Céréales et pâtes
- Huiles

### Logement (+15% depuis 2022)
- Loyers dans les grandes villes
- Charges de copropriété

## Stratégie n°1 : Renégocier ses contrats

**À faire maintenant :**

| Contrat | Économie potentielle |
|---------|---------------------|
| Assurance auto | 100-200€/an |
| Assurance habitation | 50-150€/an |
| Mutuelle santé | 100-300€/an |
| Forfait téléphone | 100-200€/an |
| Box internet | 50-150€/an |

**Total potentiel : 400-1000€/an**

## Stratégie n°2 : Optimiser l'énergie

**Actions immédiates :**
- Baisser le chauffage de 1°C = 7% d'économie
- Éteindre les appareils en veille = 50-80€/an
- LED partout = 40€/an
- Programmateur de chauffage = 100-150€/an

**Investissements rentables :**
- Pompe à chaleur (aides disponibles)
- Isolation (MaPrimeRénov')
- Panneaux solaires (autoconsommation)

## Stratégie n°3 : Augmenter ses revenus

L'inflation ne se combat pas qu'en réduisant les dépenses :

**Demander une augmentation :**
- Préparez vos arguments (résultats, marché)
- Visez l'inflation + 1-2%
- Si refus, négociez des avantages

**Revenus complémentaires :**
- Freelance dans votre domaine
- Vente d'objets inutilisés
- Location (voiture, parking, chambre)

## Stratégie n°4 : Investir intelligemment

Ne laissez pas dormir votre argent sur un compte courant :

**Placements qui battent l'inflation :**
- Livret A : 3% (à peine l'inflation)
- Assurance-vie fonds euros : 2,5-3,5%
- Actions (long terme) : 7-8% historiquement
- Immobilier : 3-5% + valorisation

> 💡 **Règle d'or** : L'argent non investi perd de la valeur chaque année.

## Stratégie n°5 : Adapter ses habitudes de consommation

**Achats malins :**
- Seconde main (Vinted, Leboncoin, Back Market)
- Réparation plutôt que remplacement
- Location plutôt qu'achat (occasionnel)
- Groupement d'achats

**Alimentation :**
- Produits de saison (30% moins chers)
- Marques distributeurs
- Batch cooking

## Le piège à éviter

**Ne sacrifiez pas l'essentiel pour le superflu.**

Certaines économies sont contre-productives :
- Rogner sur la santé
- Supprimer toute vie sociale
- Négliger l'entretien (voiture, logement)

L'objectif est l'équilibre, pas la privation.

## Plan d'action personnalisé

1. **Cette semaine** : Listez tous vos contrats et comparez
2. **Ce mois** : Renégociez ou changez de fournisseur
3. **Ce trimestre** : Mettez en place l'optimisation énergie
4. **Cette année** : Diversifiez vos placements

## Conclusion

L'inflation est une réalité, mais pas une fatalité. En combinant réduction des dépenses, optimisation et investissement, vous pouvez non seulement maintenir mais améliorer votre pouvoir d'achat.

---

*Suivez l'évolution de votre pouvoir d'achat mois après mois avec les statistiques BudgetPro !*
    `
  },
  {
    id: 9,
    slug: 'pea-vs-assurance-vie-que-choisir',
    title: 'PEA vs Assurance-vie : que choisir ?',
    excerpt: 'Comparatif détaillé des deux enveloppes fiscales préférées des français pour investir efficacement.',
    category: 'investissement',
    author: 'Thomas Martin',
    authorRole: 'Conseiller Financier',
    authorBio: 'Thomas est conseiller financier indépendant spécialisé dans l\'optimisation fiscale.',
    date: '12 janvier 2026',
    readTime: '12 min',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=600&fit=crop',
    tags: ['investissement', 'fiscalité', 'PEA', 'assurance-vie'],
    content: `
## Introduction

PEA et assurance-vie sont les deux piliers de l'investissement des français. Mais lequel choisir ? La réponse dépend de vos objectifs, votre horizon et votre situation.

## Le PEA en bref

**Plan d'Épargne en Actions**

| Caractéristique | Détail |
|----------------|--------|
| Plafond | 150 000€ |
| Supports | Actions européennes, ETF |
| Fiscalité après 5 ans | 17,2% (prélèvements sociaux uniquement) |
| Disponibilité | Retrait possible (clôture avant 5 ans) |
| Transmission | Pas d'avantage spécifique |

**Points forts :**
- Fiscalité optimale pour les actions
- Frais généralement bas
- Idéal pour le long terme

**Points faibles :**
- Limité aux actions européennes
- Moins flexible
- Un seul PEA par personne

## L'assurance-vie en bref

| Caractéristique | Détail |
|----------------|--------|
| Plafond | Illimité |
| Supports | Fonds euros + unités de compte variées |
| Fiscalité après 8 ans | Abattement 4600€/9200€ puis 24,7% |
| Disponibilité | Retraits partiels possibles |
| Transmission | Abattement 152 500€/bénéficiaire |

**Points forts :**
- Diversification mondiale
- Excellent outil de transmission
- Fonds euros sécurisés
- Plusieurs contrats possibles

**Points faibles :**
- Frais parfois élevés
- Fiscalité moins avantageuse sur les plus-values
- Complexité des contrats

## Comparatif détaillé

### Fiscalité

**Pour 10 000€ de plus-values :**

| Enveloppe | Avant échéance | Après échéance |
|-----------|---------------|----------------|
| PEA | 30% (3000€) | 17,2% (1720€) |
| Assurance-vie | 30% (3000€) | 24,7% après abattement |

**Verdict** : PEA gagnant pour les plus-values importantes

### Flexibilité

| Critère | PEA | Assurance-vie |
|---------|-----|---------------|
| Retraits partiels | Oui (avec contraintes) | Oui (libre) |
| Versements | Libre jusqu'au plafond | Illimité |
| Arbitrages | Libre | Libre |

**Verdict** : Assurance-vie plus flexible

### Supports d'investissement

**PEA :**
- Actions européennes uniquement
- ETF éligibles (monde possible via ETF synthétiques)

**Assurance-vie :**
- Fonds euros (capital garanti)
- Actions mondiales
- Obligations
- Immobilier (SCPI, SCI)
- Private equity

**Verdict** : Assurance-vie plus diversifiée

### Transmission

**PEA :**
- Entre dans la succession classique
- Pas d'avantage particulier

**Assurance-vie :**
- 152 500€ exonérés par bénéficiaire
- Hors succession pour les versements avant 70 ans

**Verdict** : Assurance-vie nettement supérieure

## Quelle stratégie adopter ?

### Profil jeune investisseur (25-40 ans)

**Recommandation** : PEA en priorité

1. Ouvrez un PEA (même avec 100€)
2. Investissez en ETF monde
3. Complétez avec une assurance-vie ensuite

### Profil parent/transmission (40-60 ans)

**Recommandation** : Les deux

1. Maximisez le PEA pour la performance
2. Assurance-vie pour préparer la transmission
3. Diversifiez les bénéficiaires

### Profil prudent/retraite

**Recommandation** : Assurance-vie

1. Sécurisez sur fonds euros
2. Gardez de la liquidité
3. Préparez la transmission

## Les erreurs à éviter

1. **Ouvrir trop tard** : Prenez date dès maintenant !
2. **Négliger les frais** : Comparez les contrats
3. **Tout mettre au même endroit** : Diversifiez
4. **Ignorer la fiscalité** : Elle change tout sur le long terme
5. **Oublier les bénéficiaires** : Mettez à jour régulièrement

## Notre recommandation finale

**La stratégie optimale combine les deux :**

| Objectif | Enveloppe privilégiée |
|----------|----------------------|
| Performance long terme | PEA |
| Sécurité | Assurance-vie (fonds euros) |
| Transmission | Assurance-vie |
| Diversification mondiale | Assurance-vie |
| Actions européennes | PEA |

## Checklist avant d'ouvrir

✅ Comparer les frais (entrée, gestion, arbitrage)
✅ Vérifier les supports disponibles
✅ Lire les conditions de retrait
✅ Comprendre la fiscalité
✅ Définir ses bénéficiaires (assurance-vie)

## Conclusion

PEA et assurance-vie ne sont pas en concurrence mais complémentaires. Le PEA pour la performance fiscale sur les actions, l'assurance-vie pour la diversification et la transmission.

---

*Suivez la performance de vos investissements avec BudgetPro et optimisez votre stratégie !*
    `
  }
];

const BlogArticle = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedArticles, setRelatedArticles] = useState([]);

  useEffect(() => {
    const loadArticle = async () => {
      setLoading(true);
      window.scrollTo(0, 0);
      
      try {
        // D'abord essayer de charger depuis l'API
        const { default: blogService } = await import('../services/blogService');
        const response = await blogService.getPostBySlug(slug);
        const post = response?.data?.post;
        
        if (response.success && post) {
          setArticle({
            ...post,
            date: formatArticleDate(post.publishedAt),
            author: post.author || 'BudgetPro',
            authorRole: post.authorRole || 'Équipe éditoriale',
            authorBio: post.authorBio || 'Cet article a été rédigé par l\'équipe BudgetPro pour vous aider à mieux gérer vos finances.',
            image: post.coverImage || post.image,
            readTime: `${post.readTime || 5} min`,
            tags: Array.isArray(post.tags) ? post.tags : []
          });
          document.title = `${post.metaTitle || post.title} - BudgetPro Blog`;
          
          // Charger les articles liés depuis l'API
          try {
            const relatedResponse = await blogService.getPostsByCategory(post.category, { limit: 3 });
            const relatedPosts = relatedResponse?.data?.posts || [];
            if (relatedResponse.success && relatedPosts.length > 0) {
              const related = relatedPosts
                .filter(p => p.id !== post.id)
                .slice(0, 3)
                .map(p => ({
                  ...p,
                  date: formatArticleDate(p.publishedAt),
                  image: p.coverImage || p.image
                }));
              setRelatedArticles(related);
            }
          } catch {
            // Erreur chargement articles liés - fallback silencieux
          }
        } else {
          throw new Error('Article non trouvé dans API');
        }
      } catch {
        // Fallback: chercher dans les articles statiques
        const foundArticle = blogArticles.find(a => a.slug === slug);
        if (foundArticle) {
          setArticle({
            ...foundArticle,
            tags: Array.isArray(foundArticle.tags) ? foundArticle.tags : []
          });
          document.title = `${foundArticle.title} - BudgetPro Blog`;
          
          // Articles liés statiques
          const related = blogArticles
            .filter(a => a.id !== foundArticle.id && a.category === foundArticle.category)
            .slice(0, 3);
          setRelatedArticles(related);
        } else {
          navigate('/blog');
        }
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [slug, navigate]);

  // Fonction pour formater la date
  const formatArticleDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      });
    } catch {
      return dateStr;
    }
  };

  if (loading || !article) {
    return (
      <div className="loading-screen">
        <div className="loader-spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  // Schema.org JSON-LD pour l'article
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.title,
    "description": article.excerpt,
    "image": article.image || 'https://budgetpro.fr/og-image.jpg',
    "author": {
      "@type": "Person",
      "name": article.author
    },
    "publisher": {
      "@type": "Organization",
      "name": "BudgetPro",
      "logo": {
        "@type": "ImageObject",
        "url": "https://budgetpro.fr/mascots/tiger/logo/logobudgetpro.png"
      }
    },
    "datePublished": article.publishedAt || article.date,
    "dateModified": article.updatedAt || article.publishedAt || article.date,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://budgetpro.fr/blog/${slug}`
    },
    "articleSection": article.category,
    "keywords": article.tags?.join(', ')
  };
  const safeTags = Array.isArray(article.tags) ? article.tags : [];

  return (
    <div className="static-page blog-article-page">
      <SEOHead
        title={article.metaTitle || article.title}
        description={article.metaDescription || article.excerpt}
        path={`/blog/${slug}`}
        image={article.image || 'https://budgetpro.fr/og-image.jpg'}
        type="article"
        article={{
          author: article.author,
          publishedTime: article.publishedAt || article.date,
          modifiedTime: article.updatedAt,
          section: article.category,
          tags: article.tags
        }}
        jsonLd={articleJsonLd}
      />
      <StaticHeader />

      {/* Article Header */}
      <section className="article-header">
        <div className="container">
          <Link to="/blog" className="back-link">
            <i className="fas fa-arrow-left"></i> Retour au blog
          </Link>
          <div className="article-meta-top">
            <span className="article-category">{article.category}</span>
            <span className="article-date"><i className="fas fa-calendar"></i> {article.date}</span>
            <span className="article-read-time"><i className="fas fa-clock"></i> {article.readTime} de lecture</span>
          </div>
          <h1>{article.title}</h1>
          <p className="article-excerpt">{article.excerpt}</p>
          <div className="article-author-box">
            <div className="author-avatar-large">
              <i className="fas fa-user"></i>
            </div>
            <div className="author-details">
              <span className="author-name">{article.author}</span>
              <span className="author-role">{article.authorRole}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Article Image */}
      {article.image && (
        <section className="article-hero-image">
          <div className="container">
            <img src={article.image} alt={article.title} />
          </div>
        </section>
      )}

      {/* Article Content */}
      <section className="article-content">
        <div className="container">
          <div className="article-body" dangerouslySetInnerHTML={{ __html: formatContent(article.content) }} />
          
          {/* Tags */}
          <div className="article-tags">
            {safeTags.map((tag, index) => (
              <span key={index} className="tag">#{tag}</span>
            ))}
          </div>

          {/* Author Bio */}
          <div className="author-bio-card">
            <div className="author-avatar-large">
              <i className="fas fa-user"></i>
            </div>
            <div className="author-bio-content">
              <h4>À propos de {article.author}</h4>
              <p>{article.authorBio}</p>
            </div>
          </div>

          {/* Share */}
          <ShareButtons title={article.title} slug={slug} />

          {/* Comments */}
          {article.id && <BlogComments postId={article.id} />}
        </div>
      </section>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="related-articles">
          <div className="container">
            <h3>Articles similaires</h3>
            <div className="related-grid">
              {relatedArticles.map((related) => (
                <Link to={`/blog/${related.slug}`} className="related-card" key={related.id || related.slug}>
                  {related.image ? (
                    <img src={related.image} alt={related.title} />
                  ) : (
                    <div className="placeholder-image">
                      <i className="fas fa-file-alt"></i>
                    </div>
                  )}
                  <div className="related-content">
                    <span className="related-category">{related.category}</span>
                    <h4>{related.title}</h4>
                    <span className="related-date">{related.date || formatArticleDate(related.publishedAt)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="article-newsletter">
        <div className="container">
          <NewsletterForm source="blog-article" />
        </div>
      </section>

      {/* CTA */}
      <section className="article-cta">
        <div className="container">
          <div className="cta-box">
            <h3>Prêt à reprendre le contrôle de vos finances ?</h3>
            <p>Rejoignez des utilisateurs qui gerent leur budget avec BudgetPro.</p>
            <Link to="/register" className="btn-primary btn-large">
              <i className="fas fa-rocket"></i> Commencer gratuitement
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="static-footer">
        <div className="container">
          <div className="footer-content">
            <Link to="/" className="footer-logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <div className="footer-links">
              <Link to="/blog">Blog</Link>
              <Link to="/guides">Guides</Link>
              <Link to="/about">À propos</Link>
              <Link to="/contact">Contact</Link>
            </div>
            <p className="footer-copyright">© 2026 BudgetPro. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Fonction pour formater le contenu Markdown en HTML (sanitized against XSS)
function formatContent(content) {
  if (!content) return '';
  
  let html = content
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^#### (.*$)/gim, '<h4>$1</h4>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>')
    .replace(/^- (.*$)/gim, '<li>$1</li>')
    .replace(/^(\d+)\. (.*$)/gim, '<li>$2</li>')
    .replace(/^---$/gim, '<hr>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\|(.+)\|/g, (match) => {
      const cells = match.split('|').filter(c => c.trim());
      if (cells.some(c => c.includes('---'))) {
        return '';
      }
      const isHeader = match.includes('---') || cells[0].includes('Type') || cells[0].includes('Caractéristique') || cells[0].includes('Catégorie') || cells[0].includes('Situation') || cells[0].includes('Contrat') || cells[0].includes('Application') || cells[0].includes('Plat') || cells[0].includes('Enveloppe') || cells[0].includes('Critère') || cells[0].includes('Objectif');
      const tag = isHeader ? 'th' : 'td';
      return `<tr>${cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('')}</tr>`;
    })
    .replace(/✅/g, '<span class="checkmark">✅</span>')
    .replace(/✨/g, '<span class="sparkle">✨</span>')
    .replace(/💡/g, '<span class="bulb">💡</span>')
    .replace(/📊/g, '<span class="chart">📊</span>')
    .replace(/🔔/g, '<span class="bell">🔔</span>')
    .replace(/🎯/g, '<span class="target">🎯</span>');

  html = '<p>' + html + '</p>';
  
  html = html.replace(/<\/li>\s*<li>/g, '</li><li>');
  html = html.replace(/<p><li>/g, '<ul><li>');
  html = html.replace(/<\/li><\/p>/g, '</li></ul>');
  
  html = html.replace(/<p><tr>/g, '<table><tr>');
  html = html.replace(/<\/tr><\/p>/g, '</tr></table>');
  
  html = html.replace(/<p>\s*<\/p>/g, '');
  html = html.replace(/<p>\s*<h/g, '<h');
  html = html.replace(/<\/h(\d)>\s*<\/p>/g, '</h$1>');
  
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['h2', 'h3', 'h4', 'p', 'strong', 'em', 'blockquote', 'ul', 'ol', 'li', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'br', 'a'],
    ALLOWED_ATTR: ['class', 'href', 'target', 'rel'],
  });
}

export default BlogArticle;
