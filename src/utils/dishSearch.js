import {
  AFRICAN_COUNTRIES,
  getMealsByCountry,
  searchMealsByName,
} from "../api/meals";
import { SPECIALITES } from "../data/specialites";
import { getPrice } from "./price";

const COUNTRY_ALIASES = {
  Algerian: ["algeria"],
  Egyptian: ["egypt"],
  Kenyan: [],
  Moroccan: ["morocco"],
  Nigerian: ["nigeria"],
  Senegalese: ["senegal"],
  Tunisian: ["tunisia"],
};

function normalize(value) {
  return String(value ?? "")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function findCountry(query) {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) {
    return null;
  }

  return (
    AFRICAN_COUNTRIES.find((country) => {
      const terms = [
        country.label,
        country.name,
        ...(COUNTRY_ALIASES[country.name] ?? []),
      ].map(normalize);

      return terms.some(
        (term) =>
          term === normalizedQuery ||
          (normalizedQuery.length >= 3 && term.startsWith(normalizedQuery))
      );
    }) ?? null
  );
}

function toSearchResult(meal, origin = "") {
  const id = meal.id ?? meal.idMeal;
  return {
    id,
    name: meal.name ?? meal.strMeal,
    image: meal.image ?? meal.strMealThumb,
    origin: meal.origin ?? meal.strArea ?? origin,
    price: meal.price ?? getPrice(id),
  };
}

export async function searchDishes(query) {
  const term = String(query ?? "").trim();
  if (!term) {
    throw new Error("Saisissez un nom de plat ou un pays.");
  }

  const country = findCountry(term);
  if (country) {
    const meals =
      country.name === "Senegalese"
        ? SPECIALITES
        : await getMealsByCountry(country.name);

    return {
      title: `Plats de ${country.label}`,
      results: meals.map((meal) => toSearchResult(meal, country.label)),
      warning: "",
    };
  }

  const localMatches = SPECIALITES.filter((dish) =>
    normalize(dish.name).includes(normalize(term))
  );
  const title = `Résultats pour « ${term} »`;
  const localResults = localMatches.map((dish) =>
    toSearchResult(dish, "Sénégal")
  );

  try {
    const onlineMeals = await searchMealsByName(term);
    return {
      title,
      results: [
        ...localResults,
        ...onlineMeals.map((meal) => toSearchResult(meal)),
      ],
      warning: "",
    };
  } catch (error) {
    if (localResults.length === 0) {
      throw error;
    }

    return {
      title,
      results: localResults,
      warning:
        "La recherche en ligne est indisponible ; les plats locaux correspondants sont affichés.",
    };
  }
}
