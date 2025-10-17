import PageMeta from "../../components/common/PageMeta";
import DailyProductionForm from "../../components/factory/DailyProductionForm";

export default function DailyProductionPage() {
  return (
    <>
      <PageMeta
        title="Production Quotidienne | Factory Quality Control"
        description="Saisie des données de production quotidienne par ligne et composant"
      />
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
          🏭 Production Quotidienne
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Enregistrement des données de production par ligne, composant et utilisateur
        </p>
      </div>

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12">
          <DailyProductionForm />
        </div>
      </div>
    </>
  );
}
