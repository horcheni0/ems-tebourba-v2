import { useState, useEffect } from "react";
import { Pie } from "react-chartjs-2";
import { AlertTriangle } from "lucide-react";
// import { factoryAPI } from "../../services/api"; // Will use in real implementation
import { useRefresh } from "../../context/RefreshContext";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

interface DefectType {
  type: string;
  count: number;
  percentage: number;
  color: string;
}

export default function DefectDistributionChart() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [defectData, setDefectData] = useState<DefectType[]>([]);
  const { refreshTrigger } = useRefresh();

  useEffect(() => {
    fetchDefectData();
  }, [refreshTrigger]);

  const fetchDefectData = async () => {
    try {
      setLoading(true);
      setError("");

      // In a real app, we would fetch from API
      // For now, generate mock data for defect types
      const mockDefectTypes = [
        { type: "Composant manquant", count: 45, color: 'rgb(239, 68, 68)' }, // red-500
        { type: "Soudure défectueuse", count: 78, color: 'rgb(245, 158, 11)' }, // amber-500
        { type: "Déplacement composant", count: 34, color: 'rgb(59, 130, 246)' }, // blue-500
        { type: "Court-circuit", count: 23, color: 'rgb(16, 185, 129)' }, // green-500
        { type: "Défaut visuel", count: 56, color: 'rgb(139, 92, 246)' }, // purple-500
        { type: "Autres", count: 18, color: 'rgb(107, 114, 128)' } // gray-500
      ];
      
      // Calculate total and percentages
      const total = mockDefectTypes.reduce((sum, item) => sum + item.count, 0);
      const defectsWithPercentage = mockDefectTypes.map(item => ({
        ...item,
        percentage: parseFloat(((item.count / total) * 100).toFixed(1))
      }));
      
      setDefectData(defectsWithPercentage);
    } catch (error) {
      console.error("Error fetching defect data:", error);
      setError("Erreur lors du chargement des données de défauts");
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: defectData.map(item => `${item.type} (${item.percentage}%)`),
    datasets: [
      {
        data: defectData.map(item => item.count),
        backgroundColor: defectData.map(item => item.color),
        borderColor: defectData.map(item => item.color),
        borderWidth: 1,
        hoverOffset: 10
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          boxWidth: 12,
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 15,
          font: {
            size: 11
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const value = context.raw || 0;
            const total = context.chart.getDatasetMeta(0).total;
            const percentage = Math.round((value / total) * 100);
            return `${context.label.split(' (')[0]}: ${value} (${percentage}%)`;
          }
        }
      }
    },
    cutout: '30%',
    layout: {
      padding: 20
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
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
        Distribution des Types de Défauts
      </h3>
      
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="h-80">
          <Pie data={chartData} options={chartOptions} />
        </div>
      )}
      
      {!loading && (
        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">
          Total des défauts: {defectData.reduce((sum, item) => sum + item.count, 0)}
        </div>
      )}
    </div>
  );
}
