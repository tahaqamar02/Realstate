import {
  AREA_UNIT_VALUES,
  EDITABLE_LISTING_STATUS_VALUES,
  PROPERTY_FEATURE_TOGGLE_KEYS,
  type PropertyFeatureToggleKey,
} from "@/lib/property-form-types";

export { AREA_UNIT_VALUES, EDITABLE_LISTING_STATUS_VALUES };

export const AREA_UNIT_SELECT_OPTIONS = AREA_UNIT_VALUES.map((value) => ({
  value,
  label: value,
}));

export const EDITABLE_LISTING_STATUS_SELECT_OPTIONS = EDITABLE_LISTING_STATUS_VALUES.map((value) => ({
  value,
  label: value,
}));

const PROPERTY_FEATURE_TOGGLE_LABELS: Record<PropertyFeatureToggleKey, string> = {
  isInstallmentAvailable: "Installment Available",
  isRentalOutProperty: "Rental Out Property",
  isReadyForPossession: "Ready for Possession",
};

export const PROPERTY_FEATURE_TOGGLE_FIELDS = PROPERTY_FEATURE_TOGGLE_KEYS.map((key) => ({
  key,
  label: PROPERTY_FEATURE_TOGGLE_LABELS[key],
}));
