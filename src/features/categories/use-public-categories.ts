"use client";

import { useCallback, useEffect, useState } from "react";
import { getPublicCategories } from "./category.api";
import type { Category } from "./category.types";

export function usePublicCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const reload = useCallback(() => {
    setRevision(value => value + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const first = await getPublicCategories({
          page: 1,
          limit: 100,
          sort: "name"
        });

        const records = [...first.data];

        for (
          let page = 2;
          page <= first.pagination.totalPages;
          page++
        ) {
          if (cancelled) return;

          const result = await getPublicCategories({
            page,
            limit: 100,
            sort: "name"
          });

          records.push(...result.data);
        }

        if (!cancelled) {
          setCategories(
            Array.from(
              new Map(
                records
                  .filter(item => item.active)
                  .map(item => [item._id, item])
              ).values()
            )
          );
        }

      } catch (error) {
        if (!cancelled) {
          setCategories([]);
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load waste categories."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [revision]);

  return { categories, loading, error, reload };
}
