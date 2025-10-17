import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Filter, Search, Eye, Edit, Trash2, FileSpreadsheet, Download, Plus } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import Label from "../../components/form/Label";
import Select from "../../components/form/Select";
import { factoryAPI } from "../../services/api";

interface ExportRecord {
  id: string;
  date: string;
  exportDate: string;
  clientCode: string;
  clientName: string;
  productCode: string;
  lotNumber: string;
  lotQuantity: number;
  shippedQuantity: number;
  notes: string;
  createdAt: string;
}

interface FilterCriteria {
  dateFrom: string;
  dateTo: string;
  exportDateFrom: string;
  exportDateTo: string;
  clientName: string;
  clientCode: string;
  productCode: string;
  lotNumber: string;
}

export default function FilterExportPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<FilterCriteria>({
    dateFrom: "",
    dateTo: "",
    exportDateFrom: "",
    exportDateTo: "",
    clientName: "",
    clientCode: "",
    productCode: "",
    lotNumber: "",
  });

  const [exportRecords, setExportRecords] = useState<ExportRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<ExportRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Client options (same as in main export page)
  const clientOptions = [
    { value: "", label: "Tous les clients" },
    { value: "ariston", label: "Ariston" },
    { value: "bertelli", label: "Bertelli" },
    { value: "innotec", label: "Innotec" },
    { value: "avs", label: "AVS" },
    { value: "elmarc_phoenix", label: "Elmarc Phoenix" },
    { value: "ceza", label: "Ceza" },
    { value: "faber", label: "Faber" },
    { value: "elmarc_acus", label: "Elmarc Acus" },
  ];

  // Mock data - In real app, this would come from API
  const mockExportData: ExportRecord[] = [
    {
      id: "1",
      date: "2024-01-15",
      exportDate: "2024-01-20",
      clientCode: "ARS001",
      clientName: "ariston",
      productCode: "PRD001",
      lotNumber: "LOT001",
      lotQuantity: 1000,
      shippedQuantity: 950,
      notes: "Export standard",
      createdAt: "2024-01-15T10:30:00Z"
    },
    {
      id: "2",
      date: "2024-01-16",
      exportDate: "2024-01-22",
      clientCode: "BER001",
      clientName: "bertelli",
      productCode: "PRD002",
      lotNumber: "LOT002",
      lotQuantity: 500,
      shippedQuantity: 500,
      notes: "Export urgent",
      createdAt: "2024-01-16T14:15:00Z"
    },
    {
      id: "3",
      date: "2024-01-17",
      exportDate: "2024-01-25",
      clientCode: "INN001",
      clientName: "innotec",
      productCode: "PRD003",
      lotNumber: "LOT003",
      lotQuantity: 750,
      shippedQuantity: 720,
      notes: "Export partiel",
      createdAt: "2024-01-17T09:45:00Z"
    }
  ];

  useEffect(() => {
    loadExportData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, searchTerm, exportRecords]);

  const loadExportData = async () => {
    setLoading(true);
    try {
      const response = await factoryAPI.getExportPlans();
      if (response.success) {
        setExportRecords(response.data || []);
      } else {
        console.error("Failed to load export data:", response.error);
        // Fallback to mock data if API fails
        setExportRecords(mockExportData);
      }
    } catch (error) {
      console.error("Error loading export data:", error);
      // Fallback to mock data if API fails
      setExportRecords(mockExportData);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const applyFilters = () => {
    let filtered = [...exportRecords];

    // Apply search term filter
    if (searchTerm) {
      filtered = filtered.filter(record =>
        record.clientCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.lotNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getClientDisplayName(record.clientName).toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply date filters
    if (filters.dateFrom) {
      filtered = filtered.filter(record => record.date >= filters.dateFrom);
    }
    if (filters.dateTo) {
      filtered = filtered.filter(record => record.date <= filters.dateTo);
    }
    if (filters.exportDateFrom) {
      filtered = filtered.filter(record => record.exportDate >= filters.exportDateFrom);
    }
    if (filters.exportDateTo) {
      filtered = filtered.filter(record => record.exportDate <= filters.exportDateTo);
    }

    // Apply other filters
    if (filters.clientName) {
      filtered = filtered.filter(record => record.clientName === filters.clientName);
    }
    if (filters.clientCode) {
      filtered = filtered.filter(record => 
        record.clientCode.toLowerCase().includes(filters.clientCode.toLowerCase())
      );
    }
    if (filters.productCode) {
      filtered = filtered.filter(record => 
        record.productCode.toLowerCase().includes(filters.productCode.toLowerCase())
      );
    }
    if (filters.lotNumber) {
      filtered = filtered.filter(record => 
        record.lotNumber.toLowerCase().includes(filters.lotNumber.toLowerCase())
      );
    }

    setFilteredRecords(filtered);
  };

  const clearFilters = () => {
    setFilters({
      dateFrom: "",
      dateTo: "",
      exportDateFrom: "",
      exportDateTo: "",
      clientName: "",
      clientCode: "",
      productCode: "",
      lotNumber: "",
    });
    setSearchTerm("");
  };

  const getClientDisplayName = (clientValue: string) => {
    const client = clientOptions.find(opt => opt.value === clientValue);
    return client ? client.label : clientValue;
  };

  const handleView = (record: ExportRecord) => {
    // In real app, navigate to detailed view
    console.log("View record:", record);
    // navigate(`/export/view/${record.id}`);
  };

  const handleEdit = (record: ExportRecord) => {
    // In real app, navigate to edit form
    console.log("Edit record:", record);
    // navigate(`/export/edit/${record.id}`);
  };

  const handleDelete = async (record: ExportRecord) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce plan d\'export ?')) {
      try {
        const response = await factoryAPI.deleteExportPlan(record.id);
        if (response.success) {
          // Reload data after successful deletion
          loadExportData();
        } else {
          alert('Erreur lors de la suppression: ' + response.error);
        }
      } catch (error) {
        console.error("Error deleting export plan:", error);
        alert('Erreur lors de la suppression');
      }
    }
  };

  const exportToExcel = () => {
    // In real app, export filtered data to Excel
    console.log("Export to Excel:", filteredRecords);
  };

  return (
    <>
      <PageMeta
        title="Filtrer les Exports | Dashboard Qualité"
        description="Recherche et filtrage des plans d'export"
      />
      
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Filter className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
              Filtrer les Exports
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => navigate('/export')}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white hover:bg-green-700"
            >
              <Plus className="w-4 h-4" />
              Nouveau Plan
            </Button>
            <Button
              onClick={exportToExcel}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700"
            >
              <Download className="w-4 h-4" />
              Exporter Excel
            </Button>
          </div>
        </div>
        <p className="text-gray-500 dark:text-gray-400">
          Recherchez et filtrez les plans d'export existants
        </p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher par code client, code produit, N° lot ou nom client..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <Filter className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Filtres
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {/* Date Filters */}
          <div>
            <Label htmlFor="dateFrom">Date Début</Label>
            <Input
              id="dateFrom"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
            />
          </div>
          
          <div>
            <Label htmlFor="dateTo">Date Fin</Label>
            <Input
              id="dateTo"
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleFilterChange('dateTo', e.target.value)}
            />
          </div>
          
          <div>
            <Label htmlFor="exportDateFrom">Export Début</Label>
            <Input
              id="exportDateFrom"
              type="date"
              value={filters.exportDateFrom}
              onChange={(e) => handleFilterChange('exportDateFrom', e.target.value)}
            />
          </div>
          
          <div>
            <Label htmlFor="exportDateTo">Export Fin</Label>
            <Input
              id="exportDateTo"
              type="date"
              value={filters.exportDateTo}
              onChange={(e) => handleFilterChange('exportDateTo', e.target.value)}
            />
          </div>
          
          {/* Client Filters */}
          <div>
            <Label htmlFor="clientName">Nom Client</Label>
            <Select
              value={filters.clientName}
              onChange={(value) => handleFilterChange('clientName', value)}
              options={clientOptions}
              placeholder="Tous les clients"
            />
          </div>
          
          <div>
            <Label htmlFor="clientCode">Code Client</Label>
            <Input
              id="clientCode"
              value={filters.clientCode}
              onChange={(e) => handleFilterChange('clientCode', e.target.value)}
              placeholder="Code client"
            />
          </div>
          
          <div>
            <Label htmlFor="productCode">Code Produit</Label>
            <Input
              id="productCode"
              value={filters.productCode}
              onChange={(e) => handleFilterChange('productCode', e.target.value)}
              placeholder="Code produit"
            />
          </div>
          
          <div>
            <Label htmlFor="lotNumber">N° Lot</Label>
            <Input
              id="lotNumber"
              value={filters.lotNumber}
              onChange={(e) => handleFilterChange('lotNumber', e.target.value)}
              placeholder="Numéro de lot"
            />
          </div>
        </div>
        
        <div className="flex justify-end">
          <Button
            onClick={clearFilters}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          >
            Effacer les Filtres
          </Button>
        </div>
      </div>

      {/* Results */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-green-600 dark:text-green-400" />
              Résultats ({filteredRecords.length})
            </h2>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Date Export
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Produit
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  N° Lot
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Quantités
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      Chargement...
                    </div>
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                    Aucun résultat trouvé
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {new Date(record.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {new Date(record.exportDate).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {getClientDisplayName(record.clientName)}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {record.clientCode}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {record.productCode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {record.lotNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {record.shippedQuantity} / {record.lotQuantity}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {((record.shippedQuantity / record.lotQuantity) * 100).toFixed(1)}%
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={() => handleView(record)}
                          className="p-2 text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          variant="ghost"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleEdit(record)}
                          className="p-2 text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300"
                          variant="ghost"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleDelete(record)}
                          className="p-2 text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                          variant="ghost"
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
    </>
  );
}
