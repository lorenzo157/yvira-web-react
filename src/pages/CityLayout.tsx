import { FC, useEffect, useState } from "react";
import { Grid, GridItem } from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import { Project } from "../types/Project";
import { MapComponent } from "../components/Map/MapComponent";
import MapFilters from "../components/MapFilters/MapFilters";
import Charts from "../components/Charts/Charts";
import CenteredText from "../components/CenteredText/CenteredText";
import { getMapCenter } from "../helpers/getMapCenter";
import { useFetchTrees } from "../hooks/useFetchTrees";
import { useProjectNeighborhoods } from "../hooks/useProjectNeighborhoods";
import { getProjectById } from "../services/ProjectService";

const CityLayout: FC = () => {
  const { idProject } = useParams<{ idProject: string }>();
  const [project, setProject] = useState<Project>();
  const { neighborhoods, loading: isLoadingNeighborhoods } = useProjectNeighborhoods(idProject);
  const {
    trees,
    hasActiveFilters,
    loading: isLoadingTrees,
    applyFilters,
  } = useFetchTrees(idProject);

  // Without neighborhoods the map is centered on the trees, so it has to wait for them
  const hasNeighborhoods = neighborhoods.length > 0;
  const isMapReady =
    !isLoadingNeighborhoods && (hasNeighborhoods || hasActiveFilters || !isLoadingTrees);

  useEffect(() => {
    if (!idProject) return;
    getProjectById(Number(idProject))
      .then(setProject)
      .catch(() => {});
  }, [idProject]);

  return (
    <Grid
      h={{ base: "auto", lg: "100vh" }}
      bgColor="#EFF2F9"
      templateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 3fr) minmax(0, 2fr)" }}
      overflow={{ base: "visible", lg: "hidden" }}
    >
      {/* Left: Map */}
      <GridItem h={{ base: "60vh", lg: "100%" }} p={4}>
        {isMapReady ? (
          <MapComponent
            trees={trees}
            center={getMapCenter(
              hasNeighborhoods ? neighborhoods.flatMap((n) => n.coordinates) : trees,
            )}
            showTrees={true}
            neighborhoods={neighborhoods}
            showPopup={true}
          />
        ) : (
          <CenteredText text="Cargando mapa..." />
        )}
      </GridItem>

      {/* Right: Filters + Report (scrollable) */}
      <GridItem
        h={{ base: "auto", lg: "100%" }}
        overflowY={{ base: "visible", lg: "auto" }}
        display="flex"
        flexDir="column"
        gap={4}
        p={4}
      >
        <MapFilters idProject={Number(idProject)} onApplyFilters={applyFilters} />
        <Charts
          project={project}
          trees={trees}
          neighborhoods={neighborhoods}
          hasActiveFilters={hasActiveFilters}
          isLoading={isLoadingNeighborhoods || isLoadingTrees}
        />
      </GridItem>
    </Grid>
  );
};

export default CityLayout;
