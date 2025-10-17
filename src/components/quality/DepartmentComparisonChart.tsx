import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

export default function DepartmentComparisonChart() {
  const series = [
    {
      name: "Taux de Rejet (%)",
      data: [2.3, 1.9],
    },
    {
      name: "Taux de Défaut (%)",
      data: [1.8, 1.2],
    },
    {
      name: "Taux de Conformité (%)",
      data: [94.5, 96.2],
    },
  ];

  const options: ApexOptions = {
    chart: {
      type: "bar",
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "55%",
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    xaxis: {
      categories: ["SMD", "PTH"],
      title: {
        text: "Départements",
      },
    },
    yaxis: [
      {
        title: {
          text: "Pourcentage (%)",
        },
        min: 0,
        max: 100,
      },
    ],
    fill: {
      opacity: 1,
    },
    tooltip: {
      y: {
        formatter: function (val) {
          return val + "%";
        },
      },
    },
    colors: ["#ef4444", "#f97316", "#22c55e"],
    legend: {
      position: "top",
      horizontalAlign: "center",
    },
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <div className="mb-4">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
          Comparaison par Département
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Métriques de qualité SMD vs PTH
        </p>
      </div>
      <ReactApexChart
        options={options}
        series={series}
        type="bar"
        height={350}
      />
    </div>
  );
}
