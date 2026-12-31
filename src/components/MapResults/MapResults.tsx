import {
  Box,
  Text,
  TableRoot,
  TableBody,
  TableCell,
  TableFooter,
  TableColumnHeader,
  TableHeader,
  TableRow,
} from "@chakra-ui/react";
import React from "react";
import { sumBy } from "lodash";
import { NeighborhoodSummary } from "../../helpers/getNeighborhoodSummaries";

interface MapResultsProps {
  summaries: NeighborhoodSummary[];
  hasActiveFilters: boolean;
}

const percentageColor = (pct: number): string => {
  if (pct >= 75) return "#C53030";
  if (pct >= 40) return "#C05621";
  return "#276749";
};

const Percentage: React.FC<{ part: number; total: number }> = ({ part, total }) => {
  if (total === 0) {
    return (
      <Text as="span" color="gray.400">
        -
      </Text>
    );
  }
  const pct = (part / total) * 100;
  return (
    <Text as="span" color={percentageColor(pct)}>
      {pct.toFixed(1)} %
    </Text>
  );
};

const MapResults: React.FC<MapResultsProps> = ({ summaries, hasActiveFilters }) => {
  const totalTreesCount = sumBy(summaries, "totalTreesCount");
  const matchingTreesCount = sumBy(summaries, "treesCount");
  // Without a filter there is nothing to compare: only the total of each neighborhood
  const columns = ["Barrio", "Totales", ...(hasActiveFilters ? ["Coincidentes", "%"] : [])];

  return (
    <Box
      bg="white"
      rounded="xl"
      border="1px solid"
      borderColor="gray.200"
      boxShadow="sm"
      overflow="hidden"
    >
      {/* Header */}
      <Box bg="teal.500" px={4} py={2.5}>
        <Text fontWeight="semibold" fontSize="sm" color="white">
          Resultados por barrio
        </Text>
      </Box>

      <Box overflowX="auto">
        <TableRoot size="sm" variant="outline">
          <TableHeader>
            <TableRow bg="gray.50">
              {columns.map((column) => (
                <TableColumnHeader
                  key={column}
                  px={3}
                  py={2}
                  fontSize="xs"
                  color="gray.500"
                  fontWeight="semibold"
                  textTransform="uppercase"
                  letterSpacing="wide"
                >
                  {column}
                </TableColumnHeader>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {summaries.map((n) => (
              <TableRow key={n.idNeighborhood} _hover={{ bg: "gray.50" }}>
                <TableCell px={3} py={2} fontSize="sm" fontWeight="medium" color="gray.800">
                  {n.neighborhoodName}
                </TableCell>
                <TableCell px={3} py={2} fontSize="sm" color="gray.600">
                  {n.totalTreesCount}
                </TableCell>
                {hasActiveFilters && (
                  <>
                    <TableCell px={3} py={2} fontSize="sm" color="gray.600">
                      {n.treesCount}
                    </TableCell>
                    <TableCell px={3} py={2} fontSize="sm" fontWeight="semibold">
                      <Percentage part={n.treesCount} total={n.totalTreesCount} />
                    </TableCell>
                  </>
                )}
              </TableRow>
            ))}
          </TableBody>

          <TableFooter>
            <TableRow bg="gray.50" borderTop="2px solid" borderColor="gray.200">
              <TableColumnHeader px={3} py={2} fontSize="sm" fontWeight="bold" color="gray.700">
                Total
              </TableColumnHeader>
              <TableColumnHeader px={3} py={2} fontSize="sm" fontWeight="bold" color="gray.700">
                {totalTreesCount}
              </TableColumnHeader>
              {hasActiveFilters && (
                <>
                  <TableColumnHeader px={3} py={2} fontSize="sm" fontWeight="bold" color="gray.700">
                    {matchingTreesCount}
                  </TableColumnHeader>
                  <TableColumnHeader px={3} py={2} fontSize="sm" fontWeight="bold">
                    <Percentage part={matchingTreesCount} total={totalTreesCount} />
                  </TableColumnHeader>
                </>
              )}
            </TableRow>
          </TableFooter>
        </TableRoot>
      </Box>
    </Box>
  );
};

export default MapResults;
