export enum RoutesURLsEnum {
  HOME = "/",
  SPORTS = "/sports",
  POLITICS = "/politics",
  CRYPTO = "/crypto",
  OTHER = "/other",
  HELP = "/help",
  CREATE_BET = "/make-prediction",
  BETS_PLACED = "/bets-placed",
  OWNED_BETS = "/owned-bets",
  BET = "/m",
  SETTINGS = "/settings",
}

export enum RoutesNamesEnum {
  HOME = "home",
  SPORTS = "sports",
  POLITICS = "politics",
  CRYPTO = "crypto",
  OTHER = "other",
  HELP = "help & docs",
  CREATE_BET = "create market",
  BETS_PLACED = "bets placed",
  OWNED_BETS = "owned bets",
  BET = "bet",
  SETTINGS = "settings",
}

export interface RouteI {
  url: RoutesURLsEnum;
  title: RoutesNamesEnum;
}
