import { countBy, groupBy, orderBy } from "lodash";
import { Neighborhood } from "../types/Neighborhood";
import { Tree } from "../types/Tree";
import { getSimpsonIndexValue } from "./getSimpsonIndexValue";

export interface NeighborhoodSummary {
  idNeighborhood: number;
  neighborhoodName: string;
  /** Trees of the neighborhood, whatever the filter */
  totalTreesCount: number;
  /** Trees that match the filter (all of them if there is no filter) */
  treesCount: number;
  predominantSpecies?: string;
  predominantRisk?: number;
  /** Undefined if there are no trees */
  simpsonIndex?: number;
}

const mostRepeated = (values: (string | number)[]): string | undefined => {
  const counts = Object.entries(countBy(values)).map(([value, count]) => ({ value, count }));
  // If two are repeated the same number of times: the highest risk, or the first species alphabetically
  const isNumber = typeof values[0] === "number";
  return orderBy(
    counts,
    ["count", ({ value }) => (isNumber ? Number(value) : value)],
    ["desc", isNumber ? "desc" : "asc"],
  )[0]?.value;
};

// One row for each neighborhood, calculated from the trees that the report is showing
export const getNeighborhoodSummaries = (
  neighborhoods: Neighborhood[],
  trees: Tree[],
): NeighborhoodSummary[] => {
  const treesByNeighborhood = groupBy(trees, "idNeighborhood");

  return neighborhoods.map(({ idNeighborhood, neighborhoodName, additionalInfo }) => {
    const ownTrees = treesByNeighborhood[idNeighborhood] ?? [];
    const species = ownTrees.flatMap((tree) => tree.treeTypeName || []);
    const risks = ownTrees.flatMap((tree) => tree.risk ?? []).map(Number);
    const predominantRisk = mostRepeated(risks);

    return {
      idNeighborhood,
      neighborhoodName,
      totalTreesCount: additionalInfo?.totalTreesCount ?? 0,
      treesCount: ownTrees.length,
      predominantSpecies: mostRepeated(species),
      predominantRisk: predominantRisk === undefined ? undefined : Number(predominantRisk),
      simpsonIndex: ownTrees.length > 0 ? getSimpsonIndexValue(ownTrees) : undefined,
    };
  });
};
