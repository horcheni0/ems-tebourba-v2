import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Filter, Download, Calendar, Thermometer, Droplets, Eye, FileText, ArrowLeft } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import Label from "../../components/form/Label";
import { factoryAPI } from "../../services/api";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Line } from "react-chartjs-2";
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

interface TemperatureRecord {
  id: string;
  controller: string;
  zone: string;
  measurementDate: string;
  hour: string;
  zone1Temp?: number | null;
  zone2Temp?: number | null;
  zone3Temp?: number | null;
  zone4Temp?: number | null;
  zone5Temp?: number | null;
  zone1Humidity?: number | null;
  zone2Humidity?: number | null;
  zone3Humidity?: number | null;
  zone4Humidity?: number | null;
  zone5Humidity?: number | null;
  temperatureObservations?: string | null;
  humidityObservations?: string | null;
  temperatureStatus?: string | null;
  humidityStatus?: string | null;
  overallStatus?: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function TemperatureHistory() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<TemperatureRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<TemperatureRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [controllerFilter, setControllerFilter] = useState("");
  const [zoneFilter, setZoneFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [exporting, setExporting] = useState(false);
  const [showCharts, setShowCharts] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0
  });
  const [controllerOptions, setControllerOptions] = useState([
    { value: "", label: "Tous les contrôleurs" }
  ]);

  // Zone options
  const zoneOptions = [
    { value: "", label: "Toutes les zones" },
    { value: "SMD", label: "Zone SMD" },
    { value: "MAGAZA", label: "Zone MAGAZA" },
  ];

  // Load data from API
  const loadData = async (params: any = {}) => {
    setLoading(true);
    try {
      console.log('Temperature History - API call with params:', params);
      const response = await factoryAPI.getTemperatureControls(params);
      console.log('Temperature History - API response:', response);
      
      if (response.success) {
        setRecords(response.data);
        if (response.pagination) {
          setPagination(response.pagination);
        }
        
        // Extract unique controllers for filter options
        const uniqueControllers = [...new Set(response.data.map((record: TemperatureRecord) => record.controller))] as string[];
        const controllerOpts = [
          { value: "", label: "Tous les contrôleurs" },
          ...uniqueControllers.map((controller) => ({
            value: controller,
            label: controller
          }))
        ];
        setControllerOptions(controllerOpts);
      } else {
        console.error('Failed to load temperature data:', response.error);
        setRecords([]);
      }
    } catch (error) {
      console.error('Error loading temperature data:', error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  // Status options for filter
  const statusOptions = [
    { value: "", label: "Tous les statuts" },
    { value: "OK", label: "OK" },
    { value: "WARNING", label: "Avertissement" },
    { value: "NOK", label: "Non Conforme" },
  ];

  useEffect(() => {
    // Load initial data
    loadData();
  }, []);

  // Reload data when filters change
  useEffect(() => {
    const params: any = {};
    
    if (dateFrom) {
      params.startDate = dateFrom;
      console.log('Temperature History - Start date selected:', dateFrom);
    }
    if (dateTo) {
      params.endDate = dateTo;
      console.log('Temperature History - End date selected:', dateTo);
    }
    if (controllerFilter) params.controller = controllerFilter;
    if (zoneFilter) params.zone = zoneFilter;
    if (statusFilter) params.status = statusFilter;
    
    console.log('Temperature History - Loading data with params:', params);
    loadData(params);
  }, [dateFrom, dateTo, controllerFilter, zoneFilter, statusFilter]);

  // Client-side search filter (for search term only)
  useEffect(() => {
    let filtered = records;

    // Search term filter (client-side for real-time search)
    if (searchTerm) {
      filtered = filtered.filter(record =>
        record.controller.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (record.temperatureObservations && record.temperatureObservations.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (record.humidityObservations && record.humidityObservations.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredRecords(filtered);
  }, [records, searchTerm]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OK":
        return "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20";
      case "WARNING":
        return "text-yellow-600 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-900/20";
      case "NOK":
        return "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20";
      default:
        return "text-gray-600 bg-gray-50 dark:text-gray-400 dark:bg-gray-900/20";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "OK":
        return "OK";
      case "WARNING":
        return "Avertissement";
      case "NOK":
        return "Non Conforme";
      default:
        return status;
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
      doc.text("Historique Contrôle de Températures", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 10;
      
      // Subtitle
      doc.setFontSize(12);
      doc.setTextColor(127, 140, 141);
      doc.text("Département SMD - Contrôle Température et Humidité", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 8;
      
      // Export date
      doc.setFontSize(10);
      doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, pageWidth / 2, yPosition, { align: "center" });
      yPosition += 15;
      
      // Applied filters section
      const hasFilters = dateFrom || dateTo || controllerFilter || zoneFilter || statusFilter || searchTerm;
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
        if (zoneFilter) {
          doc.text(`• Zone: ${zoneFilter}`, 25, yPosition);
          yPosition += 6;
        }
        if (statusFilter) {
          doc.text(`• Statut: ${statusFilter}`, 25, yPosition);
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
      doc.text(`Total des enregistrements: ${filteredRecords.length}`, 25, yPosition);
      yPosition += 6;
      
      const okCount = filteredRecords.filter(r => r.overallStatus === 'OK').length;
      const warningCount = filteredRecords.filter(r => r.overallStatus === 'WARNING').length;
      const nokCount = filteredRecords.filter(r => r.overallStatus === 'NOK').length;
      
      doc.text(`• OK: ${okCount}`, 25, yPosition);
      yPosition += 6;
      doc.text(`• Avertissement: ${warningCount}`, 25, yPosition);
      yPosition += 6;
      doc.text(`• Non Conforme: ${nokCount}`, 25, yPosition);
      yPosition += 15;
      
      // Prepare table data
      const tableData = filteredRecords.map(record => [
        new Date(record.measurementDate).toLocaleDateString('fr-FR'),
        record.hour,
        record.controller,
        record.zone,
        `Z1:${record.zone1Temp?.toFixed(1) || '-'}° Z2:${record.zone2Temp?.toFixed(1) || '-'}° Z3:${record.zone3Temp?.toFixed(1) || '-'}° Z4:${record.zone4Temp?.toFixed(1) || '-'}° Z5:${record.zone5Temp?.toFixed(1) || '-'}°`,
        `Z1:${record.zone1Humidity?.toFixed(1) || '-'}% Z2:${record.zone2Humidity?.toFixed(1) || '-'}% Z3:${record.zone3Humidity?.toFixed(1) || '-'}% Z4:${record.zone4Humidity?.toFixed(1) || '-'}% Z5:${record.zone5Humidity?.toFixed(1) || '-'}%`,
        record.overallStatus || 'OK',
        record.temperatureObservations || '-',
        record.humidityObservations || '-'
      ]);
      
      // Create table
      autoTable(doc, {
        head: [["Date", "Heure", "Contrôleur", "Zone", "Températures (°C)", "Humidité (%)", "Statut", "Obs. Temp.", "Obs. Hum."]],
        body: tableData,
        startY: yPosition,
        styles: {
          fontSize: 8,
          cellPadding: 2,
          overflow: 'linebreak',
          cellWidth: 'wrap'
        },
        headStyles: {
          fillColor: [59, 130, 246],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 9
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252]
        },
        columnStyles: {
          0: { cellWidth: 20 }, // Date
          1: { cellWidth: 15 }, // Heure
          2: { cellWidth: 25 }, // Contrôleur
          3: { cellWidth: 15 }, // Zone
          4: { cellWidth: 35 }, // Températures
          5: { cellWidth: 35 }, // Humidité
          6: { cellWidth: 15 }, // Statut
          7: { cellWidth: 20 }, // Obs. Temp
          8: { cellWidth: 20 }  // Obs. Hum
        },
        didDrawCell: function (data) {
          // Color code status cells
          if (data.column.index === 6 && data.cell.section === 'body') {
            const status = data.cell.text[0];
            if (status === 'OK') {
              doc.setFillColor(34, 197, 94); // Green
            } else if (status === 'WARNING') {
              doc.setFillColor(234, 179, 8); // Yellow
            } else if (status === 'NOK') {
              doc.setFillColor(239, 68, 68); // Red
            }
            if (status !== '-') {
              doc.rect(data.cell.x, data.cell.y, data.cell.width, data.cell.height, 'F');
              doc.setTextColor(255, 255, 255);
              doc.text(status, data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2, {
                align: 'center',
                baseline: 'middle'
              });
            }
          }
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
      const fileName = `historique-temperature-${new Date().toISOString().split('T')[0]}.pdf`;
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
    setZoneFilter("");
    setStatusFilter("");
  };

  // Chart data processing
  const prepareChartData = () => {
    if (filteredRecords.length === 0) return { temperatureData: null, humidityData: null };

    // Sort records by date and time
    const sortedRecords = [...filteredRecords].sort((a, b) => {
      const dateA = new Date(a.measurementDate + ' ' + a.hour);
      const dateB = new Date(b.measurementDate + ' ' + b.hour);
      return dateA.getTime() - dateB.getTime();
    });

    const labels = sortedRecords.map(record => 
      `${new Date(record.measurementDate).toLocaleDateString('fr-FR')} ${record.hour}`
    );

    // Temperature data for all zones
    const temperatureData = {
      labels,
      datasets: [
        {
          label: 'Zone 1 Temp',
          data: sortedRecords.map(record => record.zone1Temp || 0),
          borderColor: 'rgb(239, 68, 68)',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Zone 2 Temp',
          data: sortedRecords.map(record => record.zone2Temp || 0),
          borderColor: 'rgb(234, 179, 8)',
          backgroundColor: 'rgba(234, 179, 8, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Zone 3 Temp',
          data: sortedRecords.map(record => record.zone3Temp || 0),
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Zone 4 Temp',
          data: sortedRecords.map(record => record.zone4Temp || 0),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Zone 5 Temp',
          data: sortedRecords.map(record => record.zone5Temp || 0),
          borderColor: 'rgb(168, 85, 247)',
          backgroundColor: 'rgba(168, 85, 247, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Consigne Min (19°C)',
          data: Array(sortedRecords.length).fill(19),
          borderColor: 'rgb(156, 163, 175)',
          backgroundColor: 'rgba(156, 163, 175, 0.1)',
          borderDash: [5, 5],
          tension: 0,
          fill: false,
          pointRadius: 0
        },
        {
          label: 'Consigne Max (25°C)',
          data: Array(sortedRecords.length).fill(25),
          borderColor: 'rgb(156, 163, 175)',
          backgroundColor: 'rgba(156, 163, 175, 0.1)',
          borderDash: [5, 5],
          tension: 0,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Humidity data for all zones
    const humidityData = {
      labels,
      datasets: [
        {
          label: 'Zone 1 Humidité',
          data: sortedRecords.map(record => record.zone1Humidity || 0),
          borderColor: 'rgb(239, 68, 68)',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Zone 2 Humidité',
          data: sortedRecords.map(record => record.zone2Humidity || 0),
          borderColor: 'rgb(234, 179, 8)',
          backgroundColor: 'rgba(234, 179, 8, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Zone 3 Humidité',
          data: sortedRecords.map(record => record.zone3Humidity || 0),
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Zone 4 Humidité',
          data: sortedRecords.map(record => record.zone4Humidity || 0),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Zone 5 Humidité',
          data: sortedRecords.map(record => record.zone5Humidity || 0),
          borderColor: 'rgb(168, 85, 247)',
          backgroundColor: 'rgba(168, 85, 247, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Consigne Min (45%)',
          data: Array(sortedRecords.length).fill(45),
          borderColor: 'rgb(156, 163, 175)',
          backgroundColor: 'rgba(156, 163, 175, 0.1)',
          borderDash: [5, 5],
          tension: 0,
          fill: false,
          pointRadius: 0
        },
        {
          label: 'Consigne Max (65%)',
          data: Array(sortedRecords.length).fill(65),
          borderColor: 'rgb(156, 163, 175)',
          backgroundColor: 'rgba(156, 163, 175, 0.1)',
          borderDash: [5, 5],
          tension: 0,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    return { temperatureData, humidityData };
  };

  const { temperatureData, humidityData } = prepareChartData();

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          boxWidth: 12,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        callbacks: {
          label: function(context: any) {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            if (label.includes('Temp')) {
              return `${label}: ${value.toFixed(1)}°C`;
            } else if (label.includes('Humidité')) {
              return `${label}: ${value.toFixed(1)}%`;
            } else {
              return `${label}: ${value}`;
            }
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Date et Heure'
        },
        grid: {
          display: false
        }
      },
      y: {
        display: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false
    }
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
        title="Historique Contrôle Température | Dashboard Qualité"
        description="Consultez et filtrez l'historique des contrôles de température et humidité"
      />
      
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Thermometer className="w-8 h-8 text-orange-600 dark:text-orange-400" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
              Historique Contrôle de Températures
            </h1>
          </div>
          <Button
            onClick={() => navigate('/temperature')}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Nouveau Contrôle
          </Button>
        </div>
        <p className="text-gray-500 dark:text-gray-400">
          Consultez et filtrez l'historique des mesures de température et humidité du département SMD
        </p>
      </div>

      {/* Filters Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Filtres</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-4">
          {/* Search */}
          <div className="xl:col-span-2">
            <Label htmlFor="search">Recherche</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par contrôleur ou observations..."
                className="pl-10"
              />
            </div>
          </div>

          {/* Date From */}
          <div>
            <Label htmlFor="dateFrom">Date de début</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <Input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="pl-10"
                placeholder="Sélectionner une date de début"
              />
            </div>
          </div>

          {/* Date To */}
          <div>
            <Label htmlFor="dateTo">Date de fin</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <Input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="pl-10"
                placeholder="Sélectionner une date de fin"
              />
            </div>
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

          {/* Zone Filter */}
          <div>
            <Label htmlFor="zone">Zone</Label>
            <Select
              value={zoneFilter}
              onChange={(value) => setZoneFilter(value)}
              options={zoneOptions}
              placeholder="Toutes les zones"
            />
          </div>

          {/* Status Filter */}
          <div>
            <Label htmlFor="status">Statut</Label>
            <Select
              value={statusFilter}
              onChange={(value) => setStatusFilter(value)}
              options={statusOptions}
              placeholder="Tous les statuts"
            />
          </div>
        </div>

        {/* Filter Actions */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {filteredRecords.length} enregistrement(s) trouvé(s) sur {pagination.total} (Page {pagination.page} de {pagination.pages})
          </div>
          <div className="flex gap-2">
            <Button
              onClick={clearFilters}
              className="text-sm px-3 py-1.5 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              Effacer les filtres
            </Button>
            <Button
              onClick={() => setShowCharts(!showCharts)}
              disabled={filteredRecords.length === 0}
              className="text-sm px-3 py-1.5 flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white"
            >
              <Thermometer className="w-4 h-4" />
              {showCharts ? 'Masquer Graphiques' : 'Afficher Graphiques'}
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
      </div>

      {/* Charts Section */}
      {showCharts && filteredRecords.length > 0 && (
        <div className="space-y-6 mb-8">
          {/* Temperature Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-red-500" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Évolution des Températures par Zone
                </h3>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Consignes: 22°C ± 3°C (19°C - 25°C)
              </div>
            </div>
            <div className="h-96">
              {temperatureData ? (
                <Line data={temperatureData} options={{
                  ...chartOptions,
                  scales: {
                    ...chartOptions.scales,
                    y: {
                      ...chartOptions.scales?.y,
                      title: {
                        display: true,
                        text: 'Température (°C)'
                      },
                      min: 15,
                      max: 30
                    }
                  }
                }} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  Aucune donnée de température disponible
                </div>
              )}
            </div>
          </div>

          {/* Humidity Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Évolution de l'Humidité par Zone
                </h3>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Consignes: 55% ± 10% (45% - 65%)
              </div>
            </div>
            <div className="h-96">
              {humidityData ? (
                <Line data={humidityData} options={{
                  ...chartOptions,
                  scales: {
                    ...chartOptions.scales,
                    y: {
                      ...chartOptions.scales?.y,
                      title: {
                        display: true,
                        text: 'Humidité (%)'
                      },
                      min: 30,
                      max: 80
                    }
                  }
                }} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  Aucune donnée d'humidité disponible
                </div>
              )}
            </div>
          </div>

          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Thermometer className="w-4 h-4 text-red-500" />
                <h4 className="font-medium text-gray-900 dark:text-white">Température</h4>
              </div>
              <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <div>Min: {Math.min(...filteredRecords.flatMap(r => [r.zone1Temp, r.zone2Temp, r.zone3Temp, r.zone4Temp, r.zone5Temp].filter(v => v !== null && v !== undefined))).toFixed(1)}°C</div>
                <div>Max: {Math.max(...filteredRecords.flatMap(r => [r.zone1Temp, r.zone2Temp, r.zone3Temp, r.zone4Temp, r.zone5Temp].filter(v => v !== null && v !== undefined))).toFixed(1)}°C</div>
                <div>Moyenne: {(filteredRecords.flatMap(r => [r.zone1Temp, r.zone2Temp, r.zone3Temp, r.zone4Temp, r.zone5Temp].filter(v => v !== null && v !== undefined)).reduce((a, b) => a + b, 0) / filteredRecords.flatMap(r => [r.zone1Temp, r.zone2Temp, r.zone3Temp, r.zone4Temp, r.zone5Temp].filter(v => v !== null && v !== undefined)).length).toFixed(1)}°C</div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Droplets className="w-4 h-4 text-blue-500" />
                <h4 className="font-medium text-gray-900 dark:text-white">Humidité</h4>
              </div>
              <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <div>Min: {Math.min(...filteredRecords.flatMap(r => [r.zone1Humidity, r.zone2Humidity, r.zone3Humidity, r.zone4Humidity, r.zone5Humidity].filter(v => v !== null && v !== undefined))).toFixed(1)}%</div>
                <div>Max: {Math.max(...filteredRecords.flatMap(r => [r.zone1Humidity, r.zone2Humidity, r.zone3Humidity, r.zone4Humidity, r.zone5Humidity].filter(v => v !== null && v !== undefined))).toFixed(1)}%</div>
                <div>Moyenne: {(filteredRecords.flatMap(r => [r.zone1Humidity, r.zone2Humidity, r.zone3Humidity, r.zone4Humidity, r.zone5Humidity].filter(v => v !== null && v !== undefined)).reduce((a, b) => a + b, 0) / filteredRecords.flatMap(r => [r.zone1Humidity, r.zone2Humidity, r.zone3Humidity, r.zone4Humidity, r.zone5Humidity].filter(v => v !== null && v !== undefined)).length).toFixed(1)}%</div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-green-500" />
                <h4 className="font-medium text-gray-900 dark:text-white">Conformité</h4>
              </div>
              <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <div>Total: {filteredRecords.length} mesures</div>
                <div className="text-green-600">✓ OK: {filteredRecords.filter(r => r.overallStatus === 'OK').length}</div>
                <div className="text-yellow-600">⚠ Avertissement: {filteredRecords.filter(r => r.overallStatus === 'WARNING').length}</div>
                <div className="text-red-600">✗ Non Conforme: {filteredRecords.filter(r => r.overallStatus === 'NOK').length}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Date & Heure
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Contrôleur
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Zone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Températures (°C)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Humidité (%)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {new Date(record.measurementDate).toLocaleDateString('fr-FR')}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {record.hour}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {record.controller}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      record.zone === 'SMD' 
                        ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20'
                        : 'text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-900/20'
                    }`}>
                      {record.zone}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-xs">
                      <Thermometer className="w-3 h-3 text-orange-500" />
                      <span className="text-gray-600 dark:text-gray-400">
                        Z1: {record.zone1Temp?.toFixed(1) || '-'}° | 
                        Z2: {record.zone2Temp?.toFixed(1) || '-'}° | 
                        Z3: {record.zone3Temp?.toFixed(1) || '-'}° | 
                        Z4: {record.zone4Temp?.toFixed(1) || '-'}° | 
                        Z5: {record.zone5Temp?.toFixed(1) || '-'}°
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-xs">
                      <Droplets className="w-3 h-3 text-blue-500" />
                      <span className="text-gray-600 dark:text-gray-400">
                        Z1: {record.zone1Humidity?.toFixed(1) || '-'}% | 
                        Z2: {record.zone2Humidity?.toFixed(1) || '-'}% | 
                        Z3: {record.zone3Humidity?.toFixed(1) || '-'}% | 
                        Z4: {record.zone4Humidity?.toFixed(1) || '-'}% | 
                        Z5: {record.zone5Humidity?.toFixed(1) || '-'}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.overallStatus || 'OK')}`}>
                      {getStatusLabel(record.overallStatus || 'OK')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <button
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                        title="Voir les détails"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                        title="Générer rapport"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRecords.length === 0 && (
          <div className="text-center py-12">
            <Thermometer className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              Aucun enregistrement trouvé
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Essayez de modifier vos critères de recherche.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
