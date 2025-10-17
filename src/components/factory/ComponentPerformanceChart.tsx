import { useState, useEffect } from "react";
import { PieChart, Clock, TrendingUp, AlertTriangle, Edit, Save, X, Download } from "lucide-react";
import { factoryAPI } from "../../services/api";
import Button from "../ui/button/Button";
import InputField from "../form/input/InputField";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface ComponentData {
  id: string;
  component: string;
  line: number;
  cardCode: string;
  lot: string;
  produced: number;
  failed: number;
  failureRate: number;
  avgTime: number;
  efficiency: number;
  createdAt: string;
  entryDate: string;
  entryTime: string;
  userId: string;
  userName: string;
  problemDetails?: string;
}

export default function ComponentPerformanceChart() {
  const [componentData, setComponentData] = useState<ComponentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<ComponentData>>({});
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    fetchComponentPerformance();
  }, []);

  const fetchComponentPerformance = async () => {
    try {
      setLoading(true);
      const response = await factoryAPI.getComponentPerformance();
      if (response.success) {
        setComponentData(response.data);
      } else {
        setError("Erreur lors du chargement des données");
      }
    } catch (error) {
      console.error("Error fetching component performance:", error);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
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

  // Group components by machine type
  const groupedComponents = componentData.reduce((acc, component) => {
    const machineType = component.component;
    if (!acc[machineType]) {
      acc[machineType] = [];
    }
    acc[machineType].push(component);
    return acc;
  }, {} as Record<string, ComponentData[]>);

  // Calculate summary for each machine group
  const getMachineSummary = (components: ComponentData[]) => {
    const totalProduced = components.reduce((sum, c) => sum + c.produced, 0);
    const totalFailed = components.reduce((sum, c) => sum + c.failed, 0);
    const totalTime = components.reduce((sum, c) => sum + c.avgTime, 0);
    const avgFailureRate = components.reduce((sum, c) => sum + c.failureRate, 0) / components.length;
    const avgEfficiency = components.reduce((sum, c) => sum + c.efficiency, 0) / components.length;

    return {
      totalProduced,
      totalFailed,
      totalTime,
      avgFailureRate: isNaN(avgFailureRate) ? 0 : avgFailureRate,
      avgEfficiency: isNaN(avgEfficiency) ? 0 : avgEfficiency,
      entriesCount: components.length
    };
  };

  const handleEdit = (component: ComponentData) => {
    setEditingId(component.id);
    setEditData({
      cardCode: component.cardCode,
      lot: component.lot,
      produced: component.produced,
      failed: component.failed,
      avgTime: component.avgTime,
      problemDetails: component.problemDetails
    });
  };

  const handleSave = async (id: string) => {
    try {
      const response = await factoryAPI.updateProductionEntry(id, {
        cardCode: editData.cardCode,
        lot: editData.lot,
        quantity: editData.produced,
        failedCards: editData.failed,
        timeSpent: editData.avgTime,
        problemDetails: editData.problemDetails
      });

      if (response.success) {
        await fetchComponentPerformance(); // Refresh data
        setEditingId(null);
        setEditData({});
      } else {
        setError("Erreur lors de la mise à jour");
      }
    } catch (error) {
      console.error("Error updating entry:", error);
      setError("Erreur de connexion au serveur");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData({});
  };

  const handleInputChange = (field: keyof ComponentData, value: any) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const exportToPDF = async () => {
    try {
      setIsExporting(true);
      
      const doc = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
      
      // Title
      doc.setFontSize(16);
      doc.text('Entrées de Production - Rapport Détaillé', 20, 20);
      
      // Date
      doc.setFontSize(10);
      doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 20, 30);
      
      // Prepare data for table
      const tableData = componentData.map(component => [
        component.line.toString(),
        getComponentLabel(component.component),
        component.cardCode,
        component.lot,
        component.produced.toLocaleString(),
        `${component.avgTime.toFixed(1)}h`,
        component.failed.toString(),
        `${component.failureRate.toFixed(2)}%`,
        `${component.efficiency.toFixed(1)}%`,
        component.entryTime,
        component.userName
      ]);

      autoTable(doc, {
        head: [['Ligne', 'Machine', 'Code Carte', 'Lot', 'Produites', 'Temps', 'Défauts', 'Taux Défaut', 'Efficacité', 'Heure', 'Opérateur']],
        body: tableData,
        startY: 40,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [59, 130, 246] },
        alternateRowStyles: { fillColor: [248, 250, 252] }
      });

      // Save the PDF
      const now = new Date();
      const day = now.getDate().toString().padStart(2, '0');
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const year = now.getFullYear();
      const hour = now.getHours().toString().padStart(2, '0');
      const minute = now.getMinutes().toString().padStart(2, '0');
      
      doc.save(`entrees-production-${day}_${month}_${year}_${hour}_${minute}.pdf`);
      
    } catch (error) {
      console.error('Error exporting PDF:', error);
      setError('Erreur lors de l\'export PDF');
    } finally {
      setIsExporting(false);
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

  if (componentData.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
            <PieChart className="w-5 h-5 inline mr-2" />
            Entrées de Production - Aujourd'hui
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Toutes les entrées du {new Date().toLocaleDateString('fr-FR')}, organisées par machine
          </p>
        </div>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          Aucune entrée de production pour aujourd'hui
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <div className="mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
              <PieChart className="w-5 h-5 inline mr-2" />
              Entrées de Production - Aujourd'hui
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Toutes les entrées du {new Date().toLocaleDateString('fr-FR')}, organisées par machine
            </p>
          </div>
          <Button
            onClick={exportToPDF}
            disabled={isExporting || componentData.length === 0}
            className="flex items-center space-x-2"
            variant="outline"
          >
            {isExporting ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{isExporting ? 'Export...' : 'Export PDF'}</span>
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedComponents).map(([machineType, components]) => {
          const summary = getMachineSummary(components);
          
          return (
            <div key={machineType} className="bg-white dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Machine Group Header */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white">
                      {getComponentLabel(machineType)}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {summary.entriesCount} entrée{summary.entriesCount > 1 ? 's' : ''} aujourd'hui
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {summary.totalProduced.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">cartes totales</div>
                  </div>
                </div>
                
                {/* Summary Stats */}
                <div className="grid grid-cols-4 gap-4 mt-4">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-800 dark:text-white">
                      {summary.totalTime.toFixed(1)}h
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Temps total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-red-600 dark:text-red-400">
                      {summary.totalFailed}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Défauts totaux</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                      {summary.avgFailureRate.toFixed(2)}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Taux moyen</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                      {summary.avgEfficiency.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Efficacité moy.</div>
                  </div>
                </div>
              </div>

              {/* Individual Entries */}
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {components.map((component, index) => (
                  <div key={component.id} className="bg-gray-50 dark:bg-gray-800/30 p-4">
                    {/* Entry Header */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                          <span className="font-semibold text-blue-600 dark:text-blue-400 text-sm">
                            {component.line}
                          </span>
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-800 dark:text-white">
                            Entrée #{index + 1} - {component.entryTime}
                          </h5>
                          <div className="flex space-x-2 text-xs">
                            {editingId === component.id ? (
                              <div className="flex space-x-2">
                                <InputField
                                  type="text"
                                  value={editData.cardCode || ''}
                                  onChange={(e) => handleInputChange('cardCode', e.target.value)}
                                  placeholder="Code carte"
                                  className="text-xs p-1 w-20"
                                />
                                <InputField
                                  type="text"
                                  value={editData.lot || ''}
                                  onChange={(e) => handleInputChange('lot', e.target.value)}
                                  placeholder="Lot"
                                  className="text-xs p-1 w-20"
                                />
                              </div>
                            ) : (
                              <>
                                <span className="text-blue-600 dark:text-blue-400">
                                  Code: {component.cardCode}
                                </span>
                                <span className="text-green-600 dark:text-green-400">
                                  Lot: {component.lot}
                                </span>
                              </>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Opérateur: {component.userName}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          component.failureRate > 2 
                            ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                            : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                        }`}>
                          {component.failureRate.toFixed(2)}% défaut
                        </span>
                        {editingId === component.id ? (
                          <div className="flex space-x-1">
                            <button
                              onClick={() => handleSave(component.id)}
                              className="p-1 rounded text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={handleCancel}
                              className="p-1 rounded text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleEdit(component)}
                            className="p-1 rounded text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/20"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Statistics Grid */}
                    <div className="grid grid-cols-4 gap-4 text-sm mb-3">
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="w-4 h-4 text-blue-500" />
                        <div>
                          {editingId === component.id ? (
                            <InputField
                              type="number"
                              value={editData.produced || 0}
                              onChange={(e) => handleInputChange('produced', parseInt(e.target.value) || 0)}
                              placeholder="Produites"
                              className="text-xs p-1 w-20"
                            />
                          ) : (
                            <div className="font-medium text-gray-800 dark:text-white">
                              {component.produced.toLocaleString()}
                            </div>
                          )}
                          <div className="text-gray-500 dark:text-gray-400">Cartes</div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-orange-500" />
                        <div>
                          {editingId === component.id ? (
                            <InputField
                              type="number"
                              step="0.1"
                              value={editData.avgTime || 0}
                              onChange={(e) => handleInputChange('avgTime', parseFloat(e.target.value) || 0)}
                              placeholder="Temps"
                              className="text-xs p-1 w-20"
                            />
                          ) : (
                            <div className="font-medium text-gray-800 dark:text-white">
                              {component.avgTime.toFixed(1)}h
                            </div>
                          )}
                          <div className="text-gray-500 dark:text-gray-400">Temps</div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <div>
                          {editingId === component.id ? (
                            <InputField
                              type="number"
                              value={editData.failed || 0}
                              onChange={(e) => handleInputChange('failed', parseInt(e.target.value) || 0)}
                              placeholder="Défauts"
                              className="text-xs p-1 w-20"
                            />
                          ) : (
                            <div className="font-medium text-gray-800 dark:text-white">
                              {component.failed}
                            </div>
                          )}
                          <div className="text-gray-500 dark:text-gray-400">Défauts</div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <PieChart className="w-4 h-4 text-purple-500" />
                        <div>
                          <div className="font-medium text-gray-800 dark:text-white">
                            {component.efficiency.toFixed(1)}%
                          </div>
                          <div className="text-gray-500 dark:text-gray-400">Efficacité</div>
                        </div>
                      </div>
                    </div>

                    {/* Problem Details (if editing) */}
                    {editingId === component.id && (
                      <div className="mb-3">
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Détails problème:
                        </label>
                        <textarea
                          value={editData.problemDetails || ''}
                          onChange={(e) => handleInputChange('problemDetails', e.target.value)}
                          placeholder="Décrire les problèmes rencontrés..."
                          className="w-full text-xs p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          rows={2}
                        />
                      </div>
                    )}

                    {/* Efficiency Bar */}
                    <div className="mt-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500 dark:text-gray-400">Efficacité</span>
                        <span className="text-gray-500 dark:text-gray-400">{component.efficiency.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${
                            component.efficiency >= 90 ? 'bg-green-500' :
                            component.efficiency >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(component.efficiency, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Global Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
          Résumé de la journée
        </h4>
        <div className="grid grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {componentData.reduce((sum, comp) => sum + comp.produced, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Cartes Produites</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {componentData.reduce((sum, comp) => sum + comp.avgTime, 0).toFixed(1)}h
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Temps Total</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {componentData.reduce((sum, comp) => sum + comp.failed, 0)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Défauts</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {componentData.length > 0 ? (componentData.reduce((sum, comp) => sum + comp.efficiency, 0) / componentData.length).toFixed(1) : '0'}%
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Efficacité Moyenne</div>
          </div>
        </div>
      </div>
    </div>
  );
}