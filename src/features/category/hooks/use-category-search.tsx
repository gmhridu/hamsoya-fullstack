

import { PAGINATION } from "@/lib/constants";
import { useEffect, useRef, useState } from "react";

interface UseCategorySearchProps<
  T extends {
    search: string;
    page: number;
    limit: number;
  }
> {
  params: T;
  setParams: (params: T) => void;
  debounceMs?: number;
}

export const useCategorySearch = <
  T extends {
    search: string;
    page: number;
    limit: number;
  }
>({
  params,
  setParams,
  debounceMs = 500,
}: UseCategorySearchProps<T>) => {
  const [localSearch, setLocalSearch] = useState(params.search);
  const paramsRef = useRef(params);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    if (localSearch === "" && paramsRef.current.search !== "") {
      setParams({
        ...paramsRef.current,
        search: "",
        page: PAGINATION.PAGE,
      });
      return;
    }

    const timer = setTimeout(() => {
      if (localSearch !== paramsRef.current.search) {
        setParams({
          ...paramsRef.current,
          search: localSearch,
          page: PAGINATION.PAGE,
        });
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [localSearch, setParams, debounceMs]);

  useEffect(() => {
    setLocalSearch(params.search);
  }, [params.search]);

  return {
    searchValue: localSearch,
    onSearchValue: setLocalSearch,
  };
};
