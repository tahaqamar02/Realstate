"use client";

import CreateListingForm from "@/features/properties/components/create-listing-form";
import DashboardPageHeader from "@/components/shared/dashboard-page-header";

export default function PostPropertyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <DashboardPageHeader
        title="Post a Property"
        description="Fill in the details below to list your property."
      />

      <CreateListingForm />
    </div>
  );
}
