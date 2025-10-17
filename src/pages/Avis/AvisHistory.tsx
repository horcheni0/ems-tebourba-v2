import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  MessageSquare, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  Calendar,
  User,
  FileText,
  Image,
  Plus,
  RefreshCw,
  X,
  ExternalLink
} from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import Label from "../../components/form/Label";
import Select from "../../components/form/Select";
import { factoryAPI } from "../../services/api";

interface AvisRecord {
  id: string;
  controller: string;
  userId?: string;
  userName: string;
  fileName?: string;
  fileUrl?: string;
  fileType?: string;
  fileSize?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    nom: string;
    prenom: string;
    role: string;
  };
}

interface Filters {
  startDate: string;
  endDate: string;
  controller: string;
  userName: string;
}

export default function AvisHistoryPage() {
  const navigate = useNavigate();
  const [avisRecords, setAvisRecords] = useState<AvisRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<AvisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AvisRecord | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  
  const [filters, setFilters] = useState<Filters>({
    startDate: "",
    endDate: "",
    controller: "",
    userName: "",
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);

  useEffect(() => {
    loadAvisRecords();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, searchTerm, avisRecords]);

  const loadAvisRecords = async () => {
    setLoading(true);
    try {
      const response = await factoryAPI.getAvisRecords();
      if (response.success) {
        setAvisRecords(response.data || []);
      } else {
        setError("Erreur lors du chargement des enregistrements d'avis");
      }
    } catch (error) {
      console.error("Error loading avis records:", error);
      setError("Erreur de connexion lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...avisRecords];

    // Apply date filters
    if (filters.startDate) {
      filtered = filtered.filter(record => 
        new Date(record.createdAt) >= new Date(filters.startDate)
      );
    }
    if (filters.endDate) {
      filtered = filtered.filter(record => 
        new Date(record.createdAt) <= new Date(filters.endDate)
      );
    }

    // Apply text filters
    if (filters.controller) {
      filtered = filtered.filter(record =>
        record.controller.toLowerCase().includes(filters.controller.toLowerCase())
      );
    }
    if (filters.userName) {
      filtered = filtered.filter(record =>
        record.userName.toLowerCase().includes(filters.userName.toLowerCase())
      );
    }

    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(record =>
        record.controller.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (record.notes && record.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (record.fileName && record.fileName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredRecords(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      startDate: "",
      endDate: "",
      controller: "",
      userName: "",
    });
    setSearchTerm("");
  };

  const handleDownloadFile = async (record: AvisRecord) => {
    if (!record.fileUrl) return;
    
    try {
      const response = await factoryAPI.downloadAvisFile(record.id);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = record.fileName || 'download';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading file:", error);
      setError("Erreur lors du téléchargement du fichier");
    }
  };

  const handleViewRecord = (record: AvisRecord) => {
    setSelectedRecord(record);
    setShowViewModal(true);
  };

  const handleCloseViewModal = () => {
    setSelectedRecord(null);
    setShowViewModal(false);
  };

  const handleDeleteRecord = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet enregistrement d'avis ?")) {
      return;
    }

    try {
      const response = await factoryAPI.deleteAvis(id);
      if (response.success) {
        setAvisRecords(prev => prev.filter(record => record.id !== id));
      } else {
        setError("Erreur lors de la suppression");
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      setError("Erreur lors de la suppression");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <FileText className="w-4 h-4" />;
    if (fileType.startsWith('image/')) return <Image className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  // Pagination logic
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredRecords.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);

  return (
    <>
      <PageMeta
        title="Historique Avis | Dashboard Qualité"
        description="Historique et filtrage des enregistrements d'avis"
      />
      
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
                Historique des Avis
              </h1>
              <p className="text-gray-500 dark:text-gray-400">
                Consulter et filtrer les enregistrements d'avis
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
              variant="outline"
            >
              <Filter className="w-4 h-4" />
              Filtres
            </Button>
            
            <Button
              onClick={loadAvisRecords}
              className="flex items-center gap-2"
              variant="outline"
            >
              <RefreshCw className="w-4 h-4" />
              Actualiser
            </Button>
            
            <Button
              onClick={() => navigate('/avis')}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Nouvel Avis
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par contrôleur, utilisateur, notes ou nom de fichier..."
              className="pl-10"
            />
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="startDate">Date de début</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="endDate">Date de fin</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="controller">Contrôleur</Label>
                <Input
                  id="controller"
                  value={filters.controller}
                  onChange={(e) => handleFilterChange('controller', e.target.value)}
                  placeholder="Nom du contrôleur"
                />
              </div>
              
              <div>
                <Label htmlFor="userName">Utilisateur</Label>
                <Input
                  id="userName"
                  value={filters.userName}
                  onChange={(e) => handleFilterChange('userName', e.target.value)}
                  placeholder="Nom de l'utilisateur"
                />
              </div>
            </div>
            
            <div className="flex justify-end mt-4">
              <Button
                onClick={clearFilters}
                variant="outline"
                className="flex items-center gap-2"
              >
                Effacer les filtres
              </Button>
            </div>
          </div>
        )}

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {filteredRecords.length} enregistrement(s) trouvé(s)
            {avisRecords.length !== filteredRecords.length && ` sur ${avisRecords.length} total`}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600 dark:text-gray-400">Chargement...</span>
        </div>
      ) : (
        <>
          {/* Records Table */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Contrôleur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Utilisateur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Fichier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Notes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {currentRecords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        Aucun enregistrement trouvé
                      </td>
                    </tr>
                  ) : (
                    currentRecords.map((record) => (
                      <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                          {formatDate(record.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <User className="w-4 h-4 text-gray-400 mr-2" />
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {record.controller}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {record.userName}
                          </div>
                          {record.user && (
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {record.user.role}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {record.fileName ? (
                            <div className="flex items-center">
                              {getFileIcon(record.fileType)}
                              <div className="ml-2">
                                <div className="text-sm text-gray-900 dark:text-white truncate max-w-32">
                                  {record.fileName}
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                  {formatFileSize(record.fileSize)}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">Aucun fichier</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 dark:text-white truncate max-w-48">
                            {record.notes || "Aucune note"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <Button
                              onClick={() => handleViewRecord(record)}
                              className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                              variant="ghost"
                              size="sm"
                              title="Voir les détails"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            
                            {record.fileUrl && (
                              <Button
                                onClick={() => handleDownloadFile(record)}
                                className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                                variant="ghost"
                                size="sm"
                                title="Télécharger le fichier"
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                            )}
                            
                            <Button
                              onClick={() => handleDeleteRecord(record.id)}
                              className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                              variant="ghost"
                              size="sm"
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
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Affichage de {indexOfFirstRecord + 1} à {Math.min(indexOfLastRecord, filteredRecords.length)} sur {filteredRecords.length} résultats
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  variant="outline"
                  size="sm"
                >
                  Précédent
                </Button>
                
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Page {currentPage} sur {totalPages}
                </span>
                
                <Button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  variant="outline"
                  size="sm"
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* View Modal */}
      {showViewModal && selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <Eye className="w-6 h-6 text-green-600 dark:text-green-400" />
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                  Détails de l'Avis
                </h2>
              </div>
              <Button
                onClick={handleCloseViewModal}
                variant="ghost"
                size="sm"
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Contrôleur
                    </label>
                    <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-900 dark:text-white font-medium">
                        {selectedRecord.controller}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Utilisateur
                    </label>
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="text-gray-900 dark:text-white font-medium">
                        {selectedRecord.userName}
                      </div>
                      {selectedRecord.user && (
                        <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Rôle: {selectedRecord.user.role}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Date de création
                    </label>
                    <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-900 dark:text-white">
                        {formatDate(selectedRecord.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Dernière modification
                    </label>
                    <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-900 dark:text-white">
                        {formatDate(selectedRecord.updatedAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* File Information */}
              {selectedRecord.fileName && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Fichier attaché
                  </label>
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0">
                          {selectedRecord.fileType?.startsWith('image/') ? (
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                              <Image className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                          ) : (
                            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                              <FileText className="w-6 h-6 text-red-600 dark:text-red-400" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {selectedRecord.fileName}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {selectedRecord.fileType} • {formatFileSize(selectedRecord.fileSize)}
                          </div>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleDownloadFile(selectedRecord)}
                        className="flex items-center gap-2"
                        size="sm"
                      >
                        <Download className="w-4 h-4" />
                        Télécharger
                      </Button>
                    </div>
                    
                    {/* Image Preview */}
                    {selectedRecord.fileType?.startsWith('image/') && selectedRecord.fileUrl && (
                      <div className="mt-4">
                        <img
                          src={`http://localhost:5000/${selectedRecord.fileUrl}`}
                          alt={selectedRecord.fileName}
                          className="max-w-full h-auto rounded-lg border border-gray-200 dark:border-gray-700"
                          style={{ maxHeight: '300px' }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Notes et observations
                </label>
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg min-h-[100px]">
                  {selectedRecord.notes ? (
                    <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                      {selectedRecord.notes}
                    </p>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 italic">
                      Aucune note disponible
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                onClick={handleCloseViewModal}
                variant="outline"
              >
                Fermer
              </Button>
              {selectedRecord.fileUrl && (
                <Button
                  onClick={() => handleDownloadFile(selectedRecord)}
                  className="flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Télécharger le fichier
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
