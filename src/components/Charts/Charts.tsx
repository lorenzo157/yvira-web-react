import React, { useMemo, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Box, Button, Flex, Grid, Text } from "@chakra-ui/react";
import TreeSpinner from "../TreeSpinner/TreeSpinner";
import SpeciesChart from "./SpeciesChart";
import DAPChart from "./DAPChart";
import RiskChart from "./RiskChart";
import SimpsonChart from "./SimpsonChart";
import { useReactToPrint } from "react-to-print";
import { sumBy } from "lodash";
import { getCurrentFormattedDate } from "../../helpers/getFormattedDate";
import { getNeighborhoodSummaries } from "../../helpers/getNeighborhoodSummaries";
import ReportSummary from "../ReportSummary/ReportSummary";
import MapResults from "../MapResults/MapResults";
import { Tree } from "../../types/Tree";
import { Neighborhood } from "../../types/Neighborhood";
import { Project } from "../../types/Project";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const ReportCard: React.FC<{ children: React.ReactNode; title?: string }> = ({
  children,
  title,
}) => (
  <Box
    bg="white"
    rounded="xl"
    border="1px solid"
    borderColor="gray.200"
    boxShadow="sm"
    overflow="hidden"
  >
    {title && (
      <Box bg="teal.500" px={4} py={2.5}>
        <Text fontWeight="semibold" fontSize="sm" color="white">
          {title}
        </Text>
      </Box>
    )}
    <Box p={4}>{children}</Box>
  </Box>
);

// Two charts per row if there is room (it depends on the width of the report, not of the screen)
const COLUMNS = "repeat(auto-fit, minmax(min(320px, 100%), 1fr))";

interface ChartsProps {
  project?: Project;
  trees: Tree[];
  neighborhoods: Neighborhood[];
  hasActiveFilters: boolean;
  isLoading: boolean;
}

const Charts = ({ project, trees, neighborhoods, hasActiveFilters, isLoading }: ChartsProps) => {
  const componentRef = useRef<HTMLDivElement>(null);
  const title = project?.projectName ?? "Arbolado urbano";
  const place = [project?.cityName, project?.provinceName].filter(Boolean).join(", ");

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    // Name of the file when it is saved as PDF, which can't have "/" nor ":"
    documentTitle: `Reporte ${title} ${getCurrentFormattedDate()}`.replace(/[/:]/g, "-"),
    pageStyle: `
      @page { size: A4 portrait; margin: 12mm; }
      @media print {
        body { -webkit-print-color-adjust: exact; }
        .report-grid { break-inside: avoid; }
        * { overflow: visible !important; }
        canvas { max-width: 100% !important; height: auto !important; }
        ::-webkit-scrollbar { display: none !important; }
      }
    `,
  });

  const summaries = useMemo(
    () => getNeighborhoodSummaries(neighborhoods, trees),
    [neighborhoods, trees],
  );
  const treesOutside = trees.length - sumBy(summaries, "treesCount");
  // The neighborhoods of the report are the ones that have a unit of work
  const hasNeighborhoods = neighborhoods.length > 0;

  if (isLoading) {
    return (
      <Flex flex="1" justifyContent="center" alignItems="center">
        <TreeSpinner />
      </Flex>
    );
  }

  return (
    <Flex
      flex="1"
      flexDirection="column"
      alignItems="center"
      p={{ base: 0, lg: 4 }}
      gap={6}
      bg="#EFF2F9"
      w="100%"
    >
      {/* Printable report */}
      <Box ref={componentRef} w="100%" maxW="960px" display="flex" flexDirection="column" gap={6}>
        {/* Report header */}
        <Box
          bg="white"
          rounded="xl"
          border="1px solid"
          borderColor="gray.200"
          boxShadow="sm"
          px={6}
          py={4}
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          gap={4}
        >
          <Box minW={0}>
            <Text fontSize="xl" fontWeight="bold" color="teal.600">
              {title}
            </Text>
            {place && (
              <Text fontSize="sm" color="gray.600">
                {place}
              </Text>
            )}
            <Text fontSize="sm" color="gray.500">
              Reporte generado el {getCurrentFormattedDate()}
            </Text>
          </Box>
          <Box
            bg="teal.500"
            color="white"
            px={3}
            py={1}
            rounded="full"
            fontSize="xs"
            fontWeight="semibold"
            whiteSpace="nowrap"
          >
            {trees.length} árboles
          </Box>
        </Box>

        {hasActiveFilters && (
          <Text fontSize="sm" color="gray.700">
            Reporte con filtros: solo cuenta los árboles que coinciden con los filtros aplicados.
          </Text>
        )}
        {!hasNeighborhoods && (
          <Text fontSize="sm" color="gray.700">
            Este proyecto todavía no tiene unidades de trabajo. Al generarlas, el reporte también
            muestra los resultados por barrio.
          </Text>
        )}
        {hasNeighborhoods && treesOutside > 0 && (
          <Text fontSize="sm" color="gray.700">
            {treesOutside} de los {trees.length} árboles no están en ninguno de estos barrios:
            cuentan en los gráficos por especie y por DCH, pero no en las tablas por barrio.
          </Text>
        )}

        {/* Summary + Table */}
        {hasNeighborhoods && (
          <Grid templateColumns={COLUMNS} gap={6} className="report-grid">
            <ReportSummary summaries={summaries} hasActiveFilters={hasActiveFilters} />
            <MapResults summaries={summaries} hasActiveFilters={hasActiveFilters} />
          </Grid>
        )}

        {/* Charts */}
        <Grid templateColumns={COLUMNS} gap={6} className="report-grid">
          <ReportCard title="Distribución por especie">
            <SpeciesChart trees={trees} />
          </ReportCard>
          <ReportCard title="Distribución por DCH">
            <DAPChart trees={trees} />
          </ReportCard>
        </Grid>

        {hasNeighborhoods && (
          <Grid templateColumns={COLUMNS} gap={6} className="report-grid">
            <ReportCard title="Distribución por riesgo">
              <RiskChart neighborhoods={neighborhoods} trees={trees} />
            </ReportCard>
            <ReportCard title="Índice de Simpson">
              <SimpsonChart summaries={summaries} />
            </ReportCard>
          </Grid>
        )}
      </Box>

      {/* Print button outside the printable area */}
      <Button
        bg="#1A865F"
        color="white"
        _hover={{ bg: "teal.500" }}
        onClick={handlePrint}
        size="md"
        px={8}
      >
        Imprimir reporte
      </Button>
    </Flex>
  );
};

export default Charts;
