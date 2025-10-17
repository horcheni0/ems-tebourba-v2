import QualityDataEntry from "../../components/quality/QualityDataEntry";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function QualityDataEntryPage() {
  const navigate = useNavigate();

  const handleBackToDashboard = () => {
    navigate("/");
  };

  return (
    <>
      <PageMeta
        title="Saisie des Données | Dashboard Qualité"
        description="Formulaire de saisie des données de contrôle qualité SMD et PTH"
      />
      
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
            📝 Saisie des Données de Qualité
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Enregistrement des contrôles qualité pour les lignes SMD et PTH
          </p>
        </div>
        
        <Button
          onClick={handleBackToDashboard}
          variant="outline"
          className="flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Retour au Dashboard
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12">
          <QualityDataEntry />
        </div>
      </div>
    </>
  );
}
