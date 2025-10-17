import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

export default function QualityTrendsChart() {
  const series = [
    {
      name: "Taux de Rejet (%)",
      data: [2.1, 2.3, 2.0, 2.5, 2.2, 2.4, 2.1, 2.3, 2.0, 2.2, 2.1, 2.3],
    },
    {
      name: "Taux de Défaut (%)",
      data: [1.5, 1.8, 1.3, 1.6, 1.4, 1.7, 1.5, 1.6, 1.2, 1.5, 1.4, 1.5],
    },
  ];

  const options: ApexOptions = {
    chart: {
      type: "line",
      toolbar: {
        show: false,
      },
      dropShadow: {
        enabled: true,
        color: "#000",
        top: 18,
        left: 7,
        blur: 10,
        opacity: 0.2,
      },
    },
    colors: ["#ef4444", "#f97316"],
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: "smooth",
      width: 3,
    },
    title: {
      text: "Évolution des Taux de Qualité",
      align: "left",
      style: {
        fontSize: "16px",
        fontWeight: "bold",
      },
    },
    grid: {
      borderColor: "#e7e7e7",
      row: {
        colors: ["#f3f3f3", "transparent"],
        opacity: 0.5,
      },
    },
    markers: {
      size: 4,
      colors: ["#ef4444", "#f97316"],
      strokeColors: "#fff",
      strokeWidth: 2,
      hover: {
        size: 7,
      },
    },
    xaxis: {
      categories: [
        "Jan", "Fév", "Mar", "Avr", "Mai", "Jun",
        "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"
      ],
      title: {
        text: "Mois",
      },
    },
    yaxis: {
      title: {
        text: "Pourcentage (%)",
      },
      min: 0,
      max: 5,
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      floating: true,
      offsetY: -25,
      offsetX: -5,
    },
    tooltip: {
      y: {
        formatter: function (val) {
          return val + "%";
        },
      },
    },
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <div className="mb-4">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
          Tendances de Qualité
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Évolution des taux de rejet et de défaut sur 12 mois
        </p>
      </div>
      <ReactApexChart
        options={options}
        series={series}
        type="line"
        height={350}
      />
    </div>
  );
}
