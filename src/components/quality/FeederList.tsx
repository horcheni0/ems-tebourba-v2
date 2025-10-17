import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Button from '../ui/button/Button';
import Badge from '../ui/badge/Badge';
import Select from '../form/Select';
import InputField from '../form/input/InputField';
import Label from '../form/Label';
import { factoryAPI } from '../../services/api';

// Extend jsPDF with autoTable
declare module "jspdf" {
  interface jsPDF {
    lastAutoTable: {
      finalY: number;
    };
  }
}

// Helper function to format dates since we don't have date-fns
const formatDate = (dateString: string, includeTime: boolean = false): string => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  if (includeTime) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }
  
  return `${year}-${month}-${day}`;
};

interface Feeder {
  id: string;
  date: string;
  feederNumber: string;
  line: number;
  msrActive?: boolean;
  msrNote?: string;
  panaActive?: boolean;
  panaNote?: string;
  phyActive?: boolean;
  phyNote?: string;
  phy1Active?: boolean;
  phy1Note?: string;
  phy2Active?: boolean;
  phy2Note?: string;
  gsmActive?: boolean;
  gsmNote?: string;
  smgActive?: boolean;
  smgNote?: string;
  notes?: string;
  createdAt: string;
}

interface LineComponents {
  [key: string]: {
    label: string;
    components: string[];
  }
}

const lineComponentsMap: LineComponents = {
  '1': {
    label: 'Line 1',
    components: ['MSR', 'PANA', 'PHY']
  },
  '2': {
    label: 'Line 2',
    components: ['MSR', 'PANA', 'GSM']
  },
  '3': {
    label: 'Line 3',
    components: ['PANA', 'PHY1', 'PHY2']
  },
  '4': {
    label: 'Line 4',
    components: ['SMG', 'PHY1', 'PHY2']
  },
  '5': {
    label: 'Line 5',
    components: ['MSR', 'PHY1', 'PHY2']
  },
  '6': {
    label: 'Line 6',
    components: ['MSR', 'PHY1', 'PHY2']
  }
};

const FeederList: React.FC = () => {
  const navigate = useNavigate();
  const [feeders, setFeeders] = useState<Feeder[]>([]);
  const [filteredFeeders, setFilteredFeeders] = useState<Feeder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFeeder, setSelectedFeeder] = useState<Feeder | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Filters
  const [lineFilter, setLineFilter] = useState<string>('');
  const [feederNumberFilter, setFeederNumberFilter] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('');

  const fetchFeeders = async () => {
    try {
      setIsLoading(true);
      // Use factoryAPI to fetch feeders
      const data = await factoryAPI.getAllFeeders();
      setFeeders(data);
      setFilteredFeeders(data);
    } catch (error) {
      console.error('Error fetching feeder data:', error);
      setErrorMessage('Échec du chargement des données feeder');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeders();
  }, []);

  useEffect(() => {
    // Apply filters
    let result = [...feeders];
    
    if (lineFilter) {
      result = result.filter(feeder => feeder.line === parseInt(lineFilter));
    }
    
    if (feederNumberFilter) {
      result = result.filter(feeder => 
        feeder.feederNumber.toLowerCase().includes(feederNumberFilter.toLowerCase())
      );
    }
    
    if (dateFilter) {
      const filterDate = new Date(dateFilter);
      // Set time to midnight for date-only comparison
      filterDate.setHours(0, 0, 0, 0);
      
      result = result.filter(feeder => {
        const feederDate = new Date(feeder.date);
        // Set time to midnight for date-only comparison
        feederDate.setHours(0, 0, 0, 0);
        return feederDate.getTime() === filterDate.getTime();
      });
    }
    
    setFilteredFeeders(result);
  }, [feeders, lineFilter, feederNumberFilter, dateFilter]);

  const handleViewDetails = (feeder: Feeder) => {
    setSelectedFeeder(feeder);
    setShowDetails(true);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedFeeder(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet enregistrement feeder ?')) {
      return;
    }
    
    try {
      // Use factoryAPI to delete feeder
      await factoryAPI.deleteFeeder(id);
      
      setSuccessMessage('Enregistrement feeder supprimé avec succès');
      fetchFeeders();
      
      if (selectedFeeder?.id === id) {
        handleCloseDetails();
      }
      
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (error) {
      console.error('Error deleting feeder record:', error);
      setErrorMessage('Échec de la suppression de l\'enregistrement feeder');
    }
  };

  const exportToPdf = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      const margin = 20;
      let yPosition = margin;
      
      // Set font styles
      doc.setFont("helvetica");
      
      // Header
      doc.setFontSize(24);
      doc.setTextColor(44, 62, 80);
      doc.text("Rapport des Feeders", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 15;
      
      doc.setFontSize(12);
      doc.setTextColor(127, 140, 141);
      doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, pageWidth / 2, yPosition, { align: "center" });
      yPosition += 20;
      
      // Filter Summary
      if (lineFilter || feederNumberFilter || dateFilter) {
        doc.setFontSize(14);
        doc.setTextColor(44, 62, 80);
        doc.text("Filtres Appliqués", margin, yPosition);
        yPosition += 10;
        
        const activeFilters = [];
        if (lineFilter) activeFilters.push(["Ligne", `Ligne ${lineFilter}`]);
        if (feederNumberFilter) activeFilters.push(["Numéro de Feeder", feederNumberFilter]);
        if (dateFilter) activeFilters.push(["Date", dateFilter]);
        
        if (activeFilters.length > 0) {
          autoTable(doc, {
            startY: yPosition,
            head: [["Filtre", "Valeur"]],
            body: activeFilters,
            theme: 'striped',
            headStyles: {
              fillColor: [155, 89, 182],
              textColor: 255,
              fontStyle: 'bold'
            },
            bodyStyles: {
              textColor: 44,
              fontSize: 9
            },
            margin: { left: margin, right: margin }
          });
          yPosition = (doc as any).lastAutoTable.finalY + 15;
        }
      }
      
      // Summary Statistics
      doc.setFontSize(16);
      doc.setTextColor(44, 62, 80);
      doc.text("Résumé des Feeders", margin, yPosition);
      yPosition += 10;
      
      // Calculate statistics
      const totalFeeders = filteredFeeders.length;
      
      // Count by line
      const lineStats = filteredFeeders.reduce((acc, feeder) => {
        const line = feeder.line.toString();
        acc[line] = (acc[line] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const statsData = [
        ["Métrique", "Valeur"],
        ["Nombre Total de Feeders", totalFeeders.toString()]
      ];
      
      Object.entries(lineStats).forEach(([line, count]) => {
        statsData.push([`Feeders sur Ligne ${line}`, count.toString()]);
      });
      
      autoTable(doc, {
        startY: yPosition,
        head: [statsData[0]],
        body: statsData.slice(1),
        theme: 'grid',
        headStyles: {
          fillColor: [52, 152, 219],
          textColor: 255,
          fontStyle: 'bold'
        },
        bodyStyles: {
          textColor: 44,
          fontSize: 10
        },
        margin: { left: margin, right: margin }
      });
      
      yPosition = (doc as any).lastAutoTable.finalY + 15;
      
      // Check if we need a new page for the detailed data
      if (yPosition > pageHeight - 100) {
        doc.addPage();
        yPosition = margin;
      }
      
      // Detailed Feeder Data
      doc.setFontSize(14);
      doc.setTextColor(44, 62, 80);
      doc.text("Données Détaillées", margin, yPosition);
      yPosition += 10;
      
      const tableData = filteredFeeders.map(feeder => {
        const lineComponents = lineComponentsMap[feeder.line.toString()]?.components || [];
        
        // Get active/inactive components
        const activeComponents = lineComponents.filter(comp => {
          const key = comp.toLowerCase() as keyof Feeder;
          const activeKey = `${key}Active` as keyof Feeder;
          return feeder[activeKey] === true;
        }).join(', ');
        
        const inactiveComponents = lineComponents.filter(comp => {
          const key = comp.toLowerCase() as keyof Feeder;
          const activeKey = `${key}Active` as keyof Feeder;
          return feeder[activeKey] === false;
        }).join(', ');
        
        return [
          formatDate(feeder.date),
          feeder.feederNumber,
          `Ligne ${feeder.line}`,
          activeComponents || 'Aucun',
          inactiveComponents || 'Aucun',
          feeder.notes || '-'
        ];
      });
      
      autoTable(doc, {
        startY: yPosition,
        head: [["Date", "Numéro de Feeder", "Ligne", "Composants Actifs", "Composants Inactifs", "Notes"]],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [231, 76, 60],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 8
        },
        bodyStyles: {
          textColor: 44,
          fontSize: 7
        },
        margin: { left: margin, right: margin },
        styles: {
          overflow: 'linebreak',
          cellWidth: 'auto'
        },
        columnStyles: {
          0: { cellWidth: 20 },
          1: { cellWidth: 25 },
          2: { cellWidth: 15 },
          3: { cellWidth: 30 },
          4: { cellWidth: 30 },
          5: { cellWidth: 40 }
        }
      });
      
      // Footer
      const finalY = (doc as any).lastAutoTable.finalY + 10;
      if (finalY < pageHeight - 30) {
        doc.setFontSize(10);
        doc.setTextColor(127, 140, 141);
        doc.text("Rapport généré automatiquement par le système de contrôle qualité", pageWidth / 2, finalY, { align: "center" });
      }
      
      // Save the PDF
      const fileName = `rapport_feeders_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
      setSuccessMessage('PDF exporté avec succès');
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      setErrorMessage('Échec de l\'exportation PDF');
    }
  };


  // Function to get component status for a feeder
  const getComponentStatus = (feeder: Feeder, component: string) => {
    // Convert component name to lowercase for database keys
    const lowerComp = component.toLowerCase();
    const activeKey = `${lowerComp}Active` as keyof Feeder;
    const noteKey = `${lowerComp}Note` as keyof Feeder;
    
    // Use nullish coalescing to provide default values
    const isActive = (feeder[activeKey] as boolean | undefined) ?? false;
    const note = (feeder[noteKey] as string | undefined) ?? '';
    
    return { isActive, note };
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
              Enregistrements Feeder
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Consulter et gérer les enregistrements d'état des composants feeder
            </p>
          </div>
          
          {errorMessage && (
            <div className="w-full p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="text-red-800 dark:text-red-200">{errorMessage}</span>
              </div>
            </div>
          )}
          
          {successMessage && (
            <div className="w-full p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-green-800 dark:text-green-200">{successMessage}</span>
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={exportToPdf}
              disabled={isLoading || filteredFeeders.length === 0}
              className="flex items-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 12H15M12 9V15M12 3V4M19.071 4.92893L18.364 5.63604M21 12H20M4 12H3M5.63604 5.63604L4.92893 4.92893" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 22C16.4183 22 20 18.4183 20 14C20 9.58172 16.4183 6 12 6C7.58172 6 4 9.58172 4 14C4 18.4183 7.58172 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Exporter PDF
            </Button>
            <Button
              onClick={() => navigate('/feeder-form')}
              className="flex items-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Ajouter un Feeder
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <div className="mb-4">
            <Label htmlFor="lineFilter">Filtrer par Ligne</Label>
            <Select
              value={lineFilter}
              onChange={(value) => setLineFilter(value)}
              options={[
                { value: "", label: "Toutes les Lignes" },
                ...Object.entries(lineComponentsMap).map(([lineNum, lineData]) => ({
                  value: lineNum,
                  label: lineData.label
                }))
              ]}
            />
          </div>
          
          <div className="mb-4">
            <Label htmlFor="feederNumberFilter">Numéro de Feeder</Label>
            <InputField
              id="feederNumberFilter"
              placeholder="Rechercher par numéro de feeder"
              value={feederNumberFilter}
              onChange={(e) => setFeederNumberFilter(e.target.value)}
            />
          </div>
          
          <div className="mb-4">
            <Label htmlFor="dateFilter">Date</Label>
            <InputField
              id="dateFilter"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredFeeders.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            Aucun enregistrement feeder trouvé.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Numéro de Feeder
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Ligne
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    État des Composants
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                {filteredFeeders.map((feeder) => {
                  const lineComponents = lineComponentsMap[feeder.line.toString()]?.components || [];
                  const activeCount = lineComponents.filter(comp => {
                    const status = getComponentStatus(feeder, comp);
                    return status.isActive;
                  }).length;
                  
                  return (
                    <tr key={feeder.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {formatDate(feeder.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        {feeder.feederNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                        Line {feeder.line}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <Badge color={activeCount === lineComponents.length ? 'success' : 'warning'}>
                            {activeCount}/{lineComponents.length} Actif
                          </Badge>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleViewDetails(feeder)}
                        >
                          Voir Détails
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(feeder.id)}
                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          Supprimer
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetails && selectedFeeder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                  Détails du Feeder
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCloseDetails}
                >
                  Fermer
                </Button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Numéro de Feeder</h4>
                  <p className="mt-1 text-gray-900 dark:text-gray-100">{selectedFeeder.feederNumber}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Ligne</h4>
                  <p className="mt-1 text-gray-900 dark:text-gray-100">Ligne {selectedFeeder.line}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Date</h4>
                  <p className="mt-1 text-gray-900 dark:text-gray-100">
                    {formatDate(selectedFeeder.date, true)}
                  </p>
                </div>
                
                {selectedFeeder.notes && (
                  <div className="md:col-span-2">
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Notes</h4>
                    <p className="mt-1 text-gray-900 dark:text-gray-100">{selectedFeeder.notes}</p>
                  </div>
                )}
              </div>
              
              <h4 className="text-lg font-medium text-gray-800 dark:text-gray-100 mb-4">
                État des Composants
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lineComponentsMap[selectedFeeder.line.toString()]?.components.map((component) => {
                  const { isActive, note } = getComponentStatus(selectedFeeder, component);
                  
                  return (
                    <div 
                      key={component}
                      className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium text-gray-800 dark:text-gray-100">{component}</h5>
                        <Badge color={isActive ? 'success' : 'error'}>
                          {isActive ? 'Actif' : 'Inactif'}
                        </Badge>
                      </div>
                      
                      {!isActive && note && (
                        <div>
                          <h6 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                            Raison d'inactivité:
                          </h6>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{note}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeederList;
