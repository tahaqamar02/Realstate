export type PropertyPurpose = "SELL" | "RENT";

export type PropertyCategory = "HOME" | "COMMERCIAL" | "PLOT";

export type PropertyType =
  | "HOUSE"
  | "FLAT"
  | "UPPER_PORTION"
  | "LOWER_PORTION"
  | "GROUND_FLOOR"
  | "FARM_HOUSE"
  | "PENT_HOUSE"
  | "ROOM"
  | "SHOP"
  | "OFFICE"
  | "RUNNING_SHOWROOM"
  | "RESIDENTIAL_PLOT"
  | "COMMERCIAL_PLOT"
  | "OTHER";

export const AREA_UNIT_VALUES = ["MARLA", "KANAL", "SQ_FT", "SQ_YD"] as const;

export type AreaUnit = (typeof AREA_UNIT_VALUES)[number];

export type PropertyFeatureToggles = {
  isInstallmentAvailable: boolean;
  isRentalOutProperty: boolean;
  isReadyForPossession: boolean;
};

export const PROPERTY_FEATURE_TOGGLE_KEYS = [
  "isInstallmentAvailable",
  "isRentalOutProperty",
  "isReadyForPossession",
] as const;

export type PropertyFeatureToggleKey = (typeof PROPERTY_FEATURE_TOGGLE_KEYS)[number];

export const EDITABLE_LISTING_STATUS_VALUES = ["DRAFT", "ACTIVE", "INACTIVE", "PENDING"] as const;

export type EditableListingStatus = (typeof EDITABLE_LISTING_STATUS_VALUES)[number];

export type ListingStatus =
  | "ACTIVE"
  | "PENDING"
  | "REJECTED"
  | "EXPIRED"
  | "DELETED"
  | "INACTIVE"
  | "DRAFT";

export type PropertyFormBaseFields = {
  title: string;
  description: string;
  city: string;
  locationText: string;
  purpose: PropertyPurpose;
  propertyCategory: PropertyCategory;
  propertyType: PropertyType;
  areaSize: string;
  areaUnit: AreaUnit;
  price: string;
  beds: string;
  baths: string;
  featureNamesText: string;
} & PropertyFeatureToggles;
