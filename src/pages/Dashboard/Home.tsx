import PageMeta from "../../components/common/PageMeta";
import DashboardStats from "../../components/factory/DashboardStats";
import ProductionQualityTrendChart from "../../components/charts/ProductionQualityTrendChart";
import ProductionByLineChart from "../../components/charts/ProductionByLineChart";
import DefectDistributionChart from "../../components/charts/DefectDistributionChart";
import AvisUsersStats from "../../components/dashboard/AvisUsersStats";

export default function Home() {
  return (
    <>
      <PageMeta
        title="Dashboard | Factory Quality Control"
        description="Tableau de bord du système de contrôle qualité d'usine"
      />
      
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 mb-2">
              🏭 Dashboard - Contrôle Qualité
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              Vue d'ensemble des statistiques de production et de qualité
            </p>
          </div>
        </div>
      </div>

      {/* Dashboard Container */}
      <div id="dashboard-container">
        {/* Statistics Cards - Full Width */}
        <div className="mb-8">
          <DashboardStats />
        </div>

        {/* Charts - First Row */}
        <div className="mb-8">
          <ProductionQualityTrendChart />
        </div>

        {/* Charts - Second Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <ProductionByLineChart />
          <DefectDistributionChart />
        </div>

        {/* AVIS Users Statistics */}
        <div className="mb-8">
          <AvisUsersStats />
        </div>
      </div>
    </>
  );
}