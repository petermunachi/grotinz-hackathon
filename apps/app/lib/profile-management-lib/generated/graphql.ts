export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: string;
  String: string;
  Boolean: boolean;
  Int: number;
  Float: number;
  BigDecimal: string;
  BigInt: string;
  Bytes: string;
};

export type CurrentProfileUpdatedEvent = {
  __typename?: 'CurrentProfileUpdatedEvent';
  blockNumber: Scalars['BigInt'];
  id: Scalars['ID'];
  newHash: Scalars['String'];
  oldHash: Scalars['String'];
  timestamp: Scalars['BigInt'];
  transactionHash: Scalars['Bytes'];
  user: Scalars['Bytes'];
};

export type GlobalStats = {
  __typename?: 'GlobalStats';
  id: Scalars['ID'];
  lastReviewAt?: Maybe<Scalars['BigInt']>;
  lastSubmissionAt?: Maybe<Scalars['BigInt']>;
  totalApprovedProfiles: Scalars['Int'];
  totalPendingSubmissions: Scalars['Int'];
  totalRejectedSubmissions: Scalars['Int'];
  totalReviewers: Scalars['Int'];
  totalSubmissions: Scalars['Int'];
  totalUsers: Scalars['Int'];
  updatedAt: Scalars['BigInt'];
  updatedAtBlock: Scalars['BigInt'];
};

export type ProfileReviewedEvent = {
  __typename?: 'ProfileReviewedEvent';
  blockNumber: Scalars['BigInt'];
  id: Scalars['ID'];
  ipfsHash: Scalars['String'];
  rejectionReason?: Maybe<Scalars['String']>;
  reviewer: Scalars['Bytes'];
  status: Scalars['String'];
  timestamp: Scalars['BigInt'];
  transactionHash: Scalars['Bytes'];
  user: Scalars['Bytes'];
};

export type ProfileSubmission = {
  __typename?: 'ProfileSubmission';
  id: Scalars['ID'];
  ipfsHash: Scalars['String'];
  rejectionReason?: Maybe<Scalars['String']>;
  reviewedAt?: Maybe<Scalars['BigInt']>;
  reviewedAtBlock?: Maybe<Scalars['BigInt']>;
  reviewedBy?: Maybe<Scalars['Bytes']>;
  reviewedTransaction?: Maybe<Scalars['Bytes']>;
  status: Scalars['String'];
  submittedAt: Scalars['BigInt'];
  submittedAtBlock: Scalars['BigInt'];
  submittedTransaction: Scalars['Bytes'];
  user: Scalars['String'];
};

export type ProfileSubmittedEvent = {
  __typename?: 'ProfileSubmittedEvent';
  blockNumber: Scalars['BigInt'];
  id: Scalars['ID'];
  ipfsHash: Scalars['String'];
  timestamp: Scalars['BigInt'];
  transactionHash: Scalars['Bytes'];
  user: Scalars['Bytes'];
};

export type Reviewer = {
  __typename?: 'Reviewer';
  address: Scalars['Bytes'];
  createdAt: Scalars['BigInt'];
  createdAtBlock: Scalars['BigInt'];
  firstReviewAt?: Maybe<Scalars['BigInt']>;
  id: Scalars['ID'];
  lastReviewAt?: Maybe<Scalars['BigInt']>;
  totalApprovals: Scalars['Int'];
  totalRejections: Scalars['Int'];
  totalReviews: Scalars['Int'];
  updatedAt: Scalars['BigInt'];
};

export type User = {
  __typename?: 'User';
  address: Scalars['Bytes'];
  approvedSubmissions: Scalars['Int'];
  createdAt: Scalars['BigInt'];
  createdAtBlock: Scalars['BigInt'];
  currentProfileApprovedAt?: Maybe<Scalars['BigInt']>;
  currentProfileApprovedAtBlock?: Maybe<Scalars['BigInt']>;
  currentProfileHash?: Maybe<Scalars['String']>;
  firstSubmissionAt?: Maybe<Scalars['BigInt']>;
  hasApprovedProfile: Scalars['Boolean'];
  id: Scalars['ID'];
  lastSubmissionAt?: Maybe<Scalars['BigInt']>;
  pendingSubmissions: Scalars['Int'];
  rejectedSubmissions: Scalars['Int'];
  totalSubmissions: Scalars['Int'];
  updatedAt: Scalars['BigInt'];
};
