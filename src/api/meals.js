const BASE = "https://www.themealdb.com/api/json/v1/1";

export const AFRICAN_COUNTRIES = [
  { name: "Senegalese", label: "Sénégal" },
  { name: "Moroccan", label: "Maroc" },
  { name: "Tunisian", label: "Tunisie" },
  { name: "Egyptian", label: "Égypte" },
  { name: "Kenyan", label: "Kenya" },
];

export async function getMealsByCountry(country) {
  const response = await fetch(
    `${BASE}/filter.php?a=${encodeURIComponent(country)}`
  );
  if (!response.ok) {
    throw new Error("Impossible de récupérer les plats.");
  }

  const data = await response.json();
  return data.meals ?? [];
}

export async function getMeal(id) {
  const response = await fetch(
    `${BASE}/lookup.php?i=${encodeURIComponent(id)}`
  );
  if (!response.ok) {
    throw new Error("Impossible de récupérer le détail du plat.");
  }

  const data = await response.json();
  return data.meals?.[0] ?? null;
}

export function getIngredients(meal) {
  const ingredients = [];

  for (let index = 1; index <= 20; index += 1) {
    const name = String(meal?.[`strIngredient${index}`] ?? "").trim();
    if (!name) {
      continue;
    }

    const measure = String(meal?.[`strMeasure${index}`] ?? "").trim();
    ingredients.push({ name, measure });
  }

  return ingredients;
}
