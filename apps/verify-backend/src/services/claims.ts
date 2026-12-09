export type AttributeInRangeStatement = {
  type: "AttributeInRange";
  attributeTag: "dob";
  lower: string;
  upper: string;
};

export type AttributeNotInSetStatement = {
  type: "AttributeNotInSet";
  attributeTag: "countryOfResidence";
  set: string[];
};

export type ClaimStatement =
  | AttributeInRangeStatement
  | AttributeNotInSetStatement;

export type RequestedClaims = {
  type: "identity";
  source: ["identityCredential"];
  issuers: string[];
  statements: ClaimStatement[];
};

const DOB_LOWER = "19000101";

const TESTNET_ISSUERS = [
  "did:ccd:testnet:idp:0",
  "did:ccd:testnet:idp:1",
  "did:ccd:testnet:idp:2",
  "did:ccd:testnet:idp:3",
] as const;

export function getDobUpperBound(requiredAge: number, now: Date = new Date()): string {
  const year = now.getUTCFullYear() - requiredAge;
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export function buildRequestedClaims(options: {
  requiredAge: number;
  blockedCountries: string[];
  now?: Date;
  concordiumNetwork?: "testnet" | "mainnet";
}): RequestedClaims {
  const now = options.now ?? new Date();
  const issuers =
    options.concordiumNetwork === "mainnet"
      ? ([] as string[])
      : [...TESTNET_ISSUERS];

  const statements: ClaimStatement[] = [
    {
      type: "AttributeInRange",
      attributeTag: "dob",
      lower: DOB_LOWER,
      upper: getDobUpperBound(options.requiredAge, now),
    },
  ];

  if (options.blockedCountries.length > 0) {
    statements.push({
      type: "AttributeNotInSet",
      attributeTag: "countryOfResidence",
      set: options.blockedCountries,
    });
  }

  return {
    type: "identity",
    source: ["identityCredential"],
    issuers,
    statements,
  };
}