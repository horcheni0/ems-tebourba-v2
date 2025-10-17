import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, AlertTriangle, Search, RefreshCw, Eye, Edit } from "lucide-react";
import { factoryAPI } from "../../services/api";
import DocumentExport from "../../components/quality/DocumentExport";
import DocumentDetailModal from "../../components/quality/DocumentDetailModal";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import InputField from "../../components/form/input/InputField";
import Select from "../../components/form/Select";

export interface DocumentRecord {
  id: string;
  date: string;
  controller: string;
  line: string;
  cardCode?: string;
  lot?: string;
  shift?: string;
  approligne?: string;
  approligneStatus?: string;
  for30r?: boolean;
  for094?: boolean;
  conducteur?: string;
  conducteurStatus?: string;
  fourName?: string;
  fourStatus?: string;
  thermalProfile?: boolean;
  aoiName?: string;
  aoiStatus?: string;
  for252?: boolean;
  chariotNumber?: boolean;
  chariotPartsIdentified?: boolean;
  trier?: boolean;
  nettoyer?: boolean;
  standardiser?: boolean;
  ranger?: boolean;
  suivre?: boolean;
  hasProblems: boolean;
  lineProblems?: string;
  problemMachines?: Record<string, boolean>;
  notes?: string;
  [key: string]: any; // To allow machine fields like machineXXX
}

interface FilterValues {
  startDate: string;
  endDate: string;
  controller: string;
  line: string;
  cardCode: string;
  lot: string;
  conducteur: string;
  fourName: string;
  aoiName: string;
  hasProblems: boolean | "";
}

export default function DocumentHistory() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<FilterValues>({
    startDate: "",
    endDate: "",
    controller: "",
    line: "",
    cardCode: "",
    lot: "",
    conducteur: "",
    fourName: "",
    aoiName: "",
    hasProblems: "",
  });
  // const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<DocumentRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async (filterValues = filters) => {
    setLoading(true);
    setError("");

    try {
      // Prepare query parameters for API call
      const queryParams: Record<string, string> = {};
      
      if (filterValues.startDate) queryParams.startDate = filterValues.startDate;
      if (filterValues.endDate) queryParams.endDate = filterValues.endDate;
      if (filterValues.controller) queryParams.controller = filterValues.controller;
      if (filterValues.line) queryParams.line = filterValues.line;
      if (filterValues.cardCode) queryParams.cardCode = filterValues.cardCode;
      if (filterValues.lot) queryParams.lot = filterValues.lot;
      if (filterValues.conducteur) queryParams.conducteur = filterValues.conducteur;
      if (filterValues.fourName) queryParams.fourName = filterValues.fourName;
      if (filterValues.aoiName) queryParams.aoiName = filterValues.aoiName;
      if (filterValues.hasProblems !== "") queryParams.hasProblems = String(filterValues.hasProblems);
      
      // Call API
      const response = await factoryAPI.getQualityDocuments(queryParams);
      
      if (response.success) {
        setRecords(response.data);
      } else {
        throw new Error(response.error || "Failed to fetch records");
      }
    } catch (error) {
      console.error("Error fetching records:", error);
      setError("Une erreur est survenue lors du chargement des enregistrements.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    fetchRecords(filters);
  };

  const handleReset = () => {
    const resetFilters: FilterValues = {
      startDate: "",
      endDate: "",
      controller: "",
      line: "",
      cardCode: "",
      lot: "",
      conducteur: "",
      fourName: "",
      aoiName: "",
      hasProblems: "",
    };
    setFilters(resetFilters);
    fetchRecords(resetFilters);
  };

  const handleInputChange = (field: keyof FilterValues, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleViewRecord = (record: DocumentRecord) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
  };
  
  const handleEditRecord = (id: string) => {
    // Navigate to document edit page
    navigate(`/quality-document?id=${id}`);
  };
  
  const handleDeleteRecord = async (id: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce document ?")) {
      return;
    }
    
    setLoading(true);
    try {
      const response = await factoryAPI.deleteQualityDocument(id);
      if (response.success) {
        // Remove from local state
        setRecords(prev => prev.filter(record => record.id !== id));
      } else {
        throw new Error(response.error || "Failed to delete record");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      setError("Une erreur est survenue lors de la suppression du document.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    navigate("/quality-document");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  return (
    <>
      <PageMeta
        title="Historique Document Contrôle | Factory Quality Control"
        description="Historique des documents de contrôle avec filtres"
      />
      
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 mb-2">
              📋 Historique des Documents de Contrôle
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              Consultez et filtrez l'historique des documents de contrôle
            </p>
          </div>
          <div className="flex space-x-3">
            <Button onClick={handleCreateNew}>
              <PlusCircle className="w-5 h-5 mr-2" />
              Nouveau Document
            </Button>
          </div>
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

      {/* Filter Section */}
      <div className="bg-white dark:bg-white/[0.03] rounded-xl border border-gray-200 dark:border-gray-800 p-5 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
          Filtres
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date début
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <InputField
                type="date"
                value={filters.startDate}
                onChange={(e) => handleInputChange("startDate", e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date fin
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <InputField
                type="date"
                value={filters.endDate}
                onChange={(e) => handleInputChange("endDate", e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Controller Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contrôleur
            </label>
            <InputField
              type="text"
              value={filters.controller}
              onChange={(e) => handleInputChange("controller", e.target.value)}
              placeholder="Nom du contrôleur"
            />
          </div>

          {/* Line Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ligne
            </label>
            <Select
              defaultValue={filters.line}
              onChange={(value) => handleInputChange("line", value)}
              options={[
                { value: "", label: "Toutes les lignes" },
                { value: "1", label: "Ligne 1" },
                { value: "2", label: "Ligne 2" },
                { value: "3", label: "Ligne 3" },
                { value: "4", label: "Ligne 4" },
                { value: "5", label: "Ligne 5" },
                { value: "6", label: "Ligne 6" },
              ]}
              placeholder="Sélectionner une ligne"
            />
          </div>

          {/* Card Code Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Code Carte
            </label>
            <InputField
              type="text"
              value={filters.cardCode}
              onChange={(e) => handleInputChange("cardCode", e.target.value)}
              placeholder="Ex: 48340-01"
            />
          </div>

          {/* Lot Reference Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Référence Lot
            </label>
            <InputField
              type="text"
              value={filters.lot}
              onChange={(e) => handleInputChange("lot", e.target.value)}
              placeholder="Ex: LOT-2023-001"
            />
          </div>

          {/* Conducteur Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Conducteur
            </label>
            <InputField
              type="text"
              value={filters.conducteur}
              onChange={(e) => handleInputChange("conducteur", e.target.value)}
              placeholder="Nom du conducteur"
            />
          </div>

          {/* Four Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Four
            </label>
            <InputField
              type="text"
              value={filters.fourName}
              onChange={(e) => handleInputChange("fourName", e.target.value)}
              placeholder="Nom du four"
            />
          </div>

          {/* AOI Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              AOI
            </label>
            <InputField
              type="text"
              value={filters.aoiName}
              onChange={(e) => handleInputChange("aoiName", e.target.value)}
              placeholder="Nom de l'AOI"
            />
          </div>

          {/* Problems Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Problèmes
            </label>
            <Select
              defaultValue={filters.hasProblems === "" ? "" : String(filters.hasProblems)}
              onChange={(value) => {
                if (value === "") {
                  handleInputChange("hasProblems", "");
                } else {
                  handleInputChange("hasProblems", value === "true");
                }
              }}
              options={[
                { value: "", label: "Tous" },
                { value: "true", label: "Avec problèmes" },
                { value: "false", label: "Sans problèmes" },
              ]}
              placeholder="Filtrer par problèmes"
            />
          </div>
        </div>

        {/* Filter Actions */}
        <div className="flex justify-end space-x-3">
          <Button
            variant="outline"
            onClick={handleReset}
            type="button"
            disabled={loading}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Réinitialiser
          </Button>
          <Button
            onClick={handleFilter}
            disabled={loading}
          >
            <Search className="w-4 h-4 mr-2" />
            {loading ? "Chargement..." : "Filtrer"}
          </Button>
        </div>
      </div>

      {/* Export Component */}
      <div className="mb-6 bg-white dark:bg-white/[0.03] rounded-xl border border-gray-200 dark:border-gray-800 p-5">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Exporter les données
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {records.length} enregistrement{records.length !== 1 ? 's' : ''} trouvé{records.length !== 1 ? 's' : ''}
            </p>
          </div>
          <DocumentExport records={records} filters={filters} />
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white dark:bg-white/[0.03] rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : records.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-800 dark:text-white/90 mb-1">
              Aucun enregistrement trouvé
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Essayez de modifier vos filtres ou créez un nouveau document
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Contrôleur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Ligne
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Carte / Lot
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Problèmes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider" title="1: Tous les éléments 5S sont cochés (Trier, Nettoyer, Standardiser, Ranger, Suivre) | 0: Au moins un élément 5S n'est pas coché">
                    ETAT 5S
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-transparent divide-y divide-gray-200 dark:divide-gray-700">
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                      {formatDate(record.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                      {record.controller || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                        Ligne {record.line}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                      <div className="flex flex-col">
                        {record.cardCode && (
                          <span className="font-medium">{record.cardCode}</span>
                        )}
                        {record.lot && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Lot: {record.lot}
                          </span>
                        )}
                        {!record.cardCode && !record.lot && "-"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                      {record.hasProblems ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                          Oui
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                          Non
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                      {record.trier && record.nettoyer && record.standardiser && record.ranger && record.suivre ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                          1
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                          0
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewRecord(record)}
                          title="Voir les détails"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Voir
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditRecord(record.id)}
                          title="Modifier le document"
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Modifier
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteRecord(record.id)}
                          title="Supprimer"
                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                        >
                          Supprimer
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Detail Modal */}
      {isModalOpen && (
        <DocumentDetailModal
          record={selectedRecord}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
