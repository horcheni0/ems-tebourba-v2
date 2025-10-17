import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, AlertTriangle } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import QualityRecordsFilter, { FilterValues } from "../../components/quality/QualityRecordsFilter";
import QualityRecordsTable, { QualityRecord } from "../../components/quality/QualityRecordsTable";
import QualityRecordsExport from "../../components/quality/QualityRecordsExport";
import QualityRecordDetail from "../../components/quality/QualityRecordDetail";

export default function QualityRecords() {
  const navigate = useNavigate();
  const [records, setRecords] = useState<QualityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<FilterValues>({
    startDate: "",
    endDate: "",
    department: "",
    controller: "",
    line: "",
    machine: "",
    cardCode: "",
    lot: "",
    status: "",
  });
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async (filterValues = filters) => {
    setLoading(true);
    setError("");

    try {
      // TODO: Replace with actual API call
      // const queryParams = new URLSearchParams();
      // if (filterValues.startDate) queryParams.append('startDate', filterValues.startDate);
      // if (filterValues.endDate) queryParams.append('endDate', filterValues.endDate);
      // if (filterValues.line) queryParams.append('line', filterValues.line);
      // if (filterValues.status) queryParams.append('status', filterValues.status);
      
      // const response = await fetch(`/api/quality/smd?${queryParams.toString()}`);
      // const data = await response.json();
      
      // For now, simulate API call with mock data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Define machine configurations for each line
      const lineMachines = {
        "1": ["MPM", "MSR", "PANA", "PHY", "FOUR", "AOI"],
        "2": ["MPM", "MSR", "PANA", "GSM", "FOUR", "AOI"],
        "3": ["MPM", "PANA", "PHY1", "PHY2", "FOUR", "AOI"],
        "4": ["GKG", "SUMSUNG", "PHY1", "PHY2", "FOUR", "AOI"],
        "5": ["MPM", "MSR", "PHY1", "PHY2", "FOUR", "AOI"],
        "6": ["MPM", "MSR", "PHY1", "PHY2", "FOUR", "AOI"],
      };

      // Generate mock records
      const mockRecords: QualityRecord[] = Array.from({ length: 10 }, (_, i) => {
        const line = (i % 6) + 1;
        const department = i % 4 === 0 ? "pth" : "smd";
        const lineStr = String(line);
        
        // Get the machines for this line
        const machines = lineMachines[lineStr as keyof typeof lineMachines] || [];
        
        // Create status objects for each machine
        const machineStatuses: Record<string, "OK" | "NA" | "NOK" | null> = {};
        machines.forEach(machine => {
          machineStatuses[`${machine.toLowerCase()}Status`] = i % 3 === 0 ? "OK" : i % 3 === 1 ? "NOK" : "NA";
        });
        
        return {
          id: `record-${i + 1}`,
          date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
          department,
          controller: `Controller ${i + 1}`,
          line,
          cardCode: `48340-0${i + 1}`,
          lot: `LOT-2023-00${i + 1}`,
          operator: `Operator ${i + 1}`,
          ...machineStatuses,
          qualityApproval: i % 3 === 0,
          notes: i % 2 === 0 ? "Four n'est pas nettoyé et par suite toute une ligne qui n'obéit pas aux normes de la qualité." : undefined,
        };
      });
      
      // Apply filters
      let filteredRecords = [...mockRecords];
      
      if (filterValues.startDate) {
        const startDate = new Date(filterValues.startDate);
        filteredRecords = filteredRecords.filter(record => 
          new Date(record.date) >= startDate
        );
      }
      
      if (filterValues.endDate) {
        const endDate = new Date(filterValues.endDate);
        endDate.setHours(23, 59, 59, 999);
        filteredRecords = filteredRecords.filter(record => 
          new Date(record.date) <= endDate
        );
      }
      
      if (filterValues.department) {
        filteredRecords = filteredRecords.filter(record => 
          record.department === filterValues.department
        );
      }

      if (filterValues.controller) {
        const controllerLower = filterValues.controller.toLowerCase();
        filteredRecords = filteredRecords.filter(record => 
          record.controller && record.controller.toLowerCase().includes(controllerLower)
        );
      }
      
      if (filterValues.line) {
        filteredRecords = filteredRecords.filter(record => 
          record.line === parseInt(filterValues.line)
        );
      }
      
      if (filterValues.machine) {
        const machineLower = filterValues.machine.toLowerCase();
        const statusField = `${machineLower}Status`;
        filteredRecords = filteredRecords.filter(record => 
          record[statusField as keyof typeof record] !== undefined
        );
      }
      
      if (filterValues.cardCode) {
        const cardCodeLower = filterValues.cardCode.toLowerCase();
        filteredRecords = filteredRecords.filter(record => 
          record.cardCode && record.cardCode.toLowerCase().includes(cardCodeLower)
        );
      }
      
      if (filterValues.lot) {
        const lotLower = filterValues.lot.toLowerCase();
        filteredRecords = filteredRecords.filter(record => 
          record.lot && record.lot.toLowerCase().includes(lotLower)
        );
      }
      
      if (filterValues.status === "approved") {
        filteredRecords = filteredRecords.filter(record => 
          record.qualityApproval === true
        );
      } else if (filterValues.status === "pending") {
        filteredRecords = filteredRecords.filter(record => 
          record.qualityApproval === false
        );
      }
      
      setRecords(filteredRecords);
    } catch (error) {
      console.error("Error fetching records:", error);
      setError("Une erreur est survenue lors du chargement des enregistrements.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (filterValues: FilterValues) => {
    setFilters(filterValues);
    fetchRecords(filterValues);
  };

  const handleReset = () => {
    const resetFilters: FilterValues = {
      startDate: "",
      endDate: "",
      department: "",
      controller: "",
      line: "",
      machine: "",
      cardCode: "",
      lot: "",
      status: "",
    };
    setFilters(resetFilters);
    fetchRecords(resetFilters);
  };

  const handleViewRecord = (id: string) => {
    setSelectedRecordId(id);
  };

  const handleEditRecord = (id: string) => {
    // Navigate to edit page or show edit modal
    navigate(`/quality-control?edit=${id}`);
  };

  const handleDeleteRecord = async (id: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet enregistrement ?")) {
      return;
    }
    
    try {
      setLoading(true);
      
      // TODO: Replace with actual API call
      // await fetch(`/api/quality/smd/${id}`, {
      //   method: 'DELETE'
      // });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Remove from local state
      setRecords(prev => prev.filter(record => record.id !== id));
      
    } catch (error) {
      console.error("Error deleting record:", error);
      alert("Une erreur est survenue lors de la suppression de l'enregistrement.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    navigate("/quality-control");
  };

  return (
    <>
      <PageMeta
        title="Historique Contrôles Qualité | Factory Quality Control"
        description="Historique des contrôles qualité SMD avec filtres et export"
      />
      
      <div className="mb-8">
        <div className="flex justify-between items-start">
        <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 mb-2">
              📋 Historique des Contrôles Qualité
          </h1>
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              Consultez, filtrez et exportez l'historique des contrôles qualité SMD
          </p>
        </div>
          <Button onClick={handleCreateNew}>
            <PlusCircle className="w-5 h-5 mr-2" />
            Nouveau Contrôle
          </Button>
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

      {/* Filter Component */}
      <QualityRecordsFilter
        onFilter={handleFilter}
        onReset={handleReset}
        loading={loading}
      />

      {/* Export Component */}
      <QualityRecordsExport records={records} filters={filters} />

      {/* Records Table */}
      <QualityRecordsTable
        records={records}
        loading={loading}
        onView={handleViewRecord}
        onEdit={handleEditRecord}
        onDelete={handleDeleteRecord}
      />

      {/* Detail Modal */}
      {selectedRecordId && (
        <QualityRecordDetail
          recordId={selectedRecordId}
          onClose={() => setSelectedRecordId(null)}
          onEdit={handleEditRecord}
        />
      )}
    </>
  );
}