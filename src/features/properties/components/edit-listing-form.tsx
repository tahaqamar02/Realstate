"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import LabeledInputField from "@/components/shared/labeled-input-field";
import LabeledSelectField from "@/components/shared/labeled-select-field";
import LabeledTextareaField from "@/components/shared/labeled-textarea-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { assertApiSuccess, parseApiResponse } from "@/lib/api-client";
import {
  AREA_UNIT_SELECT_OPTIONS,
  EDITABLE_LISTING_STATUS_SELECT_OPTIONS,
} from "@/lib/property-form-options";
import { parseFeatureNames, sanitizeUniqueStringList } from "@/lib/property-form-parsers";
import { type ListingStatus, type PropertyFormBaseFields } from "@/lib/property-form-types";
import { CATEGORY_VALUE_OPTIONS, PROPERTY_TYPE_VALUE_OPTIONS, PURPOSE_VALUE_OPTIONS } from "@/lib/search-filters";
import PropertyFeatureToggleGroup from "@/features/properties/components/property-feature-toggle-group";

type ListingFormState = PropertyFormBaseFields & {
  id: string;
  status: ListingStatus;
  imageUrls: string[];
};

export default function EditListingForm({ initialData }: { initialData: ListingFormState }) {
  const [form, setForm] = useState<ListingFormState>(initialData);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");

  async function uploadImages(files: FileList | null) {
    if (!files || files.length === 0) {
      return;
    }

    setUploadError("");
    setMessage("");
    setIsUploading(true);

    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    const response = await fetch(`/api/properties/${form.id}/images`, {
      method: "POST",
      body: formData,
    });

    const payload = await parseApiResponse<{
      urls: string[];
    }>(response);

    let uploadedUrls: string[] = [];

    try {
      const data = assertApiSuccess(payload, "Failed to upload images");
      uploadedUrls = Array.isArray(data.urls)
        ? data.urls.filter((url): url is string => typeof url === "string")
        : [];
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Failed to upload images");
      setIsUploading(false);
      return;
    }

    if (uploadedUrls.length === 0) {
      setUploadError("Failed to upload images");
      setIsUploading(false);
      return;
    }

    setForm((prev) => ({
      ...prev,
      imageUrls: sanitizeUniqueStringList([...prev.imageUrls, ...uploadedUrls]),
    }));

    setIsUploading(false);
  }

  async function removeImage(imageUrl: string) {
    setUploadError("");

    const response = await fetch(`/api/properties/${form.id}/images`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageUrl }),
    });

    const payload = await parseApiResponse(response);

    try {
      assertApiSuccess(payload, "Failed to remove image");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Failed to remove image");
      return;
    }

    setForm((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((url) => url !== imageUrl),
    }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);

    const response = await fetch(`/api/properties/${form.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        beds: form.beds,
        baths: form.baths,
        featureNames: parseFeatureNames(form.featureNamesText),
        imageUrls: form.imageUrls,
      }),
    });

    const payload = await parseApiResponse<{
      id: string;
      title: string;
      updatedAt: string;
    }>(response);

    try {
      assertApiSuccess(payload, "Failed to save listing");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to save listing");
      setIsSaving(false);
      return;
    }

    setMessage("Listing updated successfully.");
    setIsSaving(false);
  }

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Edit Listing</CardTitle>
          <CardDescription>Update your property details and publishing status.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <LabeledInputField
            id="title"
            label="Title"
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          />

          <LabeledTextareaField
            id="description"
            label="Description"
            rows={5}
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <LabeledInputField
              id="city"
              label="City"
              value={form.city}
              onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
            />
            <LabeledInputField
              id="locationText"
              label="Location"
              value={form.locationText}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, locationText: event.target.value }))
              }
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
                setForm((prev) => ({ ...prev, purpose: event.target.value as ListingFormState["purpose"] }))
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
                  propertyCategory: event.target.value as ListingFormState["propertyCategory"],
                }))
              }
              options={CATEGORY_VALUE_OPTIONS}
            />
            <LabeledSelectField
              id="status"
              name="status"
              label="Status"
              className="space-y-2"
              value={form.status}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, status: event.target.value as ListingFormState["status"] }))
              }
              options={EDITABLE_LISTING_STATUS_SELECT_OPTIONS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <LabeledSelectField
              id="propertyType"
              name="propertyType"
              label="Property Type"
              className="space-y-2"
              value={form.propertyType}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  propertyType: event.target.value as ListingFormState["propertyType"],
                }))
              }
              options={PROPERTY_TYPE_VALUE_OPTIONS}
            />
            <LabeledInputField
              id="areaSize"
              label="Area Size"
              value={form.areaSize}
              onChange={(event) => setForm((prev) => ({ ...prev, areaSize: event.target.value }))}
            />
            <LabeledSelectField
              id="areaUnit"
              name="areaUnit"
              label="Area Unit"
              className="space-y-2"
              value={form.areaUnit}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, areaUnit: event.target.value as ListingFormState["areaUnit"] }))
              }
              options={AREA_UNIT_SELECT_OPTIONS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <LabeledInputField
              id="price"
              label="Price (PKR)"
              value={form.price}
              onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
            />
            <LabeledInputField
              id="beds"
              label="Beds"
              value={form.beds}
              onChange={(event) => setForm((prev) => ({ ...prev, beds: event.target.value }))}
            />
            <LabeledInputField
              id="baths"
              label="Baths"
              value={form.baths}
              onChange={(event) => setForm((prev) => ({ ...prev, baths: event.target.value }))}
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

          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="imageUpload">Upload Images</Label>
              <Input
                id="imageUpload"
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => void uploadImages(event.target.files)}
              />
              <p className="text-xs text-muted-foreground">
                Upload JPG/PNG/WebP images (max 8MB per image).
              </p>
            </div>

            {isUploading ? <p className="text-sm text-muted-foreground">Uploading images...</p> : null}
            {uploadError ? <p className="text-sm text-destructive">{uploadError}</p> : null}

            {form.imageUrls.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {form.imageUrls.map((imageUrl) => (
                  <div key={imageUrl} className="overflow-hidden rounded-lg border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt="Listing"
                      className="h-36 w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="flex items-center justify-between gap-2 p-2">
                      <p className="truncate text-xs text-muted-foreground">{imageUrl}</p>
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => void removeImage(imageUrl)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No images uploaded yet.</p>
            )}
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {message ? <p className="text-sm text-primary">{message}</p> : null}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/my-listings">Back to Listings</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href={`/search/${form.id}`}>Preview</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
