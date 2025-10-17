import { useState, useEffect } from "react";
import { Target, CheckCircle, XCircle, Save, Edit, Clock, ArrowUp, ArrowDown, Download, FileText } from "lucide-react";
import { factoryAPI } from "../services/api";
import PageMeta from "../components/common/PageMeta";
import { useRefresh } from "../context/RefreshContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface LinePlan {
  line: number;
  objective: number;
  cardCode?: string;
  lot?: string;
  isEditing: boolean;
  tempObjective: number;
  tempCardCode: string;
  tempLot: string;
  showDateFilter: boolean;
  startDate: string;
  endDate: string;
}

interface ObjectiveModification {
  id: string;
  line: number;
  oldObjective: number;
  newObjective: number;
  oldCardCode?: string;
  newCardCode?: string;
  oldLot?: string;
  newLot?: string;
  modifiedAt: string;
  modifiedBy?: string;
}

export default function Objectives() {
  const [linePlans, setLinePlans] = useState<LinePlan[]>([]);
  const [modifications, setModifications] = useState<ObjectiveModification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const { triggerRefresh } = useRefresh();

  useEffect(() => {
    fetchLinePlans();
    fetchModifications();
  }, []);

  // Refresh data when page becomes visible (in case user navigates back)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchLinePlans();
        fetchModifications();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const fetchLinePlans = async () => {
    try {
      setLoading(true);
      
      const response = await factoryAPI.getActiveObjectives();
      
      if (response.success) {
        // Create plans for all lines
        const plans: LinePlan[] = [];
        
        for (let line = 1; line <= 6; line++) {
          let objective = 300; // Default
          
          if (response.data && response.data.length > 0) {
            // Find objective for this line
            const lineObjective = response.data.find((obj: any) => obj.line === line);
            if (lineObjective) {
              objective = lineObjective.objective;
            }
          }
          
          plans.push({
            line,
            objective,
            cardCode: response.data?.find((obj: any) => obj.line === line)?.cardCode || null,
            lot: response.data?.find((obj: any) => obj.line === line)?.lot || null,
            isEditing: false,
            tempObjective: objective,
            tempCardCode: response.data?.find((obj: any) => obj.line === line)?.cardCode || "",
            tempLot: response.data?.find((obj: any) => obj.line === line)?.lot || "",
            showDateFilter: false,
            startDate: "",
            endDate: ""
          });
        }
        
        setLinePlans(plans);
      } else {
        setError("Erreur lors du chargement des objectifs");
      }
    } catch (error) {
      console.error("Error fetching line plans:", error);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const fetchModifications = async () => {
    try {
      const response = await factoryAPI.getAllObjectiveModifications();
      if (response.success) {
        setModifications(response.data);
      }
    } catch (error) {
      console.error("Error fetching modifications:", error);
    }
  };

  const handleEdit = (lineNumber: number) => {
    setLinePlans(plans => plans.map(plan => 
      plan.line === lineNumber 
        ? { ...plan, isEditing: true, tempObjective: plan.objective, tempCardCode: plan.cardCode || "", tempLot: plan.lot || "" }
        : plan
    ));
  };

  const handleSave = async (lineNumber: number) => {
    const plan = linePlans.find(p => p.line === lineNumber);
    if (!plan) return;

    try {
      // Create or update objective for this line
      const response = await factoryAPI.createLineObjective({
        line: lineNumber,
        objective: plan.tempObjective,
        cardCode: plan.tempCardCode.trim() || null,
        lot: plan.tempLot.trim() || null
      });

      if (response.success) {
        // Force refresh the line plans to get the latest data
        await fetchLinePlans();
        
        // Refresh modifications after saving
        await fetchModifications();
        
        triggerRefresh();
        
        setSuccessMessage(`Objectif de la ligne ${lineNumber} mis à jour avec succès !`);
        setError("");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setError("Erreur lors de la mise à jour de l'objectif");
        setSuccessMessage("");
      }
    } catch (error) {
      console.error("Error updating line objective:", error);
      setError("Erreur de connexion au serveur");
      setSuccessMessage("");
    }
  };

  const handleCancel = (lineNumber: number) => {
    setLinePlans(plans => plans.map(plan => 
      plan.line === lineNumber 
        ? { ...plan, isEditing: false, tempObjective: plan.objective, tempCardCode: plan.cardCode || "", tempLot: plan.lot || "" }
        : plan
    ));
  };

  const handleInputChange = (lineNumber: number, value: number) => {
    setLinePlans(plans => plans.map(plan => 
      plan.line === lineNumber 
        ? { ...plan, tempObjective: value }
        : plan
    ));
  };

  const handleCardCodeChange = (lineNumber: number, value: string) => {
    setLinePlans(plans => plans.map(plan => 
      plan.line === lineNumber 
        ? { ...plan, tempCardCode: value }
        : plan
    ));
  };
  
  const handleLotChange = (lineNumber: number, value: string) => {
    setLinePlans(plans => plans.map(plan => 
      plan.line === lineNumber 
        ? { ...plan, tempLot: value }
        : plan
    ));
  };
  
  const toggleDateFilter = (lineNumber: number) => {
    setLinePlans(plans => plans.map(plan => 
      plan.line === lineNumber 
        ? { ...plan, showDateFilter: !plan.showDateFilter }
        : plan
    ));
  };
  
  const handleDateChange = (lineNumber: number, field: 'startDate' | 'endDate', value: string) => {
    setLinePlans(plans => plans.map(plan => 
      plan.line === lineNumber 
        ? { ...plan, [field]: value }
        : plan
    ));
  };

  const getModificationsForLine = (lineNumber: number) => {
    return modifications.filter(mod => mod.line === lineNumber);
  };
  
  const getFilteredModifications = (lineNumber: number) => {
    const plan = linePlans.find(p => p.line === lineNumber);
    if (!plan) return [];
    
    let filtered = getModificationsForLine(lineNumber);
    
    // Apply date filters if they exist
    if (plan.startDate) {
      const startDate = new Date(plan.startDate);
      startDate.setHours(0, 0, 0, 0); // Start of day
      filtered = filtered.filter(mod => new Date(mod.modifiedAt) >= startDate);
    }
    
    if (plan.endDate) {
      const endDate = new Date(plan.endDate);
      endDate.setHours(23, 59, 59, 999); // End of day
      filtered = filtered.filter(mod => new Date(mod.modifiedAt) <= endDate);
    }
    
    return filtered;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("Objectifs de Production par Ligne", 105, 20, { align: "center" });
      
      // Subtitle
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 105, 30, { align: "center" });
      
      // Prepare table data
      const tableData = linePlans.map((plan) => [
        `Ligne ${plan.line}`,
        plan.cardCode && plan.cardCode.trim() !== "" ? plan.cardCode : "Non défini",
        plan.lot && plan.lot.trim() !== "" ? plan.lot : "Non défini",
        plan.objective.toLocaleString(),
        new Date().toLocaleDateString('fr-FR') // Current date as "start date"
      ]);
      
             // Create main objectives table
       autoTable(doc, {
         head: [["Ligne", "Code de Carte", "Référence Lot", "Nombre de Cartes", "Date de Début"]],
         body: tableData,
         startY: 40,
         styles: {
           fontSize: 9,
           cellPadding: 3,
         },
         headStyles: {
           fillColor: [59, 130, 246], // Blue color
           textColor: 255,
           fontStyle: 'bold',
         },
         alternateRowStyles: {
           fillColor: [248, 250, 252], // Light gray
         },
         columnStyles: {
           0: { cellWidth: 20 }, // Ligne
           1: { cellWidth: 35 }, // Code de Carte
           2: { cellWidth: 35 }, // Référence Lot
           3: { cellWidth: 30 }, // Nombre de Cartes
           4: { cellWidth: 30 }, // Date de Début
         },
         margin: { top: 40 },
       });
      
      // Add modification history for each line
      let currentY = (doc as any).lastAutoTable.finalY + 20;
      
      linePlans.forEach((plan) => {
        const lineModifications = getModificationsForLine(plan.line);
        
        if (lineModifications.length > 0) {
          // Check if we need a new page
          if (currentY > 250) {
            doc.addPage();
            currentY = 20;
          }
          
          // Line header
          doc.setFontSize(14);
          doc.setFont("helvetica", "bold");
          doc.text(`Historique des modifications - Ligne ${plan.line}`, 20, currentY);
          currentY += 10;
          
          // Prepare modification data
          const modificationData = lineModifications.map((mod) => [
            formatDate(mod.modifiedAt),
            mod.oldObjective.toLocaleString(),
            mod.newObjective.toLocaleString(),
            mod.oldCardCode || "Aucun",
            mod.newCardCode || "Aucun",
            mod.oldLot || "Aucun",
            mod.newLot || "Aucun"
          ]);
          
                     // Create modification table
           autoTable(doc, {
             head: [["Date de Modification", "Ancien Objectif", "Nouvel Objectif", "Ancien Code", "Nouveau Code", "Ancien Lot", "Nouveau Lot"]],
             body: modificationData,
             startY: currentY,
             styles: {
               fontSize: 8,
               cellPadding: 2,
             },
             headStyles: {
               fillColor: [75, 85, 99], // Gray color
               textColor: 255,
               fontStyle: 'bold',
             },
             alternateRowStyles: {
               fillColor: [249, 250, 251], // Very light gray
             },
             columnStyles: {
               0: { cellWidth: 25 }, // Date de Modification
               1: { cellWidth: 20 }, // Ancien Objectif
               2: { cellWidth: 20 }, // Nouvel Objectif
               3: { cellWidth: 25 }, // Ancien Code
               4: { cellWidth: 25 }, // Nouveau Code
               5: { cellWidth: 25 }, // Ancien Lot
               6: { cellWidth: 25 }, // Nouveau Lot
             },
             margin: { top: 5 },
           });
          
          currentY = (doc as any).lastAutoTable.finalY + 15;
        }
      });
      
      // Save the PDF
      doc.save(`objectifs-production-${new Date().toISOString().split('T')[0]}.pdf`);
      
      // Show success message
      setSuccessMessage("PDF exporté avec succès !");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error exporting PDF:", error);
      setError("Erreur lors de l'export PDF");
      setTimeout(() => setError(""), 3000);
    }
  };
  
  // Export PDF for a single line
  const exportLineToPDF = (lineNumber: number) => {
    try {
      const plan = linePlans.find(p => p.line === lineNumber);
      if (!plan) return;
      
      const lineModifications = getFilteredModifications(lineNumber);
      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text(`Objectif de Production - Ligne ${lineNumber}`, 105, 20, { align: "center" });
      
      // Subtitle with date range if provided
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      
      let subtitleText = `Généré le ${new Date().toLocaleDateString('fr-FR')}`;
      if (plan.startDate && plan.endDate) {
        subtitleText += ` | Période: ${new Date(plan.startDate).toLocaleDateString('fr-FR')} - ${new Date(plan.endDate).toLocaleDateString('fr-FR')}`;
      } else if (plan.startDate) {
        subtitleText += ` | À partir du ${new Date(plan.startDate).toLocaleDateString('fr-FR')}`;
      } else if (plan.endDate) {
        subtitleText += ` | Jusqu'au ${new Date(plan.endDate).toLocaleDateString('fr-FR')}`;
      }
      
      doc.text(subtitleText, 105, 30, { align: "center" });
      
      // Current objective section
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("Objectif Actuel", 20, 45);
      
      // Prepare current objective data
      const currentObjectiveData = [
        [
          `Ligne ${plan.line}`,
          plan.cardCode && plan.cardCode.trim() !== "" ? plan.cardCode : "Non défini",
          plan.lot && plan.lot.trim() !== "" ? plan.lot : "Non défini",
          plan.objective.toLocaleString(),
          new Date().toLocaleDateString('fr-FR')
        ]
      ];
      
      // Create current objective table
      autoTable(doc, {
        head: [["Ligne", "Code de Carte", "Référence Lot", "Nombre de Cartes", "Date"]],
        body: currentObjectiveData,
        startY: 50,
        styles: {
          fontSize: 10,
          cellPadding: 4,
        },
        headStyles: {
          fillColor: [59, 130, 246], // Blue color
          textColor: 255,
          fontStyle: 'bold',
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252], // Light gray
        },
        columnStyles: {
          0: { cellWidth: 25 }, // Ligne
          1: { cellWidth: 50 }, // Code de Carte
          2: { cellWidth: 40 }, // Nombre de Cartes
          3: { cellWidth: 40 }, // Date
        },
        margin: { top: 50 },
      });
      
      // Add modification history
      let currentY = (doc as any).lastAutoTable.finalY + 20;
      
      // History header
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(`Historique des modifications - Ligne ${lineNumber}`, 20, currentY);
      currentY += 10;
      
      if (lineModifications.length > 0) {
        // Prepare modification data
        const modificationData = lineModifications.map((mod) => [
          formatDate(mod.modifiedAt),
          mod.oldObjective.toLocaleString(),
          mod.newObjective.toLocaleString(),
          mod.oldCardCode || "Aucun",
          mod.newCardCode || "Aucun"
        ]);
        
        // Create modification table
        autoTable(doc, {
          head: [["Date de Modification", "Ancien Objectif", "Nouvel Objectif", "Ancien Code", "Nouveau Code"]],
          body: modificationData,
          startY: currentY,
          styles: {
            fontSize: 9,
            cellPadding: 3,
          },
          headStyles: {
            fillColor: [75, 85, 99], // Gray color
            textColor: 255,
            fontStyle: 'bold',
          },
          alternateRowStyles: {
            fillColor: [249, 250, 251], // Very light gray
          },
          columnStyles: {
            0: { cellWidth: 35 }, // Date de Modification
            1: { cellWidth: 30 }, // Ancien Objectif
            2: { cellWidth: 30 }, // Nouvel Objectif
            3: { cellWidth: 35 }, // Ancien Code
            4: { cellWidth: 35 }, // Nouveau Code
          },
          margin: { top: 5 },
        });
      } else {
        // No modifications message
        doc.setFontSize(12);
        doc.setFont("helvetica", "italic");
        doc.setTextColor(100, 100, 100);
        doc.text("Aucune modification enregistrée pour cette ligne.", 105, currentY + 10, { align: "center" });
      }
      
      // Footer
      const finalY = doc.internal.pageSize.height - 20;
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 100);
      doc.text(`Rapport généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 105, finalY, { align: "center" });
      
      // Save the PDF
      doc.save(`objectif-ligne-${lineNumber}-${new Date().toISOString().split('T')[0]}.pdf`);
      
      // Show success message
      setSuccessMessage(`PDF pour la ligne ${lineNumber} exporté avec succès !`);
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error exporting line PDF:", error);
      setError("Erreur lors de l'export PDF");
      setTimeout(() => setError(""), 3000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title="Objectifs de Production | Factory Quality Control"
        description="Gestion des objectifs de production par ligne"
      />
      
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 mb-2">
              🎯 Objectifs de Production par Ligne
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              Définir et gérer les objectifs de production pour chaque ligne de production
            </p>
          </div>
          <button
            onClick={exportToPDF}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center space-x-2 shadow-lg"
            title="Exporter en PDF"
          >
            <Download className="w-5 h-5" />
            <span>Exporter PDF</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center">
            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-red-800 dark:text-red-200">{error}</span>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" />
            <span className="text-green-800 dark:text-green-200">{successMessage}</span>
          </div>
        </div>
      )}

      {/* Line Objectives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {linePlans.map((plan) => {
          const lineModifications = getFilteredModifications(plan.line);
          
          return (
            <div key={plan.line} className="bg-white dark:bg-white/[0.03] rounded-2xl border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow">
              {/* Plan Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="font-bold text-white text-lg">
                      {plan.line}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white text-lg">
                      Ligne {plan.line}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Objectif quotidien
                    </p>
                  </div>
                </div>
                <Target className="w-6 h-6 text-blue-500" />
              </div>

              {/* Objective Section */}
              <div className="mb-6">
                {plan.isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Nombre de cartes
                      </label>
                      <input
                        type="number"
                        value={plan.tempObjective}
                        onChange={(e) => handleInputChange(plan.line, parseInt(e.target.value) || 0)}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        min="1"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Code de carte
                      </label>
                      <input
                        type="text"
                        value={plan.tempCardCode}
                        onChange={(e) => handleCardCodeChange(plan.line, e.target.value)}
                        placeholder="Ex: CARD-001, MODEL-A, etc."
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Référence du Lot
                      </label>
                      <input
                        type="text"
                        value={plan.tempLot}
                        onChange={(e) => handleLotChange(plan.line, e.target.value)}
                        placeholder="Ex: LOT-2023-001, REF-A123, etc."
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleSave(plan.line)}
                        className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Sauvegarder
                      </button>
                      <button
                        onClick={() => handleCancel(plan.line)}
                        className="px-4 py-2 bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-700 text-gray-700 dark:text-white font-medium rounded-lg transition-colors"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
                        {plan.objective.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        cartes par jour
                      </div>
                      <div className="mt-2 flex flex-col gap-2">
                        {plan.cardCode && plan.cardCode.trim() !== "" && (
                          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <div className="text-sm font-medium text-blue-700 dark:text-blue-300">
                              Code: {plan.cardCode}
                            </div>
                          </div>
                        )}
                        {plan.lot && plan.lot.trim() !== "" && (
                          <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                            <div className="text-sm font-medium text-green-700 dark:text-green-300">
                              Lot: {plan.lot}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleEdit(plan.line)}
                      className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-white font-medium rounded-lg transition-colors flex items-center justify-center"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Modifier
                    </button>
                  </div>
                )}
              </div>

                {/* Modification History */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <div className="flex flex-col space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                      <Clock className="w-4 h-4 mr-2" />
                      Historique des modifications
                    </h4>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => toggleDateFilter(plan.line)}
                        className="text-xs flex items-center text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
                        title={plan.showDateFilter ? "Masquer les filtres" : "Filtrer par date"}
                      >
                        {plan.showDateFilter ? "Masquer filtres" : "Filtrer"}
                      </button>
                      <button
                        onClick={() => exportLineToPDF(plan.line)}
                        className="text-xs flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                        title="Exporter l'historique en PDF"
                      >
                        <FileText className="w-3 h-3 mr-1" />
                        Exporter PDF
                      </button>
                    </div>
                  </div>
                  
                  {plan.showDateFilter && (
                    <div className="grid grid-cols-2 gap-2 p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                          Date début
                        </label>
                        <input
                          type="date"
                          value={plan.startDate}
                          onChange={(e) => handleDateChange(plan.line, 'startDate', e.target.value)}
                          className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                          Date fin
                        </label>
                        <input
                          type="date"
                          value={plan.endDate}
                          onChange={(e) => handleDateChange(plan.line, 'endDate', e.target.value)}
                          className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
                {lineModifications.length > 0 ? (
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {lineModifications.slice(0, 3).map((mod) => (
                      <div key={mod.id} className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            {mod.newObjective > mod.oldObjective ? (
                              <ArrowUp className="w-3 h-3 text-green-500" />
                            ) : (
                              <ArrowDown className="w-3 h-3 text-red-500" />
                            )}
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                              {mod.oldObjective.toLocaleString()} → {mod.newObjective.toLocaleString()}
                            </span>
                          </div>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatDate(mod.modifiedAt)}
                          </span>
                        </div>
                        {(mod.oldCardCode || mod.newCardCode) && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Code: {mod.oldCardCode || "Aucun"} → {mod.newCardCode || "Aucun"}
                          </div>
                        )}
                      </div>
                    ))}
                    {lineModifications.length > 3 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                        +{lineModifications.length - 3} autres modifications
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-2 text-gray-500 dark:text-gray-400 text-sm">
                    Aucune modification
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>


    </>
  );
}
