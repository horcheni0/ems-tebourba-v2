import PageMeta from "../../components/common/PageMeta";
import ClientManagement from "../../components/factory/ClientManagement";

export default function ClientsPage() {
  return (
    <>
      <PageMeta
        title="Gestion Clients | EMS Quality Control"
        description="Gestion des clients et cartes clients du système de contrôle qualité"
      />
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
          👥 Gestion des Clients
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Ajouter, modifier et gérer les clients et leurs cartes
        </p>
      </div>

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12">
          <ClientManagement />
        </div>
      </div>
    </>
  );
}
