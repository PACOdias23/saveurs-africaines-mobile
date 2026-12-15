const BASE = "https://www.themealdb.com/api/json/v1/1";

export const AFRICAN_COUNTRIES = [
  { name: "Algerian", label: "Algérie" },
  { name: "Egyptian", label: "Égypte" },
  { name: "Kenyan", label: "Kenya" },
  { name: "Moroccan", label: "Maroc" },
  { name: "Nigerian", label: "Nigéria" },
  { name: "Senegalese", label: "Sénégal" },
  { name: "Tunisian", label: "Tunisie" },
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

export async function searchMealsByName(name) {
  const response = await fetch(
    `${BASE}/search.php?s=${encodeURIComponent(name)}`
  );
  if (!response.ok) {
    throw new Error("Impossible de rechercher les plats.");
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

export async function getRandomMeal() {
  const response = await fetch(`${BASE}/random.php`);
  if (!response.ok) {
    throw new Error("Impossible de récupérer la suggestion du jour.");
  }

  const data = await response.json();
  const meal = data.meals?.[0];
  if (!meal) {
    throw new Error("Aucune suggestion n'est disponible pour le moment.");
  }

  return meal;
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
