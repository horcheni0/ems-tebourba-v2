import { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import { AlertTriangle, TrendingUp, Target, BarChart3 } from "lucide-react";
import { factoryAPI } from "../../services/api";
import { useRefresh } from "../../context/RefreshContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface LineData {
  line: number;
  component: string;
  produced: number;
  failed: number;
  failureRate: number;
  cardCode: string;
  lot: string;
  userName: string;
  userNote: number;
}

interface LineObjective {
  id: string;
  line: number;
  objective: number;
  cardCode?: string;
  lot?: string;
  isActive: boolean;
}

export default function ProductionByLineChart() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lineData, setLineData] = useState<LineData[]>([]);
  const [lineObjectives, setLineObjectives] = useState<LineObjective[]>([]);
  const { refreshTrigger } = useRefresh();

  useEffect(() => {
    fetchLineData();
    fetchLineObjectives();
  }, [refreshTrigger]);

  const fetchLineData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch real data from API
      const response = await factoryAPI.getProductionByLines();
      if (response.success) {
        setLineData(response.data);
      } else {
        setError("Erreur lors du chargement des données par ligne");
        setLineData([]);
      }
    } catch (error) {
      console.error("Error fetching line data:", error);
      setError("Erreur de connexion au serveur");
      setLineData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchLineObjectives = async () => {
    try {
      const response = await factoryAPI.getActiveObjectives();
      if (response.success) {
        setLineObjectives(response.data);
      } else {
        console.error("Error fetching objectives:", response.error);
        setLineObjectives([]);
      }
    } catch (error) {
      console.error("Error fetching objectives:", error);
      setLineObjectives([]);
    }
  };

  // Aggregate data by line (sum all components for each line)
  const aggregatedData = lineData.reduce((acc, item) => {
    const lineKey = item.line;
    if (!acc[lineKey]) {
      acc[lineKey] = {
        line: lineKey,
        totalProduced: 0,
        totalFailed: 0,
        components: []
      };
    }
    acc[lineKey].totalProduced += item.produced;
    acc[lineKey].totalFailed += item.failed;
    acc[lineKey].components.push(item.component);
    return acc;
  }, {} as Record<number, { line: number; totalProduced: number; totalFailed: number; components: string[] }>);

  // Convert to array and sort by line number
  const aggregatedArray = Object.values(aggregatedData).sort((a, b) => a.line - b.line);

  // Get objectives for each line
  const objectivesData = aggregatedArray.map(item => {
    const objective = lineObjectives.find(obj => obj.line === item.line);
    return objective ? objective.objective : 0;
  });

  // Use type assertion to handle mixed chart types
  const chartData = {
    labels: aggregatedArray.map(item => `Ligne ${item.line}`),
    datasets: [
      {
        label: 'Production',
        data: aggregatedArray.map(item => item.totalProduced),
        backgroundColor: 'rgba(59, 130, 246, 0.8)', // blue-500 with more opacity
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: 'rgba(59, 130, 246, 0.9)',
        hoverBorderColor: 'rgb(37, 99, 235)',
        hoverBorderWidth: 3,
        shadowOffsetX: 0,
        shadowOffsetY: 4,
        shadowBlur: 8,
        shadowColor: 'rgba(59, 130, 246, 0.3)'
      },
      {
        label: 'Défauts',
        data: aggregatedArray.map(item => item.totalFailed),
        backgroundColor: 'rgba(239, 68, 68, 0.8)', // red-500 with more opacity
        borderColor: 'rgb(239, 68, 68)',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: 'rgba(239, 68, 68, 0.9)',
        hoverBorderColor: 'rgb(220, 38, 38)',
        hoverBorderWidth: 3,
        shadowOffsetX: 0,
        shadowOffsetY: 4,
        shadowBlur: 8,
        shadowColor: 'rgba(239, 68, 68, 0.3)'
      },
      {
        label: 'Objectif',
        data: objectivesData,
        type: 'line' as const,
        backgroundColor: 'rgba(16, 185, 129, 0.1)', // green-500 with subtle fill
        borderColor: 'rgb(16, 185, 129)', // green-500
        borderWidth: 4,
        borderDash: [8, 4],
        pointStyle: 'circle',
        pointRadius: 8,
        pointHoverRadius: 12,
        pointBorderColor: 'rgb(16, 185, 129)',
        pointBackgroundColor: 'rgb(255, 255, 255)',
        pointBorderWidth: 3,
        fill: true,
        tension: 0.4,
        shadowOffsetX: 0,
        shadowOffsetY: 6,
        shadowBlur: 12,
        shadowColor: 'rgba(16, 185, 129, 0.4)'
      }
    ]
  } as any; // Type assertion to avoid TypeScript errors with mixed chart types

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          boxWidth: 16,
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20,
          font: {
            size: 13,
            weight: '600' as const,
            family: 'Inter, system-ui, sans-serif'
          },
          color: 'rgb(55, 65, 81)' // gray-700
        }
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: 'rgb(17, 24, 39)', // gray-900
        bodyColor: 'rgb(55, 65, 81)', // gray-700
        borderColor: 'rgb(229, 231, 235)', // gray-200
        borderWidth: 1,
        cornerRadius: 12,
        displayColors: true,
        padding: 12,
        titleFont: {
          size: 14,
          weight: '600' as const
        },
        bodyFont: {
          size: 13,
          weight: '500' as const
        },
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            label += context.parsed.y.toLocaleString();
            if (context.dataset.label === 'Production' || context.dataset.label === 'Défauts') {
              label += ' unités';
            } else if (context.dataset.label === 'Objectif') {
              label += ' unités (objectif)';
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            size: 12,
            weight: '500' as const,
            family: 'Inter, system-ui, sans-serif'
          },
          color: 'rgb(107, 114, 128)' // gray-500
        },
        border: {
          display: false
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
          drawBorder: false,
          lineWidth: 1
        },
        ticks: {
          font: {
            size: 12,
            weight: '500' as const,
            family: 'Inter, system-ui, sans-serif'
          },
          color: 'rgb(107, 114, 128)', // gray-500
          callback: function(value: any) {
            return value.toLocaleString();
          }
        },
        border: {
          display: false
        },
        title: {
          display: true,
          text: 'Quantité (unités)',
          font: {
            size: 13,
            weight: '600' as const,
            family: 'Inter, system-ui, sans-serif'
          },
          color: 'rgb(55, 65, 81)' // gray-700
        }
      }
    },
    elements: {
      bar: {
        borderRadius: 8,
        borderSkipped: false,
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const,
      delay: (context: any) => context.dataIndex * 100
    },
    hover: {
      animationDuration: 200
    }
  };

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
    <div className="rounded-3xl border border-gray-200/60 bg-white/80 backdrop-blur-sm p-8 shadow-xl shadow-blue-500/5 dark:border-gray-700/60 dark:bg-gray-800/80 dark:shadow-gray-900/20">
      {/* Header with gradient background */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg shadow-blue-500/25">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Production par Ligne vs Objectifs
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Données réelles en temps réel
            </p>
          </div>
        </div>
      </div>
      
      {loading ? (
        <div className="flex flex-col items-center justify-center h-80">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
            <div className="absolute inset-0 rounded-full h-12 w-12 border-4 border-transparent border-t-blue-400 animate-spin" style={{animationDirection: 'reverse', animationDuration: '1.5s'}}></div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Chargement des données...</p>
        </div>
      ) : aggregatedArray.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-80">
          <div className="p-6 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-3xl mb-6">
            <AlertTriangle className="w-16 h-16 text-gray-400 dark:text-gray-500" />
          </div>
          <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Aucune donnée disponible
          </h4>
          <p className="text-gray-500 dark:text-gray-400 text-center max-w-sm">
            Les données de production apparaîtront automatiquement après la saisie d'entrées de production par les opérateurs.
          </p>
        </div>
      ) : (
        <div className="relative">
          {/* Chart container with subtle background */}
          <div className="h-96 bg-gradient-to-br from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
            <Bar data={chartData} options={chartOptions} />
          </div>
          
          {/* Summary stats */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl border border-blue-200/50 dark:border-blue-700/50">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {aggregatedArray.reduce((sum, item) => sum + item.totalProduced, 0).toLocaleString()}
              </div>
              <div className="text-sm font-medium text-blue-700 dark:text-blue-300">
                Total Production
              </div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-2xl border border-red-200/50 dark:border-red-700/50">
              <div className="flex items-center justify-center mb-2">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {aggregatedArray.reduce((sum, item) => sum + item.totalFailed, 0).toLocaleString()}
              </div>
              <div className="text-sm font-medium text-red-700 dark:text-red-300">
                Total Défauts
              </div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-2xl border border-green-200/50 dark:border-green-700/50">
              <div className="flex items-center justify-center mb-2">
                <Target className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {lineObjectives.length}
              </div>
              <div className="text-sm font-medium text-green-700 dark:text-green-300">
                Objectifs Actifs
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

