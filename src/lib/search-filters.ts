export const PURPOSE_VALUES = ["SELL", "RENT"] as const;
export const CATEGORY_VALUES = ["HOME", "COMMERCIAL", "PLOT"] as const;
export const PROPERTY_TYPE_VALUES = [
  "HOUSE",
  "FLAT",
  "UPPER_PORTION",
  "LOWER_PORTION",
  "GROUND_FLOOR",
  "FARM_HOUSE",
  "PENT_HOUSE",
  "ROOM",
  "SHOP",
  "OFFICE",
  "RUNNING_SHOWROOM",
  "RESIDENTIAL_PLOT",
  "COMMERCIAL_PLOT",
  "OTHER",
] as const;

export const PURPOSE_VALUE_OPTIONS = PURPOSE_VALUES.map((value) => ({ value, label: value }));
export const CATEGORY_VALUE_OPTIONS = CATEGORY_VALUES.map((value) => ({ value, label: value }));
export const PROPERTY_TYPE_VALUE_OPTIONS = PROPERTY_TYPE_VALUES.map((value) => ({ value, label: value }));

export const PURPOSE_SELECT_OPTIONS = [
  { value: "", label: "Any Purpose" },
  ...PURPOSE_VALUE_OPTIONS,
];

export const CATEGORY_SELECT_OPTIONS = [
  { value: "", label: "Any Category" },
  ...CATEGORY_VALUE_OPTIONS,
];

export const PROPERTY_TYPE_SELECT_OPTIONS = [
  { value: "", label: "Any Type" },
  ...PROPERTY_TYPE_VALUE_OPTIONS,
];
