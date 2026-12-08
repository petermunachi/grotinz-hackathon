export enum CategoryIdEnum {
  SPORTS = "sports",
  // ESPORTS = "esports",
  // ENTERTAINMENT = "entertainment",
  POLITICS = "politics",
  CRYPTO = "crypto",
  OTHER = "other",
  REAL_ESTATE = "real-estate",
}

export interface CategoryDataI {
  id: CategoryIdEnum;
  title: string;
  logoImageSrc?: string;
  backgroundImageSrc: string;
  backgroundColor: string;
  overlayColor?: string;
  subcategories: SubcategoryDataI[];
}

export interface SubcategoryDataI {
  subid: string;
  title: string;
  id: string;
}

// ToDo: Replace this temporary hack
const injectSubcategoryId = (categoryId: string, data: Omit<SubcategoryDataI, "id">): SubcategoryDataI => {
  const id = `${categoryId}/${data.subid}`;
  return { ...data, id };
};

export const CATEGORIES: Record<CategoryIdEnum, CategoryDataI> = {
  [CategoryIdEnum.SPORTS]: {
    id: CategoryIdEnum.SPORTS,
    title: "Sports",
    logoImageSrc: "/imgs/logo-sports.webp",
    backgroundImageSrc: "/imgs/background-sports.webp",
    backgroundColor: "linear-gradient(172.75deg, #FF7373 8.74%, #D6212C 94.36%)",
    overlayColor: "linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(68, 1, 1, 0.88) 100%)",
    subcategories: [
      { subid: "american-football", title: "American Football" },
      { subid: "baseball", title: "Baseball" },
      { subid: "basketball", title: "Basketball" },
      { subid: "combat", title: "Boxing/MMA" },
      { subid: "cricket", title: "Cricket" },
      { subid: "cycling", title: "Cycling" },
      { subid: "formula-1", title: "Formula 1" },
      { subid: "golf", title: "Golf" },
      { subid: "horse-racing", title: "Horse racing" },
      { subid: "ice-hockey", title: "Ice hockey" },
      { subid: "nascar", title: "NASCAR" },
      { subid: "olympic", title: "Olympic sports" },
      { subid: "rugby", title: "Rugby" },
      { subid: "sailing", title: "Sailing" },
      { subid: "soccer", title: "Soccer/Football" },
      { subid: "table-tennis", title: "Table Tennis" },
      { subid: "tennis", title: "Tennis" },
      { subid: "volleyball", title: "Volleyball" },
      { subid: "winter", title: "Winter sports" },
      { subid: "other", title: "Other" },
      { subid: "test", title: "Test" },
    ].map((data) => injectSubcategoryId(CategoryIdEnum.SPORTS, data)),
  },
  // [CategoryIdEnum.ESPORTS]: {
  //   id: CategoryIdEnum.ESPORTS,
  //   title: "eSports",
  //   logoImageSrc: "/imgs/logo-esports.webp",
  //   backgroundImageSrc: "/imgs/background-esports.webp",
  //   backgroundColor: " linear-gradient(180deg, #F45F30 0%, #FF8181 100%)",
  //   overlayColor: "linear-gradient(182.79deg, rgba(0, 0, 0, 0) 2.06%, rgba(79, 16, 16, 0.93) 83.46%)",
  //   subcategories: [
  //     { subid: "moba", title: "MOBAs" },
  //     { subid: "shooters", title: "Shooters" },
  //     { subid: "fighting", title: "Fighting" },
  //     { subid: "other", title: "Other" },
  //     { subid: "test", title: "Test" },
  //   ].map((data) => injectSubcategoryId(CategoryIdEnum.ESPORTS, data)),
  // },
  [CategoryIdEnum.POLITICS]: {
    id: CategoryIdEnum.POLITICS,
    title: "Politics",
    logoImageSrc: "/imgs/logo-politics.webp",
    backgroundImageSrc: "/imgs/background-politics.webp",
    backgroundColor: "linear-gradient(172.75deg, #4F4BFF 8.74%, #7673FF 94.36%)",
    overlayColor: "linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(12, 11, 79, 0.88) 100%)",
    subcategories: [
      { subid: "africa", title: "Africa" },
      { subid: "asia", title: "Asia" },
      { subid: "europe", title: "Europe" },
      { subid: "geopolitics", title: "Geopolitics" },
      { subid: "india", title: "India" },
      { subid: "south-america", title: "South America" },
      { subid: "uk", title: "UK" },
      { subid: "usa", title: "USA" },
      { subid: "other", title: "ROW/Other" },
      { subid: "test", title: "Test" },
    ].map((data) => injectSubcategoryId(CategoryIdEnum.POLITICS, data)),
  },
  // [CategoryIdEnum.ENTERTAINMENT]: {
  //   id: CategoryIdEnum.ENTERTAINMENT,
  //   title: "Entertainment",
  //   logoImageSrc: "/imgs/logo-entertainment.webp",
  //   backgroundImageSrc: "/imgs/background-entertainment.webp",
  //   backgroundColor: "linear-gradient(172.75deg, #FFBE15 8.74%, #FFE814 94.36%)",
  //   overlayColor: "linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(160, 129, 19, 0.88) 100%)",
  //   subcategories: [
  //     { subid: "movie-awards", title: "Movie awards" },
  //     { subid: "music-awards", title: "Music awards" },
  //     { subid: "reality-shows", title: "Reality shows" },
  //     { subid: "box-office", title: "Box-office/Rankings" },
  //     { subid: "other", title: "Other" },
  //     { subid: "test", title: "Test" },
  //   ].map((data) => injectSubcategoryId(CategoryIdEnum.ENTERTAINMENT, data)),
  // },
  [CategoryIdEnum.CRYPTO]: {
    id: CategoryIdEnum.CRYPTO,
    title: "Crypto projects",
    logoImageSrc: "/imgs/logo-crypto.webp",
    backgroundImageSrc: "/imgs/background-crypto.webp",
    backgroundColor: "linear-gradient(180deg, #C2B5FA 0%, #7DA3F5 100%)",
    overlayColor: "linear-gradient(182.79deg, rgba(0, 0, 0, 0) 2.06%, #716A9B 83.46%)",
    subcategories: [
      { subid: "price", title: "Price race" },
      { subid: "hashrate", title: "Hashrate" },
      { subid: "other", title: "Other" },
      { subid: "test", title: "Test" },
    ].map((data) => injectSubcategoryId(CategoryIdEnum.CRYPTO, data)),
  },
  [CategoryIdEnum.REAL_ESTATE]: {
    id: CategoryIdEnum.REAL_ESTATE,
    title: "Real Estate",
    logoImageSrc: "/imgs/logo-real-estate.webp",
    backgroundImageSrc: "/imgs/background-real-estate.webp",
    backgroundColor: "linear-gradient(180deg, #C2B5FA 0%, #7DA3F5 100%)",
    overlayColor: "linear-gradient(182.79deg, rgba(0, 0, 0, 0) 2.06%, #716A9B 83.46%)",
    subcategories: [
      { subid: "air_rights", title: "Air Rights" },
      { subid: "drones", title: "Drones" },
      { subid: "other", title: "Other" },
      { subid: "test", title: "Test" },
    ].map((data) => injectSubcategoryId(CategoryIdEnum.REAL_ESTATE, data)),
  },
  [CategoryIdEnum.OTHER]: {
    id: CategoryIdEnum.OTHER,
    title: "Other",
    backgroundImageSrc: "/imgs/background-other.webp",
    backgroundColor: "linear-gradient(180deg, #373638 0%, #161616 100%)",
    subcategories: [
      { subid: "other", title: "Other" },
      { subid: "test", title: "Test" },
    ].map((data) => injectSubcategoryId(CategoryIdEnum.OTHER, data)),
  },
};

export const categoriesArr = Object.values(CATEGORIES);

export function getKnownCategoryTitle(categoryId: string): string | null {
  return categoryId in CATEGORIES ? CATEGORIES[categoryId as CategoryIdEnum].title : null;
}

export function getKnownSubcategoryTitle(categoryId: string, subcategorySubId: string): string | null {
  if (categoryId in CATEGORIES) {
    const { subcategories } = CATEGORIES[categoryId as CategoryIdEnum];
    const subcategory = subcategories.find(({ subid }) => subid === subcategorySubId);
    return subcategory?.title || null;
  } else {
    return null;
  }
}

/** Subcategory ids from older metadata/scripts not exposed in the create-market UI. */
export const LEGACY_SUBCATEGORY_IDS = ["sports/football"] as const;

export function getKnownSubcategoryIds(): string[] {
  const arr: string[] = [];
  for (const values in CATEGORIES) {
    if (Object.prototype.hasOwnProperty.call(CATEGORIES, values)) {
      const category = CATEGORIES[values as CategoryIdEnum];
      const { subcategories } = category;
      arr.push(...subcategories.map((subcategory) => subcategory.id));
    }
  }
  return [...arr, ...LEGACY_SUBCATEGORY_IDS];
}

export function getKnownSubcategories(): { [key: string]: boolean } {
  const allSubcategories: { [key: string]: boolean } = {};
  for (const values in CATEGORIES) {
    if (Object.prototype.hasOwnProperty.call(CATEGORIES, values)) {
      const category = CATEGORIES[values as CategoryIdEnum];
      const { subcategories } = category;
      subcategories.forEach((subcategory) => (allSubcategories[subcategory.id] = false));
    }
  }
  return allSubcategories;
}
