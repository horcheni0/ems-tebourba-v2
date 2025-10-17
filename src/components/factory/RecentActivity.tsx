import { useState, useEffect } from "react";
import { Activity, Clock, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { factoryAPI } from "../../services/api";

interface ActivityData {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  status: "success" | "warning" | "error" | "info";
  user?: string;
  line?: number;
}

export default function RecentActivity() {
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRecentActivity();
  }, []);

  const fetchRecentActivity = async () => {
    try {
      setLoading(true);
      const response = await factoryAPI.getRecentActivity();
      if (response.success) {
        setActivities(response.data);
      } else {
        setError("Erreur lors du chargement des données");
      }
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case "error":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Activity className="w-4 h-4 text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "warning":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "error":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      default:
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const activityTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - activityTime.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "À l'instant";
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`;
    if (diffInMinutes < 1440) return `Il y a ${Math.floor(diffInMinutes / 60)}h`;
    return `Il y a ${Math.floor(diffInMinutes / 1440)}j`;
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

  if (activities.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
            <Activity className="w-5 h-5 inline mr-2" />
            Activité Récente
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Dernières activités et alertes du système
          </p>
        </div>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Aucune activité récente
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
          <Activity className="w-5 h-5 inline mr-2" />
          Activité Récente
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Dernières activités et alertes du système
        </p>
      </div>

      <div className="space-y-4 max-h-96 overflow-y-auto">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800/30 rounded-lg">
            <div className="flex-shrink-0 mt-1">
              {getStatusIcon(activity.status)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(activity.status)}`}>
                  {activity.type}
                </span>
                <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
                  <Clock className="w-3 h-3" />
                  <span>{formatTimeAgo(activity.timestamp)}</span>
                </div>
              </div>
              
              <p className="text-sm text-gray-800 dark:text-white mb-1">
                {activity.message}
              </p>
              
              {(activity.user || activity.line) && (
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {activity.user && <span>{activity.user}</span>}
                  {activity.user && activity.line && <span> • </span>}
                  {activity.line && <span>Ligne {activity.line}</span>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-semibold text-gray-800 dark:text-white">
              {activities.length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Activités</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-green-600 dark:text-green-400">
              {activities.filter(a => a.status === "success").length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Succès</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-red-600 dark:text-red-400">
              {activities.filter(a => a.status === "error").length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Erreurs</div>
          </div>
        </div>
      </div>
    </div>
  );
}
