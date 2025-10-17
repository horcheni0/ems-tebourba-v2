import { useState, useEffect } from "react";
import { AlertTriangle, Download } from "lucide-react";
import { factoryAPI } from "../services/api";
import { useRefresh } from "../context/RefreshContext";
import PageMeta from "../components/common/PageMeta";
import LineProductionChart from "../components/factory/LineProductionChart";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Extend jsPDF with autoTable
declare module "jspdf" {
  interface jsPDF {
    lastAutoTable: {
      finalY: number;
    };
  }
}

export default function ProductionStats() {
  const [, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const { refreshTrigger } = useRefresh();

  useEffect(() => {
    setLoading(false);
  }, [refreshTrigger]);
  
  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      
      // Fetch all necessary data for the PDF
      const [productionByLines, activeObjectives] = await Promise.all([
        factoryAPI.getProductionByLines(),
        factoryAPI.getActiveObjectives()
      ]);
      
      // Create PDF
      const doc = new jsPDF('p', 'mm', 'a4');
      
      // Set font
      doc.setFont('helvetica');
      
      // Title
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('Statistiques de Production par Ligne', 105, 20, { align: "center" });
      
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
      
      if (productionByLines.success) {
        const productionData = productionByLines.data;
        
        // Create a map of line objectives for card codes
        const objectivesMap = new Map();
        if (activeObjectives.success && activeObjectives.data) {
          activeObjectives.data.forEach((obj: any) => {
            objectivesMap.set(obj.line, {
              objective: obj.objective || 300,
              cardCode: obj.cardCode || 'N/A',
              lot: obj.lot || 'N/A'
            });
          });
        }
        
        // Group data by line
        const linesMap = new Map();
        productionData.forEach((item: any) => {
          if (!linesMap.has(item.line)) {
            const lineObjective = objectivesMap.get(item.line) || { objective: 300, cardCode: 'N/A', lot: 'N/A' };
            linesMap.set(item.line, {
              line: item.line,
              objective: lineObjective.objective,
              cardCode: lineObjective.cardCode,
              components: {}
            });
          }
          
          linesMap.get(item.line).components[item.component] = {
            produced: item.produced,
            failed: item.failed,
            timeSpent: item.timeSpent,
            failureRate: item.failureRate
          };
        });
        
        // Process each line
        for (const [lineNum, lineData] of linesMap) {
          // Check if we need a new page
          if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
          }
          
          // Line header
          doc.setFontSize(16);
          doc.setFont('helvetica', 'bold');
          doc.text(`Ligne ${lineNum}`, 20, yPosition);
          yPosition += 8;
          
          // Line info
          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          doc.text(`Objectif: ${lineData.objective.toLocaleString()} cartes`, 20, yPosition);
          if (lineData.cardCode && lineData.cardCode !== 'N/A') {
            doc.text(`Modèle: ${lineData.cardCode}`, 80, yPosition);
          }
          
          if (lineData.lot && lineData.lot !== 'N/A') {
            doc.text(`Lot: ${lineData.lot}`, 140, yPosition);
          }
          yPosition += 10;
          
          // Calculate totals
          const components = lineData.components;
          const aoiComponent = components['AOI'] || { produced: 0, failed: 0, failureRate: 0 };
          const totalProduced = aoiComponent.produced;
          const totalFailed = aoiComponent.failed;
          const failureRate = aoiComponent.failureRate;
          const progressPercentage = (totalProduced / lineData.objective) * 100;
          
          // Summary table
          const summaryData = [
            ['Production Totale', 'Défauts', 'Taux de Défaut', 'Progression'],
            [
              totalProduced.toLocaleString(),
              totalFailed.toString(),
              `${failureRate.toFixed(2)}%`,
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
          
          yPosition = (doc as any).lastAutoTable.finalY + 10;
          
          // Components table
          const componentsData: any[] = [];
          const componentLabels = {
            'CONDUCTEUR_MACHINE': 'Conducteur Machine',
            'AVANT_FOUR': 'Avant Four',
            'AOI': 'AOI'
          };
          
          Object.entries(components).forEach(([component, data]: [string, any]) => {
            const componentName = componentLabels[component as keyof typeof componentLabels] || component;
            componentsData.push([
              componentName,
              data.produced.toString(),
              data.failed.toString(),
              `${data.failureRate.toFixed(2)}%`,
              `${data.timeSpent.toFixed(1)}h`
            ]);
          });
          
          autoTable(doc, {
            startY: yPosition,
            head: [['Composant', 'Production', 'Défauts', 'Taux de Défaut', 'Temps']],
            body: componentsData,
            theme: 'striped',
            headStyles: { fillColor: [75, 85, 99], textColor: 255 },
            styles: { fontSize: 9 }
          });
          
          yPosition = (doc as any).lastAutoTable.finalY + 20;
        }
      }
      
      // Save the PDF with timestamp
      const day = now.getDate().toString().padStart(2, '0');
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const year = now.getFullYear();
      const hour = now.getHours().toString().padStart(2, '0');
      const minute = now.getMinutes().toString().padStart(2, '0');
      
      doc.save(`production-stats-${day}_${month}_${year}_${hour}_${minute}.pdf`);
      
    } catch (error) {
      console.error('Error exporting production stats:', error);
      setError('Erreur lors de l\'export PDF. Veuillez réessayer.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Statistiques de Production | Factory Quality Control"
        description="Statistiques détaillées de production par ligne avec possibilité de réinitialisation individuelle"
      />
      
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 mb-2">
              📊 Statistiques de Production par Ligne
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              Suivi détaillé de la production par ligne avec réinitialisation individuelle
            </p>
          </div>
          
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors flex items-center space-x-2 shadow-lg"
            title="Exporter en PDF"
          >
            <Download className="w-5 h-5" />
            <span>{isExporting ? 'Génération PDF...' : 'Exporter PDF'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-red-800 dark:text-red-200">{error}</span>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Line 1 */}
        <LineProductionChart lineNumber={1} />
        
        {/* Line 2 */}
        <LineProductionChart lineNumber={2} />
        
        {/* Line 3 */}
        <LineProductionChart lineNumber={3} />
        
        {/* Line 4 */}
        <LineProductionChart lineNumber={4} />
        
        {/* Line 5 */}
        <LineProductionChart lineNumber={5} />
        
        {/* Line 6 */}
        <LineProductionChart lineNumber={6} />
      </div>
    </>
  );
}
