import { useState } from "react";
import InputField from "../form/input/InputField";
import Select from "../form/Select";
import Button from "../ui/button/Button";
import { Search, RefreshCw } from "lucide-react";

interface FilterProps {
  onFilter: (filters: FilterValues) => void;
  onReset: () => void;
  loading: boolean;
}

export interface FilterValues {
  startDate: string;
  endDate: string;
  department: string;
  controller: string;
  line: string;
  machine: string;
  cardCode: string;
  lot: string;
  status: string;
}

export default function QualityRecordsFilter({ onFilter, onReset, loading }: FilterProps) {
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

  // Define machine configurations for each line
  const lineMachines = {
    "1": ["MPM", "MSR", "PANA", "PHY", "FOUR", "AOI"],
    "2": ["MPM", "MSR", "PANA", "GSM", "FOUR", "AOI"],
    "3": ["MPM", "PANA", "PHY1", "PHY2", "FOUR", "AOI"],
    "4": ["GKG", "SUMSUNG", "PHY1", "PHY2", "FOUR", "AOI"],
    "5": ["MPM", "MSR", "PHY1", "PHY2", "FOUR", "AOI"],
    "6": ["MPM", "MSR", "PHY1", "PHY2", "FOUR", "AOI"],
  };

  // Get available machines for the selected line
  const getMachinesForLine = (lineNumber: string) => {
    if (!lineNumber) return [];
    return lineMachines[lineNumber as keyof typeof lineMachines] || [];
  };

  const handleChange = (field: keyof FilterValues, value: string) => {
    setFilters((prev) => {
      const newFilters = {
        ...prev,
        [field]: value,
      };
      
      // Reset machine when line changes
      if (field === 'line') {
        newFilters.machine = '';
      }
      
      return newFilters;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilter(filters);
  };

  const handleReset = () => {
      setFilters({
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
    onReset();
  };

  return (
    <div className="bg-white dark:bg-white/[0.03] rounded-xl border border-gray-200 dark:border-gray-800 p-5 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
        Filtres
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date début
            </label>
            <InputField
              type="date"
              value={filters.startDate}
              onChange={(e) => handleChange("startDate", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date fin
            </label>
            <InputField
              type="date"
              value={filters.endDate}
              onChange={(e) => handleChange("endDate", e.target.value)}
            />
          </div>

          {/* Controller Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contrôleur
            </label>
            <InputField
              type="text"
              value={filters.controller}
              onChange={(e) => handleChange("controller", e.target.value)}
              placeholder="Nom du contrôleur"
            />
          </div>

          {/* Department Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Département
            </label>
            <Select
              defaultValue={filters.department}
              onChange={(value) => handleChange("department", value)}
              options={[
                { value: "", label: "Tous les départements" },
                { value: "smd", label: "SMD (Surface-Mount Device)" },
                { value: "pth", label: "PTH (Plated Through Hole)" },
              ]}
              placeholder="Sélectionner un département"
            />
          </div>

          {/* Line Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ligne
            </label>
            <Select
              defaultValue={filters.line}
              onChange={(value) => handleChange("line", value)}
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

          {/* Machine Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Machine/Processus
            </label>
            <Select
              defaultValue={filters.machine}
              onChange={(value) => handleChange("machine", value)}
              options={[
                { value: "", label: "Toutes les machines" },
                ...getMachinesForLine(filters.line).map(machine => ({
                  value: machine,
                  label: machine
                }))
              ]}
              placeholder="Sélectionner une machine"
              disabled={!filters.line}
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
              onChange={(e) => handleChange("cardCode", e.target.value)}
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
              onChange={(e) => handleChange("lot", e.target.value)}
              placeholder="Ex: LOT-2023-001"
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Statut
            </label>
            <Select
              defaultValue={filters.status}
              onChange={(value) => handleChange("status", value)}
              options={[
                { value: "", label: "Tous les statuts" },
                { value: "approved", label: "Approuvé" },
                { value: "pending", label: "En attente" },
              ]}
              placeholder="Sélectionner un statut"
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
            onClick={() => handleSubmit(new Event('click') as unknown as React.FormEvent)}
            disabled={loading}
          >
            <Search className="w-4 h-4 mr-2" />
            {loading ? "Chargement..." : "Filtrer"}
          </Button>
        </div>
      </form>
    </div>
  );
}
