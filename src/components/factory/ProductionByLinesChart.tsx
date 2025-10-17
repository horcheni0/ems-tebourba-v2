import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, TrendingDown, AlertTriangle, RefreshCw, Target } from "lucide-react";
import { factoryAPI } from "../../services/api";
import { useRefresh } from "../../context/RefreshContext";

interface LineData {
  line: number;
  component: string;
  produced: number;
  failed: number;
  timeSpent: number;
  failureRate: number;
  trend: "up" | "down";
}

interface LineObjective {
  line: number;
  objective: number;
  cardCode?: string;
}

export default function ProductionByLinesChart() {
  const [lineData, setLineData] = useState<LineData[]>([]);
  const [lineObjectives, setLineObjectives] = useState<LineObjective[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { refreshTrigger } = useRefresh();

  useEffect(() => {
    fetchProductionByLines();
    fetchLineObjectives();
  }, [refreshTrigger]); // Refresh when refreshTrigger changes

  const fetchProductionByLines = async () => {
    try {
      setLoading(true);
      const response = await factoryAPI.getProductionByLines();
      if (response.success) {
        setLineData(response.data);
      } else {
        setError("Erreur lors du chargement des données");
      }
    } catch (error) {
      console.error("Error fetching production by lines:", error);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const fetchLineObjectives = async () => {
    try {
      const response = await factoryAPI.getActiveObjectives();
      
      if (response.success && response.data) {
        setLineObjectives(response.data);
      } else {
        // Fallback to default objectives
        const defaultObjectives = Array.from({ length: 6 }, (_, i) => ({
          line: i + 1,
          objective: 300,
          cardCode: undefined
        }));
        setLineObjectives(defaultObjectives);
      }
    } catch (error) {
      console.error("Error fetching line objectives:", error);
      // Fallback to default objectives
      const defaultObjectives = Array.from({ length: 6 }, (_, i) => ({
        line: i + 1,
        objective: 300,
        cardCode: undefined
      }));
      setLineObjectives(defaultObjectives);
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

  if (lineData.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
            <BarChart3 className="w-5 h-5 inline mr-2" />
            Production par Lignes
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Statistiques d'aujourd'hui par ligne et composant (Conducteur Machine, Avant Four, AOI)
          </p>
        </div>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Aucune donnée de production disponible
        </div>
      </div>
    );
  }

  // Group data by line
  const linesData = lineData.reduce((acc, item) => {
    if (!acc[item.line]) {
      acc[item.line] = [];
    }
    acc[item.line].push(item);
    return acc;
  }, {} as Record<number, LineData[]>);

  const getComponentColor = (component: string) => {
    switch (component) {
      case 'CONDUCTEUR_MACHINE': return 'bg-blue-500';
      case 'AVANT_FOUR': return 'bg-green-500';
      case 'AOI': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getComponentLabel = (component: string) => {
    switch (component) {
      case 'CONDUCTEUR_MACHINE': return 'Conducteur Machine';
      case 'AVANT_FOUR': return 'Avant Four';
      case 'AOI': return 'AOI';
      default: return component;
    }
  };

  // Get line objective
  const getLineObjective = (lineNumber: number) => {
    const lineObjective = lineObjectives.find(obj => obj.line === lineNumber);
    return lineObjective ? lineObjective.objective : 300; // Default to 300 if no objective set
  };

  // Get line card code
  const getLineCardCode = (lineNumber: number) => {
    const lineObjective = lineObjectives.find(obj => obj.line === lineNumber);
    return lineObjective ? lineObjective.cardCode : undefined;
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
            <BarChart3 className="w-5 h-5 inline mr-2" />
            Production par Lignes
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Objectifs par ligne. Statistiques d'aujourd'hui par ligne et composant
          </p>
        </div>
        <button
          onClick={fetchProductionByLines}
          disabled={loading}
          className="p-2 text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors disabled:opacity-50"
          title="Actualiser les données"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="space-y-6">
        {Object.entries(linesData).map(([lineNumber, components]) => {
          const lineObjective = getLineObjective(parseInt(lineNumber));
          const lineCardCode = getLineCardCode(parseInt(lineNumber));
          // Only count AOI components for total production
          const totalProduced = components
            .filter(comp => comp.component === 'AOI')
            .reduce((sum, comp) => sum + comp.produced, 0);
          const progressPercentage = (totalProduced / lineObjective) * 100;
          
          return (
            <div key={lineNumber} className="bg-gray-50 dark:bg-gray-800/30 rounded-xl p-4">
              {/* Line Header with Objective */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      {lineNumber}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800 dark:text-white">
                      Ligne {lineNumber}
                    </h4>
                                         {lineCardCode && lineCardCode.trim() !== "" && (
                       <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                         {lineCardCode}
                       </div>
                     )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-2">
                    <Target className="w-4 h-4 text-blue-500" />
                    <div>
                      <div className="text-sm font-medium text-gray-600 dark:text-gray-300">
                        Objectif: {lineObjective.toLocaleString()} cartes
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Total produit: {totalProduced.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Line Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-300">
                    {totalProduced.toLocaleString()} / {lineObjective.toLocaleString()} cartes
                  </span>
                  <span className={`font-medium ${
                    progressPercentage >= 100 
                      ? 'text-green-600 dark:text-green-400' 
                      : progressPercentage >= 80
                      ? 'text-yellow-600 dark:text-yellow-400'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {progressPercentage.toFixed(0)}%
                    {progressPercentage >= 100 && ' ✓'}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full transition-all duration-300 ${
                      progressPercentage >= 100 
                        ? 'bg-green-500' 
                        : progressPercentage >= 80
                        ? 'bg-yellow-500'
                        : 'bg-blue-500'
                    }`}
                    style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* Components for this line */}
              <div className="space-y-3">
                {components.map((component) => (
                  <div key={`${lineNumber}-${component.component}`} className="flex items-center space-x-4 p-3 bg-white dark:bg-gray-800/50 rounded-lg">
                    {/* Component Label */}
                    <div className="w-32 text-sm font-medium text-gray-600 dark:text-gray-300">
                      {getComponentLabel(component.component)}
                    </div>

                    {/* Component Production */}
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-300">
                          {component.produced.toLocaleString()} cartes
                        </span>
                        <span className="text-gray-500 dark:text-gray-400">
                          {component.timeSpent.toFixed(1)}h
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className={`${getComponentColor(component.component)} h-2 rounded-full transition-all duration-300`}
                          style={{ width: `${Math.min((component.produced / lineObjective) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Failure Rate */}
                    <div className="text-right min-w-[80px]">
                      <div className="flex items-center justify-end space-x-1">
                        <span className={`text-sm font-medium ${
                          component.failureRate > 2 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                        }`}>
                          {component.failureRate.toFixed(2)}%
                        </span>
                        {component.trend === "up" ? (
                          <TrendingUp className="w-3 h-3 text-red-500" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-green-500" />
                        )}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {component.failed} défauts
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>


    </div>
  );
}
