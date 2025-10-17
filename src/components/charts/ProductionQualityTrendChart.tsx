import { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import { AlertTriangle, TrendingUp, Activity } from "lucide-react";
import { factoryAPI } from "../../services/api";
import { useRefresh } from "../../context/RefreshContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface TrendData {
  date: string;
  production: number;
  defects: number;
  defectRate: number;
}

export default function ProductionQualityTrendChart() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const { refreshTrigger } = useRefresh();

  useEffect(() => {
    fetchTrendData();
  }, [refreshTrigger]);

  const fetchTrendData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch real production data from API
      const response = await factoryAPI.getProductionEntries();
      if (response.success && response.data) {
        // Process the data to create trend data for the last 14 days
        const productionEntries = response.data;
        const today = new Date();
        const trendDataMap = new Map<string, { production: number; defects: number; entries: number }>();
        
        // Initialize last 14 days with zero values
        for (let i = 13; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dateKey = date.toISOString().split('T')[0];
          trendDataMap.set(dateKey, { production: 0, defects: 0, entries: 0 });
        }
        
        // Aggregate production data by date
        productionEntries.forEach((entry: any) => {
          const entryDate = new Date(entry.createdAt).toISOString().split('T')[0];
          if (trendDataMap.has(entryDate)) {
            const existing = trendDataMap.get(entryDate)!;
            trendDataMap.set(entryDate, {
              production: existing.production + (entry.quantity || 0),
              defects: existing.defects + (entry.failedCards || 0),
              entries: existing.entries + 1
            });
          }
        });
        
        // Convert to TrendData format
        const processedData: TrendData[] = Array.from(trendDataMap.entries())
          .map(([date, data]) => {
            const defectRate = data.production > 0 ? (data.defects / data.production) * 100 : 0;
            return {
              date,
              production: data.production,
              defects: data.defects,
              defectRate: parseFloat(defectRate.toFixed(2))
            };
          })
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        setTrendData(processedData);
      } else {
        setError("Erreur lors du chargement des données de tendance");
        setTrendData([]);
      }
    } catch (error) {
      console.error("Error fetching trend data:", error);
      setError("Erreur de connexion au serveur");
      setTrendData([]);
    } finally {
      setLoading(false);
    }
  };

  // Format dates for display (DD/MM)
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
  };

  const chartData = {
    labels: trendData.map(item => formatDate(item.date)),
    datasets: [
      {
        label: 'Production',
        data: trendData.map(item => item.production),
        borderColor: 'rgb(59, 130, 246)', // blue-500
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        yAxisID: 'y',
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointBorderColor: 'rgb(255, 255, 255)',
        pointBorderWidth: 2,
        shadowOffsetX: 0,
        shadowOffsetY: 4,
        shadowBlur: 8,
        shadowColor: 'rgba(59, 130, 246, 0.3)'
      },
      {
        label: 'Défauts',
        data: trendData.map(item => item.defects),
        borderColor: 'rgb(239, 68, 68)', // red-500
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        yAxisID: 'y',
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBackgroundColor: 'rgb(239, 68, 68)',
        pointBorderColor: 'rgb(255, 255, 255)',
        pointBorderWidth: 2,
        shadowOffsetX: 0,
        shadowOffsetY: 4,
        shadowBlur: 8,
        shadowColor: 'rgba(239, 68, 68, 0.3)'
      },
      {
        label: 'Taux de Défaut (%)',
        data: trendData.map(item => item.defectRate),
        borderColor: 'rgb(245, 158, 11)', // amber-500
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderWidth: 4,
        borderDash: [8, 4],
        fill: false,
        tension: 0.4,
        yAxisID: 'y1',
        pointRadius: 8,
        pointHoverRadius: 10,
        pointBackgroundColor: 'rgb(255, 255, 255)',
        pointBorderColor: 'rgb(245, 158, 11)',
        pointBorderWidth: 3,
        shadowOffsetX: 0,
        shadowOffsetY: 6,
        shadowBlur: 12,
        shadowColor: 'rgba(245, 158, 11, 0.4)'
      }
    ]
  };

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
            if (context.dataset.label === 'Taux de Défaut (%)') {
              label += context.parsed.y + '%';
            } else {
              label += context.parsed.y.toLocaleString() + ' unités';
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
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Quantité (unités)',
          font: {
            size: 13,
            weight: '600' as const,
            family: 'Inter, system-ui, sans-serif'
          },
          color: 'rgb(55, 65, 81)' // gray-700
        },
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
        }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Taux de Défaut (%)',
          font: {
            size: 13,
            weight: '600' as const,
            family: 'Inter, system-ui, sans-serif'
          },
          color: 'rgb(55, 65, 81)' // gray-700
        },
        min: 0,
        max: 5,
        grid: {
          drawOnChartArea: false
        },
        ticks: {
          font: {
            size: 12,
            weight: '500' as const,
            family: 'Inter, system-ui, sans-serif'
          },
          color: 'rgb(107, 114, 128)', // gray-500
          callback: function(value: any) {
            return value + '%';
          }
        },
        border: {
          display: false
        }
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const,
      delay: (context: any) => context.dataIndex * 50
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
    <div className="rounded-3xl border border-gray-200/60 bg-white/80 backdrop-blur-sm p-8 shadow-xl shadow-purple-500/5 dark:border-gray-700/60 dark:bg-gray-800/80 dark:shadow-gray-900/20">
      {/* Header with gradient background */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg shadow-purple-500/25">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Tendance de Production et Qualité
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Données réelles des 14 derniers jours
            </p>
          </div>
        </div>
      </div>
      
      {loading ? (
        <div className="flex flex-col items-center justify-center h-80">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600"></div>
            <div className="absolute inset-0 rounded-full h-12 w-12 border-4 border-transparent border-t-purple-400 animate-spin" style={{animationDirection: 'reverse', animationDuration: '1.5s'}}></div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Chargement des données...</p>
        </div>
      ) : trendData.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-80">
          <div className="p-6 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-3xl mb-6">
            <Activity className="w-16 h-16 text-gray-400 dark:text-gray-500" />
          </div>
          <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Aucune donnée disponible
          </h4>
          <p className="text-gray-500 dark:text-gray-400 text-center max-w-sm">
            Les données de tendance apparaîtront automatiquement après la saisie d'entrées de production par les opérateurs.
          </p>
        </div>
      ) : (
        <div className="relative">
          {/* Chart container with subtle background */}
          <div className="h-96 bg-gradient-to-br from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
            <Line data={chartData} options={chartOptions} />
          </div>
          
          {/* Summary stats */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl border border-blue-200/50 dark:border-blue-700/50">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {trendData.reduce((sum, item) => sum + item.production, 0).toLocaleString()}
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
                {trendData.reduce((sum, item) => sum + item.defects, 0).toLocaleString()}
              </div>
              <div className="text-sm font-medium text-red-700 dark:text-red-300">
                Total Défauts
              </div>
            </div>
            
            <div className="text-center p-4 bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-2xl border border-amber-200/50 dark:border-amber-700/50">
              <div className="flex items-center justify-center mb-2">
                <Activity className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {(trendData.reduce((sum, item) => sum + item.defectRate, 0) / trendData.length).toFixed(2)}%
              </div>
              <div className="text-sm font-medium text-amber-700 dark:text-amber-300">
                Moyenne Défauts
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
