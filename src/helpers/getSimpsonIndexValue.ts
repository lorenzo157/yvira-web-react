import { countBy, sum } from "lodash";
import { Tree } from "../types/Tree";

// Returns Simpson's Diversity Index (1 - D), range [0, 1]
// 1 = maximum diversity (all different species), 0 = minimum diversity (all same species)
// Trees without species are left out, as the API does: they are not one more species
export const getSimpsonIndexValue = (trees: Tree[]): number => {
  const counts = Object.values(
    countBy(
      trees.filter((tree) => tree.treeTypeName),
      "treeTypeName",
    ),
  );
  const total = sum(counts);
  if (total < 2) return 0;

  // D = Σ ni*(ni-1) / N*(N-1)
  return 1 - sum(counts.map((count) => count * (count - 1))) / (total * (total - 1));
};
