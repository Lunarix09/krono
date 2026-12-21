# Couleurs de Krono — guide

Fichier source : `src/app/styles/colors.css`
Déclaration Tailwind : `@theme inline` dans `src/app/globals.css`

## Règle de nommage

```
krono-<teinte>-<niveau>
```

- **teinte** = le nom réel de la couleur (`navy`, `indigo`, `gray`, `emerald`, `blue`, `amber`, `orange`, `violet`, `red`, `rose`).
- **niveau** = comme Tailwind : `400` clair → `500` moyen → `900`/`1000` très foncé.
- En classe Tailwind : `bg-krono-navy-700`, `text-krono-gray-200`, `border-krono-red-500`, etc.
- En CSS : `var(--krono-navy-700)`.

Tu lis la couleur directement dans le nom. Plus de `krono-700` ou `krono-200` sans signification.

## Table ancien → nouveau

| Ancien nom | Nouveau nom | Valeur | Rôle | Où c'est utilisé |
|---|---|---|---|---|
| `krono-1000` + `krono-950` | `krono-navy-1000` | `hsl(240, 88%, 6%)` | Fond de page, sections les plus sombres | `layout.tsx`, `identity-vault`, `spaces/[spaceId]`, `globals.css` |
| `krono-925` | `krono-navy-900` | `hsl(243, 28%, 13%)` | Surfaces sombres, boutons sombres | `Project.tsx`, `spaces/[spaceId]`, `SideBar` |
| `krono-750` | `krono-navy-800` | `hsl(242, 52%, 11%)` | Marine profond : champs, zones en creux, texte foncé sur fond clair | `SideBar`, `resume`, `spaces/[spaceId]`, `identity-vault` |
| `krono-700` | `krono-navy-700` | `hsl(244, 23%, 24%)` | Ardoise : panneaux, cartes, bordures (couleur n°1 du projet) | presque partout, surtout `spaces/**` et `identity-vault` |
| `krono-900` | `krono-indigo-900` | `hsl(242, 53%, 13%)` | Indigo sombre : cartes marketplace, texte des formulaires clairs | `forgot-password`, `Body.tsx`, `spaces/[spaceId]` |
| `krono-600` | `krono-gray-500` | `oklch(0.708 0 0)` | Gris moyen : texte secondaire, séparateurs | `resume`, `SideBar`, `spaces/[spaceId]` |
| `krono-10` | `krono-gray-200` | `oklch(87.917% 0.0001 271.152)` | Gris clair : texte secondaire, bordures sur fond sombre | `identity-vault`, `SideBar`, `resume` |
| `krono-0` | `krono-white` | `oklch(96.416% 0.00011 271.152)` | Blanc cassé : texte principal, boutons clairs | `SideBar`, `identity-vault`, `NavBar`, `Body.tsx` |
| `krono-800` | supprimé | — | Inutilisé partout | — |
| `krono-200` | `krono-emerald-500` | `oklch(0.696 0.17 162.48)` | Vert émeraude : accent principal (logo, succès, actions fortes) | `spaces/[spaceId]`, `SideBar`, `dashboard`, `resume` |
| `krono-210` | `krono-emerald-600` | `oklch(53.648% 0.14899 148.892)` | Vert plus foncé : début des dégradés verts | `Body.tsx`, `marketplace`, `resume` |
| `krono-220` | `krono-emerald-900` | `oklch(35.929% 0.0762 162.878)` | Vert très sombre : fond du dégradé `.get-started` | `globals.css` |
| `krono-250` | `krono-blue-500` | `oklch(56.117% 0.1626 254.932)` | Bleu : accent secondaire, dégradés marketplace | `SideBar`, `resume`, `identity-vault` |
| `krono-300` | `krono-blue-700` | `oklch(0.488 0.243 264.376)` | Bleu indigo : survol de carte, focus | `Body.tsx`, `marketplace`, `globals.css` |
| `krono-100` | `krono-amber-400` | `oklch(0.769 0.188 70.08)` | Ambre : accent chaud, badges, mises en avant | `dashboard`, `identity-vault`, `SideBar` |
| `krono-110` | `krono-orange-500` | `oklch(71.983% 0.1768 53.076)` | Orange : accent au survol | `Body.tsx` |
| `krono-50` | `krono-violet-500` | `oklch(60.565% 0.26388 304.366)` | Violet : accent, icônes portfolio | `spaces/[spaceId]`, pages `portfolio`, `resume` |
| `krono-400` | `krono-red-500` | `oklch(0.637 0.237 25.331)` | Rouge : erreurs, bordures d'erreur, suppression | `identity-vault`, `resume`, `portfolio` |
| `krono-500` | `krono-red-900` | `oklch(0.396 0.141 25.723)` | Rouge très sombre : fond discret (icône langue) | `spaces/[spaceId]`, `identity-vault` |
| `krono-350` | `krono-rose-500` | `oklch(63.008% 0.22416 13.131)` | Rose-rouge : survol de carte, dégradés | `Body.tsx`, `spaces/[spaceId]` |

## Nettoyages faits pendant la migration

- `krono-950` est fusionné dans `krono-navy-1000` : les deux valeurs diffèrent de 1 % de luminosité, l'écart est invisible.
- `krono-800` est supprimé : zéro utilisation.
- Les couleurs écrites en dur dans `globals.css` (grille, ombre, scrollbar, dégradé du bouton d'accueil, texte barré) sont maintenant des variables `--krono-*` listées dans la section « Couleurs techniques » de `colors.css`.
- Le bloc `:root` de `globals.css` ne garde que les polices.

## À ne pas confondre

- **Couleurs de l'application** : `krono-*` (ce guide). Elles habillent l'interface (dashboard, espaces, marketplace).
- **Couleurs des documents** (CV, portfolio) : `--doc-color-*` dans `src/app/themes.css` (`ocean-blue`, `sunset`, `monochrome`, `forest`). Les templates doivent utiliser uniquement ces variables, jamais `krono-*`.

## Ajouter une couleur

1. Ajoute `--krono-<teinte>-<niveau>` dans la section qui convient de `colors.css`, avec un commentaire sur son rôle.
2. Ajoute la ligne correspondante dans `@theme inline` de `globals.css` :
   `--color-krono-<teinte>-<niveau>: var(--krono-<teinte>-<niveau>);`
3. Vérifie qu'aucune couleur existante ne joue déjà le même rôle (compare les valeurs).
