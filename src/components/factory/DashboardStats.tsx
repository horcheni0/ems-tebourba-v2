import { useState, useEffect } from "react";
import { Users, TrendingUp, AlertTriangle, Factory } from "lucide-react";
import { factoryAPI } from "../../services/api";
import { useRefresh } from "../../context/RefreshContext";

interface DashboardStatsData {
  totalProduction: number;
  totalFailed: number;
  failureRate: number;
  activeUsers: number;
  linesActive: number;
  avgUserRating: number;
  todayProduction: number;
  todayFailed: number;
  todayFailureRate: number;
  productionChange: number;
  failureRateChange: number;
  userChange: number;
  linesChange: number;
}

export default function DashboardStats() {
  const [stats, setStats] = useState<DashboardStatsData>({
    totalProduction: 0,
    totalFailed: 0,
    failureRate: 0,
    activeUsers: 0,
    linesActive: 6,
    avgUserRating: 0,
    todayProduction: 0,
    todayFailed: 0,
    todayFailureRate: 0,
    productionChange: 0,
    failureRateChange: 0,
    userChange: 0,
    linesChange: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { refreshTrigger } = useRefresh();

  useEffect(() => {
    fetchDashboardStats();
  }, [refreshTrigger]); // Refresh when refreshTrigger changes

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await factoryAPI.getDashboardStats();
      if (response.success) {
        setStats(response.data);
      } else {
        setError("Erreur lors du chargement des statistiques");
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const formatChange = (change: number, isPercentage: boolean = true) => {
    if (change === 0) return "0%";
    const sign = change > 0 ? "+" : "";
    const value = Math.abs(change);
    return `${sign}${value.toFixed(1)}${isPercentage ? "%" : ""}`;
  };

  const getChangeType = (change: number) => {
    if (change > 0) return "positive";
    if (change < 0) return "negative";
    return "neutral";
  };

  const statsCards = [
    {
      title: "Production Aujourd'hui",
      value: loading ? "..." : (stats.totalProduction || 0).toLocaleString(),
      change: loading ? "..." : formatChange(stats.productionChange),
      changeType: getChangeType(stats.productionChange) as "positive" | "negative" | "neutral",
      icon: TrendingUp,
      color: "bg-blue-500",
      description: "Cartes produites aujourd'hui"
    },
    {
      title: "Taux de Défaut",
      value: loading ? "..." : `${(stats.failureRate || 0).toFixed(2)}%`,
      change: loading ? "..." : formatChange(stats.failureRateChange),
      changeType: getChangeType(-stats.failureRateChange) as "positive" | "negative" | "neutral", // Negative because lower failure rate is better
      icon: AlertTriangle,
      color: "bg-red-500",
      description: "Taux d'aujourd'hui"
    },
    {
      title: "Utilisateurs Actifs",
      value: loading ? "..." : (stats.activeUsers || 0).toString(),
      change: loading ? "..." : formatChange(stats.userChange, false),
      changeType: getChangeType(stats.userChange) as "positive" | "negative" | "neutral",
      icon: Users,
      color: "bg-green-500",
      description: "Opérateurs en activité"
    },
    {
      title: "Lignes de Production",
      value: loading ? "..." : (stats.linesActive || 6).toString(),
      change: loading ? "..." : formatChange(stats.linesChange),
      changeType: getChangeType(stats.linesChange) as "positive" | "negative" | "neutral",
      icon: Factory,
      color: "bg-purple-500",
      description: "Lignes opérationnelles"
    }
  ];

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-800 dark:bg-red-900/20">
        <div className="flex items-center">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
          <span className="text-red-800 dark:text-red-200">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {statsCards.map((card, index) => (
        <div
          key={index}
          className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {card.title}
              </p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white/90">
                {card.value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {card.description}
              </p>
            </div>
            <div className={`rounded-lg p-3 ${card.color}`}>
              <card.icon className="h-6 w-6 text-white" />
            </div>
          </div>
          
          <div className="mt-4 flex items-center">
            <span
              className={`text-sm font-medium ${
                card.changeType === "positive"
                  ? "text-green-600 dark:text-green-400"
                  : card.changeType === "negative"
                  ? "text-red-600 dark:text-red-400"
                  : "text-gray-600 dark:text-gray-400"
              }`}
            >
              {card.change}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
              vs hier
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
