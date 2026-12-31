import { FC, useMemo } from "react";
import { NeighborhoodSummary } from "../../helpers/getNeighborhoodSummaries";
import { Flex } from "@chakra-ui/react";
import { Chart, ChartData } from "chart.js";
import { Bar } from "react-chartjs-2";

interface Props {
  summaries: NeighborhoodSummary[];
}

const valueLabelsPlugin = {
  id: "simpsonValueLabels",
  afterDatasetsDraw(chart: Chart) {
    const { ctx } = chart;
    const meta = chart.getDatasetMeta(0);
    meta.data.forEach((bar: any, index: number) => {
      const value = chart.data.datasets[0].data[index] as number;
      if (value == null) return;
      const label = value.toFixed(2);
      ctx.save();
      ctx.font = "bold 12px sans-serif";
      ctx.textBaseline = "middle";
      if (bar.x - bar.base > 40) {
        ctx.fillStyle = "white";
        ctx.textAlign = "right";
        ctx.fillText(label, bar.x - 6, bar.y);
      } else {
        ctx.fillStyle = "#333";
        ctx.textAlign = "left";
        ctx.fillText(label, bar.x + 4, bar.y);
      }
      ctx.restore();
    });
  },
};

const SimpsonChart: FC<Props> = ({ summaries }) => {
  const data: ChartData<"bar", (number | null)[], string> = useMemo(() => {
    return {
      labels: summaries.map((n) => n.neighborhoodName),
      datasets: [
        {
          data: summaries.map((n) => n.simpsonIndex ?? null),
          label: "Índice",
          backgroundColor: "teal",
        },
      ],
    };
  }, [summaries]);
  return (
    <Flex justifyContent={"center"} alignItems={"center"}>
      <Bar
        plugins={[valueLabelsPlugin]}
        options={{
          indexAxis: "y" as const,
          responsive: true,
          scales: {
            x: {
              stacked: true,
              beginAtZero: true,
              suggestedMin: 0,
              max: 1,
            },
            y: {
              stacked: true,
            },
          },
          plugins: {
            title: {
              display: true,
              text: "Índice de Simpson por barrio",
            },
            legend: {
              display: false,
              position: "right" as const,
            },
          },
        }}
        data={data}
      />
    </Flex>
  );
};

export default SimpsonChart;
