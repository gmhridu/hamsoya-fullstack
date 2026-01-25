import { PAGINATION } from "@/lib/constants";
import {
  createSearchParamsCache,
  parseAsInteger,
  parseAsString,
} from "nuqs/server";

export const productParams = {
  page: parseAsInteger
    .withDefault(PAGINATION.PAGE)
    .withOptions({ clearOnDefault: true }),

  limit: parseAsInteger
    .withDefault(PAGINATION.LIMIT)
    .withOptions({ clearOnDefault: true }),

  search: parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
};

export const productParamsCache = createSearchParamsCache(productParams);
