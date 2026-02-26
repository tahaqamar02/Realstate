import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import EditListingForm from "@/features/properties/components/edit-listing-form";

export default async function ListingEditPlaceholderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { id } = await params;

  if (!session?.user?.id) {
    notFound();
  }

  const listing = await prisma.property.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
    select: {
      id: true,
      title: true,
      description: true,
      city: true,
      locationText: true,
      purpose: true,
      propertyCategory: true,
      propertyType: true,
      areaSize: true,
      areaUnit: true,
      price: true,
      beds: true,
      baths: true,
      status: true,
      isInstallmentAvailable: true,
      isRentalOutProperty: true,
      isReadyForPossession: true,
      images: {
        orderBy: { sortOrder: "asc" },
        select: { imageUrl: true },
      },
      features: {
        orderBy: { featureName: "asc" },
        select: { featureName: true },
      },
    },
  });

  if (!listing) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl">
      <EditListingForm
        initialData={{
          id: listing.id,
          title: listing.title,
          description: listing.description,
          city: listing.city,
          locationText: listing.locationText ?? "",
          purpose: listing.purpose,
          propertyCategory: listing.propertyCategory,
          propertyType: listing.propertyType,
          areaSize: listing.areaSize.toString(),
          areaUnit: listing.areaUnit,
          price: listing.price.toString(),
          beds: listing.beds?.toString() ?? "",
          baths: listing.baths?.toString() ?? "",
          status: listing.status,
          isInstallmentAvailable: listing.isInstallmentAvailable,
          isRentalOutProperty: listing.isRentalOutProperty,
          isReadyForPossession: listing.isReadyForPossession,
          featureNamesText: listing.features.map((feature) => feature.featureName).join("\n"),
          imageUrls: listing.images.map((image) => image.imageUrl),
        }}
      />
    </div>
  );
}
