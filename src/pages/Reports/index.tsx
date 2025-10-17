import PageMeta from "../../components/common/PageMeta";
import ReportsAndFilters from "../../components/factory/ReportsAndFilters";

export default function ReportsPage() {
  return (
    <>
      <PageMeta
        title="Filtres et Rapports | Factory Quality Control"
        description="Filtrage et analyse des données de production avec rapports détaillés"
      />
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
          📊 Filtres et Rapports
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Analyse et filtrage des données de production par utilisateur, ligne et code
        </p>
      </div>

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12">
          <ReportsAndFilters />
        </div>
      </div>
    </>
  );
}
