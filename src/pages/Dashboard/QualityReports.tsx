import { useState } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import PageMeta from "../../components/common/PageMeta";
import Select from "../../components/form/Select";
import Button from "../../components/ui/button/Button";

export default function QualityReports() {
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedPeriod, setSelectedPeriod] = useState("month");

  const departments = [
    { value: "all", label: "Tous les départements" },
    { value: "smd", label: "SMD" },
    { value: "pth", label: "PTH" },
  ];

  const periods = [
    { value: "week", label: "Cette semaine" },
    { value: "month", label: "Ce mois" },
    { value: "quarter", label: "Ce trimestre" },
    { value: "year", label: "Cette année" },
  ];

  // Mock data for detailed reports
  const defectByMachine = {
    series: [44, 55, 13, 43, 22, 15, 8, 12],
    labels: ["MPM", "MSR", "PANA", "PHY", "GSM", "SUMSUNG", "FOUR", "AOI"],
  };

  const complianceTrend = {
    series: [
      {
        name: "SMD",
        data: [94, 95, 93, 96, 94, 95, 97, 94, 95, 96, 94, 95],
      },
      {
        name: "PTH",
        data: [96, 97, 95, 98, 96, 97, 99, 96, 97, 98, 96, 97],
      },
    ],
    categories: [
      "Jan", "Fév", "Mar", "Avr", "Mai", "Jun",
      "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"
    ],
  };

  const rejectRateByOperator = {
    series: [
      {
        name: "Taux de Rejet (%)",
        data: [1.2, 1.8, 0.9, 2.1, 1.5, 1.3, 1.7, 0.8],
      },
    ],
    categories: ["Soumaya", "Takwa", "Ahmed", "Fatima", "Karim", "Amina", "Hassan", "Layla"],
  };

  const pieChartOptions: ApexOptions = {
    chart: {
      type: "pie",
    },
    labels: defectByMachine.labels,
    colors: ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6", "#ec4899", "#06b6d4"],
    legend: {
      position: "bottom",
    },
    dataLabels: {
      enabled: true,
      formatter: function (val, opts) {
        const value = typeof val === 'number' ? val : 0;
        return opts.w.globals.labels[opts.seriesIndex] + ": " + value.toFixed(1) + "%";
      },
    },
  };

  const lineChartOptions: ApexOptions = {
    chart: {
      type: "line",
      toolbar: {
        show: false,
      },
    },
    colors: ["#3b82f6", "#22c55e"],
    stroke: {
      curve: "smooth",
      width: 3,
    },
    xaxis: {
      categories: complianceTrend.categories,
    },
    yaxis: {
      title: {
        text: "Taux de Conformité (%)",
      },
      min: 90,
      max: 100,
    },
    legend: {
      position: "top",
    },
  };

  const barChartOptions: ApexOptions = {
    chart: {
      type: "bar",
      toolbar: {
        show: false,
      },
    },
    colors: ["#ef4444"],
    plotOptions: {
      bar: {
        horizontal: true,
        dataLabels: {
          position: "top",
        },
      },
    },
    xaxis: {
      categories: rejectRateByOperator.categories,
      title: {
        text: "Taux de Rejet (%)",
      },
    },
    yaxis: {
      title: {
        text: "Opérateurs",
      },
    },
  };

  return (
    <>
      <PageMeta
        title="Rapports Qualité | Analyses Détaillées"
        description="Rapports détaillés et analyses de qualité pour SMD et PTH"
      />
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
          Rapports de Qualité
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Analyses détaillées et rapports de performance qualité
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Département
          </label>
          <Select
            defaultValue={selectedDepartment}
            onChange={setSelectedDepartment}
            options={departments}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Période
          </label>
          <Select
            defaultValue={selectedPeriod}
            onChange={setSelectedPeriod}
            options={periods}
          />
        </div>
        <div className="flex items-end">
          <Button>
            Générer Rapport
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Defects by Machine */}
        <div className="col-span-12 lg:col-span-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="mb-4">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
                Défauts par Machine
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Répartition des défauts par machine/processus
              </p>
            </div>
            <ReactApexChart
              options={pieChartOptions}
              series={defectByMachine.series}
              type="pie"
              height={350}
            />
          </div>
        </div>

        {/* Compliance Trend */}
        <div className="col-span-12 lg:col-span-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="mb-4">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
                Tendance de Conformité
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Évolution du taux de conformité par département
              </p>
            </div>
            <ReactApexChart
              options={lineChartOptions}
              series={complianceTrend.series}
              type="line"
              height={350}
            />
          </div>
        </div>

        {/* Reject Rate by Operator */}
        <div className="col-span-12">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="mb-4">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
                Taux de Rejet par Opérateur
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Performance individuelle des opérateurs
              </p>
            </div>
            <ReactApexChart
              options={barChartOptions}
              series={rejectRateByOperator.series}
              type="bar"
              height={400}
            />
          </div>
        </div>

        {/* Summary Statistics */}
        <div className="col-span-12">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              Résumé Statistique
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="text-2xl font-bold text-red-600 dark:text-red-400">2.1%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Taux de Rejet Moyen</div>
              </div>
              <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">1.5%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Taux de Défaut Moyen</div>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">95.3%</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Taux de Conformité</div>
              </div>
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">21,400</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Produit</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
