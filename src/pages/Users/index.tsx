import PageMeta from "../../components/common/PageMeta";
import UserManagement from "../../components/factory/UserManagement";

export default function UsersPage() {
  return (
    <>
      <PageMeta
        title="Gestion Utilisateurs | Factory Quality Control"
        description="Gestion des utilisateurs du système de contrôle qualité"
      />
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
          👥 Gestion des Utilisateurs
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Ajouter, modifier et gérer les utilisateurs du système
        </p>
      </div>

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12">
          <UserManagement />
        </div>
      </div>
    </>
  );
}
