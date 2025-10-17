import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, AlertTriangle, RefreshCw, Target, RotateCcw, Download } from "lucide-react";
import { useRefresh } from "../../context/RefreshContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface LineData {
  line: number;
  component: string;
  produced: number;
  failed: number;
  timeSpent: number;
  failureRate: number;
  trend: "up" | "down";
  lot?: string;
  cardCode?: string;
}

interface LineObjective {
  line: number;
  objective: number;
  cardCode?: string;
  lot?: string;
}

interface LineProductionChartProps {
  lineNumber: number;
}

export default function LineProductionChart({ lineNumber }: LineProductionChartProps) {
  const [lineData, setLineData] = useState<LineData[]>([]);
  const [lineObjective, setLineObjective] = useState<LineObjective | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const { refreshTrigger } = useRefresh();

  useEffect(() => {
    fetchLineData();
    fetchLineObjective();
  }, [lineNumber, refreshTrigger]);

  // No more mock data - only real data from database

  const fetchLineData = async () => {
    try {
      setLoading(true);
      setError(""); // Clear previous errors
      
      // Use direct fetch to avoid potential issues with the API service
      const response = await fetch(`http://localhost:5000/api/dashboard/production-by-lines`)
        .then(res => {
          if (!res.ok) {
            throw new Error(`Server responded with status: ${res.status}`);
          }
          return res.json();
        });
        
      if (response && response.success) {
        // Filter data for this specific line
        const filteredData = response.data.filter((item: LineData) => item.line === lineNumber);
        setLineData(filteredData);
        console.log(`Line ${lineNumber} data:`, filteredData); // Debug log
      } else {
        setError(`Erreur lors du chargement des données pour la ligne ${lineNumber}: ${response?.error || 'Erreur inconnue'}`);
        // Use empty data instead of mock data to show real state
        setLineData([]);
      }
    } catch (error) {
      console.error(`Error fetching data for line ${lineNumber}:`, error);
      setError(`Erreur de connexion au serveur: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
      // Use empty data to show connection error
      setLineData([]);
    } finally {
      setLoading(false);
    }
  };

  // No more mock objectives - only real data from database

  const fetchLineObjective = async () => {
    try {
      // Use direct fetch to avoid potential issues with the API service
      const response = await fetch(`http://localhost:5000/api/objectives/active`)
        .then(res => {
          if (!res.ok) {
            throw new Error(`Server responded with status: ${res.status}`);
          }
          return res.json();
        })
        .catch(err => {
          console.error(`Error fetching objectives:`, err);
          return { success: false };
        });
      
      if (response && response.success && response.data) {
        // Find the objective for this specific line
        const objective = response.data.find((obj: LineObjective) => obj.line === lineNumber);
        if (objective) {
          setLineObjective(objective);
        } else {
          // No objective found for this line - set to null
          setLineObjective(null);
        }
      } else {
        // API call failed - set to null (no fake data)
        setLineObjective(null);
      }
    } catch (error) {
      console.error(`Error fetching objective for line ${lineNumber}:`, error);
      // Error occurred - set to null (no fake data)
      setLineObjective(null);
    }
  };

  const handleReset = async () => {
    try {
      setIsResetting(true);
      
      // Use direct fetch to avoid potential issues with the API service
      const response = await fetch(`http://localhost:5000/api/dashboard/reset-line/${lineNumber}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      .then(res => {
        if (!res.ok) {
          throw new Error(`Server responded with status: ${res.status}`);
        }
        return res.json();
      });
      
      if (response && response.success) {
        // Success message
        setError("");
        // Only refresh this specific line's data
        await fetchLineData();
        await fetchLineObjective();
      } else {
        setError(`Erreur lors de la réinitialisation de la ligne ${lineNumber}: ${response?.error || 'Erreur inconnue'}`);
      }
    } catch (error) {
      console.error(`Error resetting line ${lineNumber}:`, error);
      setError(`Erreur de connexion au serveur lors de la réinitialisation de la ligne ${lineNumber}: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
    } finally {
      setIsResetting(false);
      setShowResetConfirm(false);
    }
  };
  
  const exportLineToPDF = async () => {
    try {
      setIsExporting(true);
      
      // Create PDF
      const doc = new jsPDF('p', 'mm', 'a4');
      
      // Set font
      doc.setFont('helvetica');
      
      // Title
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text(`Statistiques de Production - Ligne ${lineNumber}`, 105, 20, { align: "center" });
      
      // Subtitle with date
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      const now = new Date();
      const dateStr = now.toLocaleDateString('fr-FR', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      doc.text(`Rapport généré le: ${dateStr}`, 105, 30, { align: "center" });
      
      let yPosition = 45;
      
      // Line info section
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(`Ligne ${lineNumber} - Informations Générales`, 20, yPosition);
      yPosition += 10;
      
      // Line details
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      
      const objective = lineObjective?.objective || 0;
      if (lineObjective?.cardCode) {
        doc.text(`Modèle de carte: ${lineObjective.cardCode}`, 20, yPosition);
        yPosition += 8;
      }
      
      if (lineObjective?.lot) {
        doc.text(`Référence lot: ${lineObjective.lot}`, 20, yPosition);
        yPosition += 8;
      }
      
      doc.text(`Objectif de production: ${objective.toLocaleString()} cartes`, 20, yPosition);
      yPosition += 15;
      
      // Calculate stats
      const stats = calculateStats();
      const progressPercentage = objective > 0 ? (stats.totalProduced / objective) * 100 : 0;
      
      // Summary table
      const summaryData = [
        ['Production Totale', 'Défauts', 'Taux de Défaut', 'Progression'],
        [
          stats.totalProduced.toLocaleString(),
          stats.totalFailed.toString(),
          `${stats.failureRate.toFixed(2)}%`,
          `${progressPercentage.toFixed(0)}%`
        ]
      ];
      
      autoTable(doc, {
        startY: yPosition,
        head: [summaryData[0]],
        body: [summaryData[1]],
        theme: 'grid',
        headStyles: { fillColor: [59, 130, 246], textColor: 255 },
        styles: { fontSize: 10, cellPadding: 5 }
      });
      
      yPosition = (doc as any).lastAutoTable.finalY + 15;
      
      // Components section
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Détails par Composant', 20, yPosition);
      yPosition += 10;
      
      // Components table
      const componentsData = lineData.map(component => [
        getComponentLabel(component.component),
        component.produced.toString(),
        component.failed.toString(),
        `${component.failureRate.toFixed(2)}%`,
        component.lot || '-',
        `${component.timeSpent.toFixed(1)}h`
      ]);
      
      autoTable(doc, {
        startY: yPosition,
        head: [['Composant', 'Production', 'Défauts', 'Taux de Défaut', 'Référence Lot', 'Temps']],
        body: componentsData,
        theme: 'striped',
        headStyles: { fillColor: [75, 85, 99], textColor: 255 },
        styles: { fontSize: 10 }
      });
      
      // Footer
      const finalY = doc.internal.pageSize.height - 20;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      doc.text(`Rapport généré le ${dateStr} - Ligne ${lineNumber}`, 105, finalY, { align: "center" });
      
      // Save the PDF with timestamp
      const day = now.getDate().toString().padStart(2, '0');
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const year = now.getFullYear();
      const hour = now.getHours().toString().padStart(2, '0');
      const minute = now.getMinutes().toString().padStart(2, '0');
      
      doc.save(`ligne-${lineNumber}-${day}_${month}_${year}_${hour}_${minute}.pdf`);
      
    } catch (error) {
      console.error(`Error exporting line ${lineNumber} to PDF:`, error);
      setError(`Erreur lors de l'export PDF pour la ligne ${lineNumber}`);
    } finally {
      setIsExporting(false);
    }
  };

  const getComponentColor = (component: string) => {
    switch (component) {
      case 'CONDUCTEUR_MACHINE': return '#3b82f6'; // blue-500
      case 'AVANT_FOUR': return '#22c55e'; // green-500
      case 'AOI': return '#8b5cf6'; // purple-500
      default: return '#6b7280'; // gray-500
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


  // Calculate total production and failure rate
  const calculateStats = () => {
    // Only count AOI components for total production (final stage)
    const aoiComponent = lineData.find(item => item.component === 'AOI');
    const totalProduced = aoiComponent ? aoiComponent.produced : 0;
    const totalFailed = aoiComponent ? aoiComponent.failed : 0;
    const failureRate = totalProduced > 0 ? (totalFailed / totalProduced) * 100 : 0;
    
    return {
      totalProduced,
      totalFailed,
      failureRate
    };
  };


  const stats = calculateStats();
  const objective = lineObjective?.objective;
  const progressPercentage = objective ? (stats.totalProduced / objective) * 100 : 0;

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error && !lineData.length) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-800 dark:bg-red-900/20 md:p-6">
        <div className="flex items-center">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
          <span className="text-red-800 dark:text-red-200">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      {/* Header with Line Info and Reset Button */}
      <div className="flex flex-wrap justify-between items-start mb-6">
        <div className="flex items-center space-x-3 mb-2 sm:mb-0">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
            <span className="font-bold text-blue-600 dark:text-blue-400 text-lg">
              {lineNumber}
            </span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Ligne {lineNumber}
            </h3>
            <div className="flex flex-col space-y-1">
              {/* Show unified card code and lot from production data */}
              {lineData.length > 0 && (
                <>
                  <div className="text-sm text-blue-600 dark:text-blue-400">
                    Code: {lineData[0].cardCode}
                  </div>
                  <div className="text-sm text-green-600 dark:text-green-400">
                    Lot: {lineData[0].lot}
                  </div>
                </>
              )}
              {/* Fallback to objective data if no production data */}
              {lineData.length === 0 && lineObjective?.cardCode && (
                <div className="text-sm text-blue-600 dark:text-blue-400">
                  Code: {lineObjective.cardCode}
                </div>
              )}
              {lineData.length === 0 && lineObjective?.lot && (
                <div className="text-sm text-green-600 dark:text-green-400">
                  Lot: {lineObjective.lot}
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={fetchLineData}
            disabled={loading}
            className="p-2 text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors disabled:opacity-50"
            title="Actualiser les données"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={exportLineToPDF}
            disabled={isExporting}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center space-x-1"
            title="Exporter les données de cette ligne en PDF"
          >
            <Download className="w-3 h-3 mr-1" />
            <span>{isExporting ? 'Export...' : 'PDF'}</span>
          </button>
          
          <button
            onClick={() => setShowResetConfirm(true)}
            disabled={isResetting}
            className="px-3 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center space-x-1"
            title="Réinitialiser les données de cette ligne"
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md mx-4">
            <div className="flex items-center space-x-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-500" />
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                Confirmer la réinitialisation
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Êtes-vous sûr de vouloir réinitialiser les statistiques de la Ligne {lineNumber} ? Cela va :
            </p>
            <ul className="text-sm text-gray-600 dark:text-gray-300 mb-6 space-y-1">
              <li>• Commencer à compter les statistiques à partir de maintenant</li>
              <li>• Conserver toutes les données existantes dans la base de données</li>
              <li>• Afficher uniquement les nouvelles données de production à partir de maintenant</li>
            </ul>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium rounded-lg transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleReset}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center">
            <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-red-800 dark:text-red-200 text-sm">{error}</span>
          </div>
        </div>
      )}

      {/* Progress Towards Objective */}
      <div className="mb-6">
        <div className="flex justify-between items-end mb-2">
          <div>
            <div className="flex items-center space-x-2">
              <Target className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Objectif: {objective ? objective.toLocaleString() : 'Non défini'} cartes
              </span>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Total produit: {stats.totalProduced.toLocaleString()} cartes
            </div>
          </div>
          <div className="text-right">
            <div className={`text-sm font-medium ${
              progressPercentage >= 100 
                ? 'text-green-600 dark:text-green-400' 
                : progressPercentage >= 80
                ? 'text-yellow-600 dark:text-yellow-400'
                : 'text-gray-600 dark:text-gray-300'
            }`}>
              {progressPercentage.toFixed(0)}%
              {progressPercentage >= 100 && ' ✓'}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Taux de défaut: {stats.failureRate.toFixed(2)}%
            </div>
          </div>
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


      {/* Component Details */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Détails par composant
        </h4>
        {lineData.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <div className="flex flex-col items-center space-y-2">
              <AlertTriangle className="w-8 h-8 text-gray-400" />
              <p className="text-sm">Aucune donnée de production disponible pour aujourd'hui</p>
              <p className="text-xs">Ajoutez des données via "Enregistrement de Production Quotidienne"</p>
            </div>
          </div>
        ) : (
          lineData.map((component) => (
          <div key={`${lineNumber}-${component.component}`} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            {/* Component Label */}
            <div className="w-32 text-sm font-medium text-gray-600 dark:text-gray-300">
              {getComponentLabel(component.component)}
            </div>

            {/* Component Production */}
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-1">
                <div>
                  <span className="text-gray-600 dark:text-gray-300">
                    {component.produced.toLocaleString()} cartes
                  </span>
                  {/* Lot is now displayed in line header - no need to repeat */}
                </div>
                <span className="text-gray-500 dark:text-gray-400">
                  {component.timeSpent.toFixed(1)}h
                </span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${objective ? Math.min((component.produced / objective) * 100, 100) : 0}%`,
                    backgroundColor: getComponentColor(component.component)
                  }}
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
        )))}
      </div>
    </div>
  );
}
