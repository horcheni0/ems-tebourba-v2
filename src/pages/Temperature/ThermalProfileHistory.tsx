import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Filter, Download, Settings, Eye, FileText, ArrowLeft, Trash2 } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import Label from "../../components/form/Label";
import { factoryAPI } from "../../services/api";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ThermalProfileRecord {
  id: string;
  controller: string;
  furnace: string;
  measurementDate: string;
  pdfFileName: string;
  pdfFileUrl: string;
  pdfFileSize?: number;
  createdAt: string;
  updatedAt: string;
}

export default function ThermalProfileHistory() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<ThermalProfileRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<ThermalProfileRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [controllerFilter, setControllerFilter] = useState("");
  const [furnaceFilter, setFurnaceFilter] = useState("");
  const [exporting, setExporting] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0
  });
  const [controllerOptions, setControllerOptions] = useState([
    { value: "", label: "Tous les contrôleurs" }
  ]);

  // Furnace options
  const furnaceOptions = [
    { value: "", label: "Tous les fours" },
    { value: "HELLER", label: "HELLER" },
    { value: "HOTFLOW7-1", label: "HOTFLOW7 (Four 1)" },
    { value: "HOTFLOW7-2", label: "HOTFLOW7 (Four 2)" },
    { value: "EXELSUIS", label: "EXELSUIS" },
    { value: "HOTFLOW7-3", label: "HOT FLOW7 (Four 3)" }
  ];

  // Load data
  const loadData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (dateFrom) params.append('startDate', dateFrom);
      if (dateTo) params.append('endDate', dateTo);
      if (controllerFilter) params.append('controller', controllerFilter);
      if (furnaceFilter) params.append('furnace', furnaceFilter);
      params.append('page', pagination.page.toString());
      params.append('limit', pagination.limit.toString());

      const response = await factoryAPI.getThermalProfiles(params);
      
      if (response.success) {
        setRecords(response.data);
        setPagination(response.pagination);
        
        // Update controller options
        const controllers = [...new Set(response.data.map((record: ThermalProfileRecord) => record.controller))] as string[];
        setControllerOptions([
          { value: "", label: "Tous les contrôleurs" },
          ...controllers.map((controller) => ({ value: controller, label: controller }))
        ]);
      } else {
        console.error('Error loading thermal profiles:', response.error);
      }
    } catch (error) {
      console.error('Error loading thermal profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount and when filters change
  useEffect(() => {
    loadData();
  }, [pagination.page, dateFrom, dateTo, controllerFilter, furnaceFilter]);

  // Client-side search filtering
  useEffect(() => {
    let filtered = records;

    if (searchTerm) {
      filtered = filtered.filter(record =>
        record.controller.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.furnace.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.pdfFileName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredRecords(filtered);
  }, [records, searchTerm]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '-';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleViewPDF = async (record: ThermalProfileRecord) => {
    try {
      // Construct the full URL for the PDF
      const pdfUrl = `http://localhost:5000${record.pdfFileUrl}`;
      console.log('Opening PDF:', pdfUrl);
      console.log('Record data:', record);
      
      // Test if the URL is accessible first
      try {
        const response = await fetch(pdfUrl, { method: 'HEAD' });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        console.log('PDF URL is accessible');
      } catch (fetchError) {
        console.error('PDF URL not accessible:', fetchError);
        alert(`Le fichier PDF n'est pas accessible. URL: ${pdfUrl}\nErreur: ${fetchError}`);
        return;
      }
      
      // First try to open in new tab
      const newWindow = window.open(pdfUrl, '_blank');
      
      if (!newWindow) {
        // If popup blocked, try alternative method
        const link = document.createElement('a');
        link.href = pdfUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Error opening PDF:', error);
      alert('Erreur lors de l\'ouverture du PDF. Vérifiez que le serveur backend est en cours d\'exécution.');
    }
  };

  const handleDownloadPDF = async (record: ThermalProfileRecord) => {
    try {
      // Construct the full URL for the PDF
      const pdfUrl = `http://localhost:5000${record.pdfFileUrl}`;
      console.log('Downloading PDF:', pdfUrl);
      
      // Test if the URL is accessible first
      try {
        const response = await fetch(pdfUrl, { method: 'HEAD' });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        console.log('PDF URL is accessible for download');
      } catch (fetchError) {
        console.error('PDF URL not accessible for download:', fetchError);
        alert(`Le fichier PDF n'est pas accessible pour le téléchargement. URL: ${pdfUrl}\nErreur: ${fetchError}`);
        return;
      }
      
      // Create a temporary link element
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = record.pdfFileName;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      
      // Add to DOM, click, and remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Erreur lors du téléchargement du PDF');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce profil thermique ?')) {
      try {
        const response = await factoryAPI.deleteThermalProfile(id);
        if (response.success) {
          // Reload data
          loadData();
        } else {
          alert('Erreur lors de la suppression du profil thermique');
        }
      } catch (error) {
        console.error('Error deleting thermal profile:', error);
        alert('Erreur lors de la suppression du profil thermique');
      }
    }
  };

  const handleExport = async () => {
    if (exporting) return;
    
    setExporting(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      let yPosition = 20;
      
      // Set font
      doc.setFont("helvetica");
      
      // Title
      doc.setFontSize(18);
      doc.setTextColor(44, 62, 80);
      doc.text("Historique Profils Thermiques", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 10;
      
      // Subtitle
      doc.setFontSize(12);
      doc.setTextColor(127, 140, 141);
      doc.text("Département SMD - Gestion des Profils Thermiques", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 8;
      
      // Export date
      doc.setFontSize(10);
      doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, pageWidth / 2, yPosition, { align: "center" });
      yPosition += 15;
      
      // Applied filters section
      const hasFilters = dateFrom || dateTo || controllerFilter || furnaceFilter || searchTerm;
      if (hasFilters) {
        doc.setFontSize(14);
        doc.setTextColor(44, 62, 80);
        doc.text("Filtres Appliqués", 20, yPosition);
        yPosition += 8;
        
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        
        if (dateFrom) {
          doc.text(`• Date de début: ${new Date(dateFrom).toLocaleDateString('fr-FR')}`, 25, yPosition);
          yPosition += 6;
        }
        if (dateTo) {
          doc.text(`• Date de fin: ${new Date(dateTo).toLocaleDateString('fr-FR')}`, 25, yPosition);
          yPosition += 6;
        }
        if (controllerFilter) {
          doc.text(`• Contrôleur: ${controllerFilter}`, 25, yPosition);
          yPosition += 6;
        }
        if (furnaceFilter) {
          doc.text(`• Four: ${furnaceFilter}`, 25, yPosition);
          yPosition += 6;
        }
        if (searchTerm) {
          doc.text(`• Recherche: ${searchTerm}`, 25, yPosition);
          yPosition += 6;
        }
        yPosition += 8;
      }
      
      // Summary statistics
      doc.setFontSize(14);
      doc.setTextColor(44, 62, 80);
      doc.text("Résumé", 20, yPosition);
      yPosition += 8;
      
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Total des profils: ${filteredRecords.length}`, 25, yPosition);
      yPosition += 6;
      
      const furnaces = [...new Set(filteredRecords.map(r => r.furnace))];
      doc.text(`Fours utilisés: ${furnaces.length}`, 25, yPosition);
      yPosition += 6;
      
      const controllers = [...new Set(filteredRecords.map(r => r.controller))];
      doc.text(`Contrôleurs: ${controllers.length}`, 25, yPosition);
      yPosition += 15;
      
      // Prepare table data
      const tableData = filteredRecords.map(record => [
        formatDate(record.measurementDate),
        record.controller,
        record.furnace,
        record.pdfFileName,
        formatFileSize(record.pdfFileSize),
        formatDate(record.createdAt)
      ]);
      
      // Create table
      autoTable(doc, {
        head: [["Date Mesure", "Contrôleur", "Four", "Fichier PDF", "Taille", "Créé le"]],
        body: tableData,
        startY: yPosition,
        styles: {
          fontSize: 9,
          cellPadding: 3,
          overflow: 'linebreak',
          cellWidth: 'wrap'
        },
        headStyles: {
          fillColor: [59, 130, 246],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 10
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252]
        },
        columnStyles: {
          0: { cellWidth: 25 }, // Date Mesure
          1: { cellWidth: 30 }, // Contrôleur
          2: { cellWidth: 25 }, // Four
          3: { cellWidth: 40 }, // Fichier PDF
          4: { cellWidth: 20 }, // Taille
          5: { cellWidth: 25 }  // Créé le
        }
      });
      
      // Footer with page numbers
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(`Page ${i} de ${pageCount}`, pageWidth - 30, doc.internal.pageSize.height - 10);
        doc.text("EMS - Système de Gestion de la Qualité", 20, doc.internal.pageSize.height - 10);
      }
      
      // Save the PDF
      const fileName = `historique-profil-thermique-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Erreur lors de la génération du PDF');
    } finally {
      setExporting(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setDateFrom("");
    setDateTo("");
    setControllerFilter("");
    setFurnaceFilter("");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <>
      <PageMeta 
        title="Historique Profils Thermiques" 
        description="Historique et gestion des profils thermiques"
      />
      
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour
            </Button>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                <Settings className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Historique Profils Thermiques
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Consultez et filtrez l'historique des profils thermiques
                </p>
              </div>
            </div>
            
            <Button
              onClick={() => navigate('/thermal-profile')}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Settings className="w-4 h-4" />
              Nouveau Profil
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Filtres et Recherche
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {/* Search */}
            <div>
              <Label htmlFor="search">Recherche</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="search"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechercher par contrôleur, four ou fichier..."
                  className="pl-10"
                />
              </div>
            </div>

            {/* Date From */}
            <div>
              <Label htmlFor="dateFrom">Date de début</Label>
              <Input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>

            {/* Date To */}
            <div>
              <Label htmlFor="dateTo">Date de fin</Label>
              <Input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>

            {/* Controller Filter */}
            <div>
              <Label htmlFor="controller">Contrôleur</Label>
              <Select
                value={controllerFilter}
                onChange={(value) => setControllerFilter(value)}
                options={controllerOptions}
                placeholder="Tous les contrôleurs"
              />
            </div>

            {/* Furnace Filter */}
            <div>
              <Label htmlFor="furnace">Four</Label>
              <Select
                value={furnaceFilter}
                onChange={(value) => setFurnaceFilter(value)}
                options={furnaceOptions}
                placeholder="Tous les fours"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              onClick={clearFilters}
              className="text-sm px-3 py-1.5 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              Effacer les filtres
            </Button>
            <Button
              onClick={handleExport}
              disabled={exporting || filteredRecords.length === 0}
              className="text-sm px-3 py-1.5 flex items-center gap-1"
            >
              {exporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Génération...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Exporter PDF
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Results Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date Mesure
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Contrôleur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Four
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Fichier PDF
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Taille
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Créé le
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                      Aucun profil thermique trouvé
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {formatDate(record.measurementDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {record.controller}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
                          {record.furnace}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-red-500" />
                          <span className="truncate max-w-48">{record.pdfFileName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {formatFileSize(record.pdfFileSize)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(record.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={() => handleViewPDF(record)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-1"
                            title="Voir le PDF"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            onClick={() => handleDownloadPDF(record)}
                            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 p-1"
                            title="Télécharger le PDF"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            onClick={() => handleDelete(record.id)}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-1"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Affichage de {((pagination.page - 1) * pagination.limit) + 1} à {Math.min(pagination.page * pagination.limit, pagination.total)} sur {pagination.total} résultats
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="px-3 py-1 text-sm"
              >
                Précédent
              </Button>
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Page {pagination.page} sur {pagination.pages}
              </span>
              <Button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.pages}
                className="px-3 py-1 text-sm"
              >
                Suivant
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
