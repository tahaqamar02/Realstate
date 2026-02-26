export type MyListingsSortOption = "newest" | "views" | "price_desc" | "price_asc";
export type FavoritesSortOption = "newest" | "oldest";
export type ListingsStatusOption = "ALL" | "ACTIVE" | "INACTIVE" | "DRAFT" | "PENDING" | "REJECTED" | "EXPIRED";

export const myListingsSortOptions: MyListingsSortOption[] = ["newest", "views", "price_desc", "price_asc"];
export const favoritesSortOptions: FavoritesSortOption[] = ["newest", "oldest"];
export const listingsStatusOptions: ListingsStatusOption[] = ["ALL", "ACTIVE", "INACTIVE", "DRAFT", "PENDING", "REJECTED", "EXPIRED"];

export function isMyListingsSortOption(value: string): value is MyListingsSortOption {
  return myListingsSortOptions.includes(value as MyListingsSortOption);
}

export function isFavoritesSortOption(value: string): value is FavoritesSortOption {
  return favoritesSortOptions.includes(value as FavoritesSortOption);
}

export function isListingsStatusOption(value: string): value is ListingsStatusOption {
  return listingsStatusOptions.includes(value as ListingsStatusOption);
}

export const myListingsSortLabelMap: Record<MyListingsSortOption, string> = {
  newest: "Newest",
  views: "Most Viewed",
  price_desc: "Price: High to Low",
  price_asc: "Price: Low to High",
};

export const listingsStatusLabelMap: Record<ListingsStatusOption, string> = {
  ALL: "All",
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  DRAFT: "Draft",
  PENDING: "Pending",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

export const favoritesSortLabelMap: Record<FavoritesSortOption, string> = {
  newest: "Recently Saved",
  oldest: "Oldest Saved",
};

export const listingsStatusSelectOptions = listingsStatusOptions.map((value) => ({
  value,
  label: value,
}));

export const myListingsSortSelectOptions = myListingsSortOptions.map((value) => ({
  value,
  label: myListingsSortLabelMap[value],
}));

export const favoritesSortSelectOptions = favoritesSortOptions.map((value) => ({
  value,
  label: favoritesSortLabelMap[value],
}));
