import React, { FC, useEffect, useState } from "react";
import { Flex, Grid, GridItem } from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import { findAllTreesByIdProject } from "../services/ProjectService";
import { Tree } from "../types/Tree";
import { MapComponent } from "../components/Map/MapComponent";
import CenteredText from "../components/CenteredText/CenteredText";
import TreeDetails from "../components/TreeDetails";
import TreeSelect from "../components/TreeSelect/TreeSelect";
import { getMapCenter } from "../helpers/getMapCenter";
import { getTreeDetailsByIdProject } from "../services/TreeService";

const TreeLayout: FC = () => {
  const { idProject, idUnitWork } = useParams<{ idProject: string; idUnitWork?: string }>();
  const [trees, setTrees] = useState<Tree[]>([]);
  const [selectedTree, setSelectedTree] = useState<Tree | undefined>(undefined);
  const [loadingTrees, setLoadingTrees] = useState(true);

  // Estados para detalles del árbol
  const [treeDetails, setTreeDetails] = useState<Tree | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [errorDetails, setErrorDetails] = useState(false);

  // Cargar árboles del proyecto o, si se abrió desde una unidad de trabajo, solo los de su barrio
  useEffect(() => {
    const fetchTrees = async () => {
      setLoadingTrees(true);
      try {
        const trees = await findAllTreesByIdProject(Number(idProject), Number(idUnitWork) || 0);
        setTrees(trees);
        setSelectedTree(trees[0]);
      } catch (error) {
        console.error("Error al obtener los árboles:", error);
      } finally {
        setLoadingTrees(false);
      }
    };
    fetchTrees();
  }, [idProject, idUnitWork]);

  // Cargar detalles cuando cambia el árbol seleccionado
  useEffect(() => {
    if (!selectedTree) {
      setTreeDetails(null);
      return;
    }

    let isCurrent = true;
    const fetchDetails = async () => {
      setLoadingDetails(true);
      setErrorDetails(false);
      try {
        const details = await getTreeDetailsByIdProject(Number(idProject), selectedTree.idTree);
        if (isCurrent) setTreeDetails(details);
      } catch (error) {
        if (!isCurrent) return;
        setErrorDetails(true);
        setTreeDetails(null);
        console.error("Error al obtener detalles del árbol:", error);
      } finally {
        if (isCurrent) setLoadingDetails(false);
      }
    };

    fetchDetails();
    return () => {
      isCurrent = false;
    };
  }, [selectedTree, idProject]);

  if (trees.length === 0) {
    return (
      <Flex h="60vh" bgColor="#EFF2F9">
        <CenteredText text={loadingTrees ? "Cargando mapa..." : "No hay árboles para mostrar"} />
      </Flex>
    );
  }

  return (
    <Flex h={{ base: "auto", lg: "100vh" }} bgColor="#EFF2F9" flexDir="column">
      <Flex py={2} px={{ base: 4, lg: 6 }}>
        <TreeSelect trees={trees} selectedTree={selectedTree} onChange={setSelectedTree} />
      </Flex>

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
            trees={trees}
            center={getMapCenter(trees)}
            onTreeSelect={setSelectedTree}
            selectedTree={selectedTree}
          />
        </GridItem>

        <GridItem
          h={{ base: "auto", lg: "100%" }}
          minH={0}
          overflowY={{ base: "visible", lg: "auto" }}
        >
          {loadingDetails ? (
            <CenteredText text="Cargando detalles del árbol..." />
          ) : errorDetails ? (
            <CenteredText text="Error al obtener los detalles del árbol" />
          ) : treeDetails ? (
            <TreeDetails tree={treeDetails} />
          ) : (
            <CenteredText text="Seleccione un árbol" />
          )}
        </GridItem>
      </Grid>
    </Flex>
  );
};

export default TreeLayout;
