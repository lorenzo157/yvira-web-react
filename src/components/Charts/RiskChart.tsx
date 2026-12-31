import React, { FC, useMemo } from "react";
import { Tree } from "../../types/Tree";
import { Flex } from "@chakra-ui/react";
import { Bar } from "react-chartjs-2";
import { ChartData, TooltipItem } from "chart.js";
import { Neighborhood } from "../../types/Neighborhood";
import { groupBy } from "lodash";
import { getRiskLevel, NO_RISK_COLOR, RISK_LEVELS } from "../../utils/riskLevel";

interface Props {
  trees: Tree[];
  neighborhoods: Neighborhood[];
}

const RiskChart: FC<Props> = ({ trees, neighborhoods }) => {
  const data: ChartData<"bar", number[], string> = useMemo(() => {
    const treesByNeighborhood = groupBy(trees, "idNeighborhood");

    // Each tree is in only one of these groups, so the bar of a neighborhood adds up to 100 %
    const groups = [
      ...RISK_LEVELS.map(({ name, range, color }) => ({
        name,
        label: `${name} (${range})`,
        color,
      })),
      { name: undefined, label: "Sin riesgo calculado", color: NO_RISK_COLOR },
    ];

    return {
      labels: neighborhoods.map((n) => n.neighborhoodName),
      datasets: groups.map(({ name, label, color }) => ({
        label,
        backgroundColor: color,
        data: neighborhoods.map((n) => {
          const ownTrees = treesByNeighborhood[n.idNeighborhood] ?? [];
          if (ownTrees.length === 0) return 0;
          const count = ownTrees.filter((tree) => getRiskLevel(tree.risk)?.name === name).length;
          return (count / ownTrees.length) * 100;
        }),
      })),
    };
  }, [trees, neighborhoods]);

  return (
    <Flex justifyContent={"center"} alignItems={"center"}>
      <Bar
        options={{
          responsive: true,
          scales: {
            x: {
              stacked: true,
            },
            y: {
              stacked: true,
              beginAtZero: true,
              max: 100,
              title: { display: true, text: "% de árboles" },
            },
          },
          plugins: {
            legend: {
              position: "bottom",
            },
            title: {
              display: true,
              text: "Distribución de riesgo por barrio",
            },
            tooltip: {
              callbacks: {
                label: (item: TooltipItem<"bar">) =>
                  `${item.dataset.label}: ${Number(item.raw).toFixed(1)} %`,
              },
            },
          },
        }}
        data={data}
      />
    </Flex>
  );
};

export default RiskChart;
