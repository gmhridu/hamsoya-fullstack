import { PAGINATION } from "@/lib/constants";
import {
  createSearchParamsCache,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
} from "nuqs/server";

export const categoryParams = {
  page: parseAsInteger
    .withDefault(PAGINATION.PAGE)
    .withOptions({ clearOnDefault: true }),

  limit: parseAsInteger
    .withDefault(PAGINATION.LIMIT)
    .withOptions({ clearOnDefault: true }),

  search: parseAsString.withDefault("").withOptions({ clearOnDefault: true }),

  is_active: parseAsBoolean
    .withDefault(true)
    .withOptions({ clearOnDefault: true }),

  sorted_by: parseAsString
    .withDefault("created_at")
    .withOptions({ clearOnDefault: true }),

  sort_order: parseAsString
    .withDefault("desc")
    .withOptions({ clearOnDefault: true }),
};

export const categoryParamsCache = createSearchParamsCache(categoryParams);
