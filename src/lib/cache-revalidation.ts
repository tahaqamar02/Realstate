import { revalidatePath } from "next/cache";
import { bumpRedisCacheVersion } from "@/lib/redis-cache";

const PUBLIC_SEARCH_CACHE_VERSION_KEY = "cache:public-search:version";
const PUBLIC_PROPERTY_DETAIL_CACHE_VERSION_KEY = "cache:public-detail:version";

export function revalidatePublicPropertyReadPaths(propertyId: string) {
  revalidatePath("/search");
  revalidatePath(`/search/${propertyId}`);
  void bumpRedisCacheVersion(PUBLIC_SEARCH_CACHE_VERSION_KEY);
  void bumpRedisCacheVersion(PUBLIC_PROPERTY_DETAIL_CACHE_VERSION_KEY);
}
