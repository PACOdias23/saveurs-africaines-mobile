import { AFRICAN_COUNTRIES, getMealsByCountry } from "./meals";
import { SPECIALITES } from "../data/specialites";
import { getPrice } from "../utils/price";

// les données de la page d'accueil, construites avec les fonctions communes de meals.js

// les textes de chaque pays pour l'accueil (région, badge, titre et accroche des recommandations)
const INFOS = {
  Algerian: { region: "Afrique du Nord", zone: "Nord", titre: "Saveurs du Maghreb", accroche: "Chorba, galettes & pâtisseries" },
  Egyptian: { region: "Afrique du Nord", zone: "Nord", titre: "Street food du Caire", accroche: "Koshari, fèves & falafels" },
  Kenyan: { region: "Afrique de l'Est", zone: "Est", titre: "Cuisine de l'Est", accroche: "Currys, ugali & légumes verts" },
  Moroccan: { region: "Afrique du Nord", zone: "Nord", titre: "Table traditionnelle", accroche: "Tajines, couscous & épices" },
  Nigerian: { region: "Afrique de l'Ouest", zone: "Ouest", titre: "Cuisine de Lagos", accroche: "Jollof, ragoûts & épices" },
  Senegalese: { region: "Afrique de l'Ouest", zone: "Ouest", titre: "Saveurs de Dakar", accroche: "Riz, poisson & sauces mijotées" },
  Tunisian: { region: "Afrique du Nord", zone: "Nord", titre: "Cuisine méditerranéenne", accroche: "Soupes, harissa & agrumes" },
};

// le cache : les plats déjà chargés, rangés par pays, ex : { Moroccan: [...], Egyptian: [...] }
let cache = {};

// pour le « tirer pour rafraîchir » : on oublie tout et on recharge
export function viderCache() {
  cache = {};
}

// les plats d'un pays : une liste de { id, nom, photo, prix, pays }
// (photo = une adresse internet, une image du projet, ou null)
export async function getDishesByCountry(name) {
  if (cache[name]) {
    return cache[name];
  }

  let plats;
  if (name === "Senegalese") {
    // TheMealDB n'a pas de plats sénégalais : ils sont écrits à la main dans specialites.js
    plats = SPECIALITES.map((plat) => ({ id: plat.id, nom: plat.name, photo: plat.image, prix: plat.price, pays: name }));
  } else {
    const meals = await getMealsByCountry(name);
    plats = meals.map((m) => ({ id: m.idMeal, nom: m.strMeal, photo: m.strMealThumb, prix: getPrice(m.idMeal), pays: name }));
  }

  cache[name] = plats;
  return plats;
}

// les pays de l'accueil, avec photo, nombre de plats et prix le plus bas
export async function getAfricanCountries() {
  // Promise.all : on interroge tous les pays EN MÊME TEMPS (plus rapide que l'un après l'autre)
  const listes = await Promise.all(AFRICAN_COUNTRIES.map((c) => getDishesByCountry(c.name)));

  const pays = AFRICAN_COUNTRIES.map((c, i) => {
    const plats = listes[i];
    const infos = INFOS[c.name] || { region: "Afrique", zone: "", titre: "Cuisine traditionnelle", accroche: "" };
    // les photos : on prend les premiers plats qui en ont une
    const photos = plats.filter((p) => p.photo).map((p) => p.photo);
    return {
      name: c.name,
      nom: c.label,
      ...infos,
      photo: photos.length > 0 ? photos[0] : null,
      photo2: photos.length > 1 ? photos[1] : photos.length > 0 ? photos[0] : null,
      nbPlats: plats.length,
      prixMin: plats.length > 0 ? Math.min(...plats.map((p) => p.prix)) : 0,
    };
  });

  // on ne garde que les pays qui ont au moins un plat
  return pays.filter((p) => p.nbPlats > 0);
}

// tous les plats déjà chargés (pour la recherche de plats et « Laissez-vous tenter »)
export function getCachedDishes() {
  let tous = [];
  for (const name in cache) {
    tous = tous.concat(cache[name]);
  }
  return tous;
}

// pour <Image source={...}> : une adresse internet devient { uri }, une image du projet reste telle quelle
export function sourcePhoto(photo) {
  return typeof photo === "string" ? { uri: photo } : photo;
}
