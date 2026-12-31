import { useEffect, useRef, useState } from "react";
import { getFilteredTrees } from "../services/TreeService";
import { Tree } from "../types/Tree";
import { findAllTreesByIdProject } from "../services/ProjectService";
import { apiErrorMessage } from "../utils/apiErrorMessage";
import { toaster } from "../utils/toaster";

export const useFetchTrees = (idProject: string | undefined) => {
  const [allTrees, setAllTrees] = useState<Tree[]>([]);
  // Trees that match the filter, or null if there is no filter
  const [matchingTrees, setMatchingTrees] = useState<Tree[] | null>(null);
  const [loadingAll, setLoadingAll] = useState<boolean>(true);
  const [filtering, setFiltering] = useState<boolean>(false);
  const lastRequest = useRef(0);

  useEffect(() => {
    const fetchTrees = async () => {
      if (!idProject) return;
      setLoadingAll(true);
      setMatchingTrees(null);
      try {
        setAllTrees(await findAllTreesByIdProject(Number(idProject)));
      } catch (error) {
        console.error("Error al obtener los árboles:", error);
      } finally {
        setLoadingAll(false);
      }
    };
    fetchTrees();
  }, [idProject]);

  const applyFilters = async (filters: Record<string, string[]>) => {
    // Only the answer to the last click counts
    const request = ++lastRequest.current;
    if (!idProject || Object.values(filters).every((values) => values.length === 0)) {
      setMatchingTrees(null);
      setFiltering(false);
      return;
    }

    setFiltering(true);
    try {
      const filteredTrees = await getFilteredTrees(Number(idProject), filters);
      if (request === lastRequest.current) setMatchingTrees(filteredTrees);
    } catch (error) {
      if (request !== lastRequest.current) return;
      toaster.create({
        title: apiErrorMessage(error, "No se pudieron aplicar los filtros. Intente nuevamente."),
        type: "error",
      });
    } finally {
      if (request === lastRequest.current) setFiltering(false);
    }
  };

  return {
    trees: matchingTrees ?? allTrees,
    hasActiveFilters: matchingTrees !== null,
    loading: loadingAll || filtering,
    applyFilters,
  };
};
