import type { Produit, Tri,LignePanier } from "./types.ts";

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return produits;
    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);
    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);
    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));
  }
}

export function estTri(valeur: string): valeur is Tri {
  return ["aucun", "prix-croissant", "prix-decroissant", "nom"].includes(valeur);
}
const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF",
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function panierVersTexte(panier: LignePanier[]): string {
  return JSON.stringify(
    panier.map((ligne) => ({ id: ligne.produit.id, quantite: ligne.quantite }))
  );
}

function estLigneEnregistree(valeur: unknown): valeur is { id: number; quantite: number } {
  return (
    typeof valeur === "object" &&
    valeur !== null &&
    "id" in valeur &&
    "quantite" in valeur &&
    typeof valeur.id === "number" &&
    typeof valeur.quantite === "number" &&
    Number.isInteger(valeur.quantite) &&
    valeur.quantite > 0
  );
}

export function texteVersPanier(texte: string | null, catalogue: Produit[]): LignePanier[] {
  if (texte === null) return [];

  let donnees: unknown;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return [];
  }

  if (!Array.isArray(donnees)) return [];
  const elements: unknown[] = donnees;

  const panier: LignePanier[] = [];
  for (const element of elements) {
    if (!estLigneEnregistree(element)) continue;

    const produit = catalogue.find((p) => p.id === element.id);
    if (!produit || produit.stock === 0) continue;
    if (panier.some((ligne) => ligne.produit.id === produit.id)) continue;

    panier.push({ produit, quantite: Math.min(element.quantite, produit.stock) });
  }
  return panier;
}