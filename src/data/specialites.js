// TheMealDB ne contient aucun plat sénégalais :
// filter.php?a=Senegalese renvoie {"meals": null}.
export const SPECIALITES = [
  {
    id: "local-thieboudienne",
    name: "Thiéboudiène",
    description: "Riz au poisson et légumes",
    category: "Poisson",
    ingredients: [
      { name: "Poisson", measure: "" },
      { name: "Riz", measure: "" },
      { name: "Carottes", measure: "" },
      { name: "Chou", measure: "" },
    ],
    price: 14,
    image: require("../../assets/images/th.jpg"),
  },
  {
    id: "local-yassa",
    name: "Poulet Yassa",
    description: "Poulet, oignons et citron",
    category: "Poulet",
    ingredients: [
      { name: "Poulet", measure: "" },
      { name: "Oignons", measure: "" },
      { name: "Citron", measure: "" },
    ],
    price: 12,
    image: require("../../assets/images/yassa.jpg"),
  },
  {
    id: "local-mafe",
    name: "Mafé",
    description: "Ragoût à la sauce d'arachide",
    category: "Viande",
    ingredients: [
      { name: "Viande", measure: "" },
      { name: "Pâte d'arachide", measure: "" },
      { name: "Légumes", measure: "" },
    ],
    price: 13,
    image: require("../../assets/images/mafe.jpg"),
  },
  {
    id: "local-kandia",
    name: "Soupe kandia",
    description: "Gombo et poisson fumé",
    category: "Poisson",
    ingredients: [
      { name: "Gombo", measure: "" },
      { name: "Poisson fumé", measure: "" },
      { name: "Huile de palme", measure: "" },
    ],
    price: 11,
    image: require("../../assets/images/soupekandia.jpg"),
  },
  {
    id: "local-dibi",
    name: "Dibi",
    description: "Viande grillée aux oignons",
    category: "Viande",
    ingredients: [
      { name: "Viande", measure: "" },
      { name: "Oignons", measure: "" },
      { name: "Moutarde", measure: "" },
    ],
    price: 15,
    image: require("../../assets/images/dibi.jpg"),
  },
];
