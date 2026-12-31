import React, { FC, useMemo } from "react";
import { Tree } from "../../types/Tree";
import { groupBy } from "lodash";
import { stringToRGBColor } from "../../helpers/stringToRGBColor";
import { Flex } from "@chakra-ui/react";
import { ChartData } from "chart.js";
import { Bar } from "react-chartjs-2";

interface Props {
  trees: Tree[];
}

// Each range includes its start and not its end. The last one has no end
const RANGE_STARTS: number[] = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const RANGE_LABELS = RANGE_STARTS.map((start, index) =>
  index < RANGE_STARTS.length - 1 ? `${start} a ${RANGE_STARTS[index + 1]}` : `${start} o más`,
);

// It is saved in meters. The rounding is for values like 0.29, which multiplied by 100 gives 28.999999999999996
const dchInCm = (tree: Tree): number => Math.round(Number(tree.dch ?? 0) * 10000) / 100;

const DAPChart: FC<Props> = ({ trees }) => {
  const data: ChartData<"bar", number[], string> = useMemo(() => {
    const measuredTrees = trees.filter((tree) => dchInCm(tree) > 0);
    const treeSpecies: Record<string, Tree[]> = groupBy(
      measuredTrees,
      (tree: Tree) => tree.treeTypeName || "Especie no especificada",
    );

    return {
      labels: RANGE_LABELS,
      datasets: Object.entries(treeSpecies).map(([species, ownTrees]) => {
        const counts = RANGE_STARTS.map(() => 0);
        ownTrees.forEach((tree) => {
          counts[Math.min(Math.floor(dchInCm(tree) / 10), counts.length - 1)] += 1;
        });
        return { label: species, data: counts, backgroundColor: stringToRGBColor(species) };
      }),
    };
  }, [trees]);

  return (
    <Flex justifyContent={"center"} alignItems={"center"}>
      <Bar
        options={{
          scales: {
            x: {
              title: { display: true, text: "DCH (cm)" },
            },
            y: {
              beginAtZero: true,
              ticks: { precision: 0 },
              title: { display: true, text: "Árboles" },
            },
          },
          responsive: true,
          plugins: {
            legend: {
              display: true,
              position: "bottom",
            },
            title: {
              display: true,
              text: "Distribución de DCH por especie",
            },
            tooltip: {
              callbacks: {
                label: (item) => `${item.dataset.label}: ${item.raw} árboles`,
              },
            },
          },
        }}
        data={data}
      />
    </Flex>
  );
};

export default DAPChart;
