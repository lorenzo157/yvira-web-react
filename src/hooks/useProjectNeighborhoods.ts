import { useEffect, useState } from "react";
import { getNeighborhoodDataForMaps } from "../services/ProjectService";
import { Neighborhood } from "../types/Neighborhood";

export const useProjectNeighborhoods = (idProject: string | undefined) => {
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadNeighborhoods = async () => {
      if (!idProject) return;
      setLoading(true);
      try {
        setNeighborhoods(await getNeighborhoodDataForMaps(Number(idProject)));
      } catch (error) {
        console.error("Error fetching neighborhood data for maps:", error);
        setNeighborhoods([]);
      } finally {
        setLoading(false);
      }
    };
    loadNeighborhoods();
  }, [idProject]);

  return { neighborhoods, loading };
};
