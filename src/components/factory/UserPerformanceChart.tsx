import { useState, useEffect } from "react";
import { Users, Star, AlertTriangle } from "lucide-react";
import { factoryAPI } from "../../services/api";

interface UserData {
  id: string;
  nom: string;
  prenom: string;
  role: string;
  note: number;
  produced: number;
  failed: number;
  failureRate: number;
}

export default function UserPerformanceChart() {
  const [userData, setUserData] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchUserPerformance();
  }, []);

  const fetchUserPerformance = async () => {
    try {
      setLoading(true);
      const response = await factoryAPI.getUserPerformance();
      if (response.success) {
        setUserData(response.data);
      } else {
        setError("Erreur lors du chargement des données");
      }
    } catch (error) {
      console.error("Error fetching user performance:", error);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-800 dark:bg-red-900/20 md:p-6">
        <div className="flex items-center">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
          <span className="text-red-800 dark:text-red-200">{error}</span>
        </div>
      </div>
    );
  }

  if (userData.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
            <Users className="w-5 h-5 inline mr-2" />
            Performance des Utilisateurs
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Statistiques de performance par utilisateur
          </p>
        </div>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Aucune donnée de performance disponible
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
          <Users className="w-5 h-5 inline mr-2" />
          Performance des Utilisateurs
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Statistiques de performance par utilisateur
        </p>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {userData.map((user) => (
          <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/30 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {user.prenom.charAt(0)}{user.nom.charAt(0)}
                </span>
              </div>
              <div>
                <div className="font-medium text-gray-800 dark:text-white">
                  {user.prenom} {user.nom}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {user.role}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Rating */}
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-medium text-gray-800 dark:text-white">
                  {user.note.toFixed(1)}/10
                </span>
              </div>

              {/* Production */}
              <div className="text-right">
                <div className="text-sm font-medium text-gray-800 dark:text-white">
                  {user.produced.toLocaleString()}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Produites</div>
              </div>

              {/* Failure Rate */}
              <div className="text-right">
                <div className={`text-sm font-medium ${
                  user.failureRate > 2 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                }`}>
                  {user.failureRate.toFixed(2)}%
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Défaut</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-semibold text-gray-800 dark:text-white">
              {userData.length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Utilisateurs</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-gray-800 dark:text-white">
              {(userData.reduce((sum, user) => sum + user.note, 0) / userData.length).toFixed(1)}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Note Moy.</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-gray-800 dark:text-white">
              {userData.reduce((sum, user) => sum + user.produced, 0).toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Total Produit</div>
          </div>
        </div>
      </div>
    </div>
  );
}
