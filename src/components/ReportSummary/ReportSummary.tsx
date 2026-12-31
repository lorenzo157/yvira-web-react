import { Badge, Box, Flex, Separator, Text } from "@chakra-ui/react";
import { FC } from "react";
import { sumBy } from "lodash";
import { NeighborhoodSummary } from "../../helpers/getNeighborhoodSummaries";
import { riskWithLevel } from "../../utils/riskLevel";

interface Props {
  name?: string;
  summaries: NeighborhoodSummary[];
  hasActiveFilters: boolean;
}

const SectionTitle: FC<{ label: string }> = ({ label }) => (
  <Text
    fontSize="xs"
    fontWeight="bold"
    color="teal.600"
    textTransform="uppercase"
    letterSpacing="wide"
    mb={1}
  >
    {label}
  </Text>
);

const NeighborhoodRow: FC<{ name: string; value: React.ReactNode }> = ({ name, value }) => (
  <Flex justify="space-between" align="center" py={0.5}>
    <Text
      fontSize="sm"
      color="gray.600"
      flex={1}
      mr={2}
      overflow="hidden"
      textOverflow="ellipsis"
      whiteSpace="nowrap"
    >
      {name}
    </Text>
    <Text fontSize="sm" fontWeight="semibold" color="gray.800">
      {value}
    </Text>
  </Flex>
);

const Section: FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <Box>
    <SectionTitle label={title} />
    {children}
  </Box>
);

const excludedOf = (totalTreesCount: number, treesCount: number): string => {
  const excluded = totalTreesCount - treesCount;
  return totalTreesCount > 0
    ? `${excluded} (${((excluded / totalTreesCount) * 100).toFixed(1)} %)`
    : "0";
};

const ReportSummary: FC<Props> = ({ name, summaries, hasActiveFilters }) => {
  const totalGeneral = sumBy(summaries, "treesCount");

  return (
    <Box
      bg="white"
      rounded="xl"
      border="1px solid"
      borderColor="gray.200"
      boxShadow="sm"
      overflow="hidden"
      h="100%"
      display="flex"
      flexDirection="column"
    >
      {/* Header */}
      <Box bg="teal.500" px={4} py={2.5}>
        <Text
          fontWeight="bold"
          fontSize="sm"
          color="white"
          overflow="hidden"
          textOverflow="ellipsis"
          whiteSpace="nowrap"
        >
          {name ?? "Resumen por barrio"}
        </Text>
      </Box>

      <Box px={4} py={3} overflowY="auto" flex={1} display="flex" flexDirection="column" gap={3}>
        {/* No results banner */}
        {hasActiveFilters && totalGeneral === 0 && (
          <Box
            bg="yellow.50"
            border="1px solid"
            borderColor="yellow.300"
            rounded="lg"
            px={3}
            py={2}
          >
            <Text fontSize="sm" color="yellow.800" fontWeight="medium">
              Ningún árbol coincide con los filtros aplicados.
            </Text>
          </Box>
        )}

        {/* Árboles totales */}
        <Section title={hasActiveFilters ? "Árboles coincidentes" : "Cantidad de árboles"}>
          {summaries.map((n) => (
            <NeighborhoodRow
              key={n.idNeighborhood}
              name={n.neighborhoodName}
              value={n.treesCount}
            />
          ))}
          <Flex justify="space-between" mt={1} pt={1} borderTop="1px solid" borderColor="gray.100">
            <Text fontSize="sm" fontWeight="bold" color="teal.700">
              Total
            </Text>
            <Badge colorScheme="teal" fontSize="sm" px={2}>
              {totalGeneral}
            </Badge>
          </Flex>
        </Section>

        <Separator />

        {/* Especie predominante */}
        <Section title="Especie predominante">
          {summaries.map((n) => (
            <NeighborhoodRow
              key={n.idNeighborhood}
              name={n.neighborhoodName}
              value={n.predominantSpecies ?? "N/A"}
            />
          ))}
        </Section>

        <Separator />

        {/* Riesgo predominante */}
        <Section title="Riesgo predominante">
          {summaries.map((n) => (
            <NeighborhoodRow
              key={n.idNeighborhood}
              name={n.neighborhoodName}
              value={riskWithLevel(n.predominantRisk)}
            />
          ))}
        </Section>

        <Separator />

        {/* Índice de Simpson */}
        <Section title="Índice de Simpson">
          {summaries.map((n) => (
            <NeighborhoodRow
              key={n.idNeighborhood}
              name={n.neighborhoodName}
              value={n.simpsonIndex?.toFixed(2) ?? "N/A"}
            />
          ))}
        </Section>

        {/* Filtrados — solo cuando hay filtro activo */}
        {hasActiveFilters && (
          <>
            <Separator borderColor="orange.200" />
            <Box bg="orange.50" rounded="lg" p={3} border="1px solid" borderColor="orange.100">
              <SectionTitle label="Árboles excluidos por filtro" />
              {summaries.map((n) => (
                <NeighborhoodRow
                  key={n.idNeighborhood}
                  name={n.neighborhoodName}
                  value={excludedOf(n.totalTreesCount, n.treesCount)}
                />
              ))}
              <Flex
                justify="space-between"
                mt={1}
                pt={1}
                borderTop="1px solid"
                borderColor="orange.200"
              >
                <Text fontSize="sm" fontWeight="bold" color="orange.700">
                  Total excluidos
                </Text>
                <Badge colorScheme="orange" fontSize="sm" px={2}>
                  {excludedOf(sumBy(summaries, "totalTreesCount"), totalGeneral)}
                </Badge>
              </Flex>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};

export default ReportSummary;
