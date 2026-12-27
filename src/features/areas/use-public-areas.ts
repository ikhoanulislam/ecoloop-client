"use client";

import { useEffect, useState } from "react";
import { getPublicAreas } from "./area.api";
import type { ServiceArea } from "./area.types";

export function usePublicAreas() {

  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  function reload() {
    setRevision(value => value + 1);
  }

  useEffect(() => {

    let cancelled = false;

    async function load() {

      setLoading(true);
      setError("");

      try {

        const first = await getPublicAreas({
          page: 1,
          limit: 100,
          sort: "city"
        });

        const records = [...first.data];

        for (
          let page = 2;
          page <= first.pagination.totalPages;
          page++
        ) {

          if (cancelled) return;

          const result = await getPublicAreas({
            page,
            limit: 100,
            sort: "city"
          });

          records.push(...result.data);
        }

        if (cancelled) return;

        const unique = Array.from(
          new Map(
            records.map(area => [area._id, area])
          ).values()
        );

        setAreas(unique.filter(area => area.active));

      } catch (error) {

        if (cancelled) return;

        setAreas([]);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load service areas."
        );

      } finally {

        if (!cancelled) setLoading(false);

      }
    }

    void load();

    return () => {
      cancelled = true;
    };

  }, [revision]);

  return {
    areas,
    loading,
    error,
    reload
  };
}
