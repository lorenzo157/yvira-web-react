import { FC, useEffect, useMemo, useState } from "react";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import NeighborhoodSelect from "../components/NeighborhoodSelect/NeighborhoodSelect";
import { MapComponent } from "../components/Map/MapComponent";
import MapFilters from "../components/MapFilters/MapFilters";
import ReportSummary from "../components/ReportSummary/ReportSummary";
import CenteredText from "../components/CenteredText/CenteredText";
import { getMapCenter } from "../helpers/getMapCenter";
import { getNeighborhoodSummaries } from "../helpers/getNeighborhoodSummaries";
import { useFetchTrees } from "../hooks/useFetchTrees";
import { useProjectNeighborhoods } from "../hooks/useProjectNeighborhoods";

const NeighborhoodLayout: FC = () => {
  const { idProject } = useParams<{ idProject: string }>();
  const { neighborhoods, loading: isLoadingNeighborhoods } = useProjectNeighborhoods(idProject);
  const {
    trees,
    hasActiveFilters,
    loading: isLoadingTrees,
    applyFilters,
  } = useFetchTrees(idProject);
  const [showTrees, setShowTrees] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  const options = useMemo(() => neighborhoods.map((n) => n.neighborhoodName), [neighborhoods]);

  useEffect(() => setSelectedOptions(options), [options]);

  const visibleNeighborhoods = useMemo(
    () => neighborhoods.filter((n) => selectedOptions.includes(n.neighborhoodName)),
    [neighborhoods, selectedOptions],
  );
  const visibleTrees = useMemo(() => {
    const ids = new Set(visibleNeighborhoods.map((n) => n.idNeighborhood));
    return trees.filter((tree) => tree.idNeighborhood && ids.has(tree.idNeighborhood));
  }, [trees, visibleNeighborhoods]);
  const summaries = useMemo(
    () => getNeighborhoodSummaries(visibleNeighborhoods, visibleTrees),
    [visibleNeighborhoods, visibleTrees],
  );

  if (isLoadingNeighborhoods) {
    return (
      <Flex h="60vh" bgColor="#EFF2F9">
        <CenteredText text="Cargando mapa..." />
      </Flex>
    );
  }

  if (neighborhoods.length === 0) {
    return (
      <Flex h="60vh" bgColor="#EFF2F9">
        <CenteredText text="Este proyecto no tiene barrios para mostrar. Primero hay que generar sus unidades de trabajo." />
      </Flex>
    );
  }

  return (
    <Flex h={{ base: "auto", lg: "100vh" }} bgColor="#EFF2F9" flexDir="column">
      <NeighborhoodSelect
        showTrees={showTrees}
        setShowTrees={setShowTrees}
        options={options}
        selectedOptions={selectedOptions}
        setSelectedOptions={setSelectedOptions}
      />

      <Grid
        flex={1}
        minH={0}
        gap={6}
        templateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 2fr) minmax(0, 1fr)" }}
        px={{ base: 4, lg: 6 }}
        pb="10"
        overflow={{ base: "visible", lg: "hidden" }}
      >
        <GridItem h={{ base: "60vh", lg: "100%" }} minH={0}>
          <MapComponent
            center={getMapCenter(neighborhoods.flatMap((n) => n.coordinates))}
            trees={showTrees ? visibleTrees : []}
            neighborhoods={visibleNeighborhoods}
            showPopup={true}
            zoom={14}
          />
        </GridItem>

        <GridItem
          h={{ base: "auto", lg: "100%" }}
          minH={0}
          overflowY={{ base: "visible", lg: "auto" }}
          display="flex"
          flexDir="column"
          gap={4}
        >
          <MapFilters idProject={Number(idProject)} onApplyFilters={applyFilters} />

          {isLoadingTrees ? (
            <CenteredText text="Cargando información del barrio..." />
          ) : (
            <ReportSummary
              name={`Barrios: ${selectedOptions.join(" | ")}`}
              summaries={summaries}
              hasActiveFilters={hasActiveFilters}
            />
          )}
        </GridItem>
      </Grid>
    </Flex>
  );
};

export default NeighborhoodLayout;
