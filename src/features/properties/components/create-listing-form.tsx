"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import LabeledInputField from "@/components/shared/labeled-input-field";
import LabeledSelectField from "@/components/shared/labeled-select-field";
import LabeledTextareaField from "@/components/shared/labeled-textarea-field";
import { assertApiSuccess, parseApiResponse } from "@/lib/api-client";
import { AREA_UNIT_SELECT_OPTIONS } from "@/lib/property-form-options";
import { parseFeatureNames, parseImageUrlsText } from "@/lib/property-form-parsers";
import { type PropertyFormBaseFields } from "@/lib/property-form-types";
import { CATEGORY_VALUE_OPTIONS, PROPERTY_TYPE_VALUE_OPTIONS, PURPOSE_VALUE_OPTIONS } from "@/lib/search-filters";
import PropertyFeatureToggleGroup from "@/features/properties/components/property-feature-toggle-group";

type NewListingState = PropertyFormBaseFields & {
  imageUrlsText: string;
};

const initialState: NewListingState = {
  title: "",
  description: "",
  city: "",
  locationText: "",
  purpose: "SELL",
  propertyCategory: "HOME",
  propertyType: "HOUSE",
  areaSize: "",
  areaUnit: "MARLA",
  price: "",
  beds: "",
  baths: "",
  isInstallmentAvailable: false,
  isRentalOutProperty: false,
  isReadyForPossession: false,
  featureNamesText: "",
  imageUrlsText: "",
};

export default function CreateListingForm() {
  const router = useRouter();
  const [form, setForm] = useState<NewListingState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const response = await fetch("/api/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        beds: form.beds,
        baths: form.baths,
        featureNames: parseFeatureNames(form.featureNamesText),
        imageUrls: parseImageUrlsText(form.imageUrlsText),
      }),
    });

    const payload = await parseApiResponse<{
      id: string;
      title: string;
      status: string;
    }>(response);

    try {
      const data = assertApiSuccess(payload, "Failed to create listing");

      if (!data.id) {
        setError("Failed to create listing");
        setIsSubmitting(false);
        return;
      }

      router.push(`/dashboard/my-listings/${data.id}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to create listing");
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <div className="rounded-2xl border bg-white p-6 shadow-sm" style={{ borderColor: "#e5e7eb" }}>
        <h2 className="font-semibold" style={{ color: "#0A2342" }}>Post New Property</h2>
        <p className="mb-6 mt-0.5 text-xs text-gray-400">
          Create your listing. You can upload local images on the next screen after creation.
        </p>
        <div className="grid gap-4">
          <LabeledInputField
            id="title"
            label="Title"
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="Modern 5 Marla House in DHA"
          />

          <LabeledTextareaField
            id="description"
            label="Description"
            rows={5}
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="Describe your property with key highlights..."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <LabeledInputField
              id="city"
              label="City"
              value={form.city}
              onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
              placeholder="Lahore"
            />
            <LabeledInputField
              id="locationText"
              label="Location"
              value={form.locationText}
              onChange={(event) => setForm((prev) => ({ ...prev, locationText: event.target.value }))}
              placeholder="DHA Phase 6"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <LabeledSelectField
              id="purpose"
              name="purpose"
              label="Purpose"
              className="space-y-2"
              value={form.purpose}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, purpose: event.target.value as NewListingState["purpose"] }))
              }
              options={PURPOSE_VALUE_OPTIONS}
            />
            <LabeledSelectField
              id="propertyCategory"
              name="propertyCategory"
              label="Category"
              className="space-y-2"
              value={form.propertyCategory}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  propertyCategory: event.target.value as NewListingState["propertyCategory"],
                }))
              }
              options={CATEGORY_VALUE_OPTIONS}
            />
            <LabeledSelectField
              id="propertyType"
              name="propertyType"
              label="Property Type"
              className="space-y-2"
              value={form.propertyType}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  propertyType: event.target.value as NewListingState["propertyType"],
                }))
              }
              options={PROPERTY_TYPE_VALUE_OPTIONS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <LabeledInputField
              id="areaSize"
              label="Area Size"
              value={form.areaSize}
              onChange={(event) => setForm((prev) => ({ ...prev, areaSize: event.target.value }))}
              placeholder="5"
            />
            <div className="space-y-2">
              <LabeledSelectField
                id="areaUnit"
                name="areaUnit"
                label="Area Unit"
                className="space-y-2"
                value={form.areaUnit}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, areaUnit: event.target.value as NewListingState["areaUnit"] }))
                }
                options={AREA_UNIT_SELECT_OPTIONS}
              />
            </div>
            <LabeledInputField
              id="price"
              label="Price (PKR)"
              value={form.price}
              onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
              placeholder="25000000"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <LabeledInputField
              id="beds"
              label="Beds"
              value={form.beds}
              onChange={(event) => setForm((prev) => ({ ...prev, beds: event.target.value }))}
              placeholder="4"
            />
            <LabeledInputField
              id="baths"
              label="Baths"
              value={form.baths}
              onChange={(event) => setForm((prev) => ({ ...prev, baths: event.target.value }))}
              placeholder="4"
            />
          </div>

          <PropertyFeatureToggleGroup
            values={form}
            onToggle={(key, checked) =>
              setForm((prev) => ({ ...prev, [key]: checked }))
            }
          />

          <LabeledTextareaField
            id="featureNamesText"
            label="Features (one per line or comma separated)"
            rows={4}
            value={form.featureNamesText}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, featureNamesText: event.target.value }))
            }
          />

          <div className="space-y-2">
            <LabeledTextareaField
              id="imageUrlsText"
              label="Initial Image URLs (optional, one URL per line)"
              rows={4}
              value={form.imageUrlsText}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, imageUrlsText: event.target.value }))
              }
            />
          <p className="text-xs text-gray-400">
              After creation, you can upload local images directly from the edit page.
            </p>
          </div>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 rounded-lg px-6 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: "#0A2342" }}
            >
              {isSubmitting ? "Creating..." : "Create Listing"}
            </button>
            <Link
              href="/dashboard/my-listings"
              className="inline-flex h-11 items-center rounded-lg border px-5 text-sm font-semibold transition hover:bg-gray-50"
              style={{ borderColor: "#0A2342", color: "#0A2342" }}
            >
              Back to Listings
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
