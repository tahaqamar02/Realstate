export type SearchParamsRecord = Record<string, string | string[] | undefined>;

export function getParamValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parsePageParam(value: string | undefined, fallback = 1) {
  return Math.max(Number(value) || fallback, 1);
}

export function buildPageLink(
  searchParams: SearchParamsRecord,
  page: number,
  basePath: string,
) {
  const params = new URLSearchParams();

  Object.entries(searchParams).forEach(([key, value]) => {
    if (key === "page") {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((entry) => {
        if (entry) {
          params.append(key, entry);
        }
      });
      return;
    }

    if (value) {
      params.set(key, value);
    }
  });

  params.set("page", String(page));
  return `${basePath}?${params.toString()}`;
}