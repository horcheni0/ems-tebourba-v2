import { useState, useEffect } from "react";
import { X, CheckCircle, XCircle, AlertCircle, Edit, Printer } from "lucide-react";
import Button from "../ui/button/Button";
import { QualityRecord } from "./QualityRecordsTable";

interface DetailProps {
  recordId: string | null;
  onClose: () => void;
  onEdit: (id: string) => void;
}

export default function QualityRecordDetail({ recordId, onClose, onEdit }: DetailProps) {
  const [record, setRecord] = useState<QualityRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (recordId) {
      fetchRecord(recordId);
    }
  }, [recordId]);

  const fetchRecord = async (id: string) => {
    setLoading(true);
    setError("");

    try {
      // TODO: Replace with actual API call
      // const response = await fetch(`/api/quality/smd/${id}`);
      // const data = await response.json();
      
      // For now, simulate API call with mock data
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock data
      const mockRecord: QualityRecord = {
        id,
        date: new Date().toISOString(),
        department: "smd",
        controller: "Ahmed Ben Ali",
        line: 1,
        machine: "MPM",
        cardCode: "48340-01",
        lot: "LOT-2023-001",
        operator: "John Doe",
        mpmStatus: "OK",
        msrStatus: "OK",
        panaStatus: "NOK",
        phyStatus: "OK",
        gsmStatus: "NA",
        samsungStatus: "OK",
        fourStatus: "OK",
        aoiStatus: "OK",
        qualityApproval: false,
        notes: "Four n'est pas nettoyé et par suite toute une ligne qui n'obéit pas aux normes de la qualité."
      };
      
      setRecord(mockRecord);
    } catch (error) {
      console.error("Error fetching record:", error);
      setError("Une erreur est survenue lors du chargement des détails.");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusIcon = (status: "OK" | "NA" | "NOK" | null | undefined) => {
    if (status === "OK") {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    } else if (status === "NOK") {
      return <XCircle className="w-5 h-5 text-red-500" />;
    } else if (status === "NA") {
      return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
    return null;
  };

  const getStatusText = (status: "OK" | "NA" | "NOK" | null | undefined) => {
    if (status === "OK") {
      return "OK";
    } else if (status === "NOK") {
      return "NOK";
    } else if (status === "NA") {
      return "N/A";
    }
    return "-";
  };

  const printRecord = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!record) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
            Détails du Contrôle SMD
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center">
              <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
              <span className="text-red-800 dark:text-red-200">{error}</span>
            </div>
          </div>
        )}

        {/* Main Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Date
            </h4>
            <p className="text-gray-800 dark:text-white/90">
              {formatDate(record.date)}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Contrôleur
            </h4>
            <p className="text-gray-800 dark:text-white/90">
              {record.controller || "-"}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Département
            </h4>
            <p className="text-gray-800 dark:text-white/90">
              {record.department === "smd" ? "SMD (Surface-Mount Device)" : "PTH (Plated Through Hole)"}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Ligne
            </h4>
            <p className="text-gray-800 dark:text-white/90">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                Ligne {record.line}
              </span>
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Machine/Processus
            </h4>
            <p className="text-gray-800 dark:text-white/90">
              {record.machine || "-"}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Code Carte
            </h4>
            <p className="text-gray-800 dark:text-white/90">
              {record.cardCode || "-"}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Référence Lot
            </h4>
            <p className="text-gray-800 dark:text-white/90">
              {record.lot || "-"}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Opérateur
            </h4>
            <p className="text-gray-800 dark:text-white/90">
              {record.operator || "-"}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
              Statut
            </h4>
            <p className="text-gray-800 dark:text-white/90">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                record.qualityApproval
                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
              }`}>
                {record.qualityApproval ? "Approuvé" : "En attente"}
              </span>
            </p>
          </div>
        </div>

        {/* Control Points */}
        <div className="mb-8">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
            Points de contrôle
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  MPM
                </span>
                {getStatusIcon(record.mpmStatus)}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getStatusText(record.mpmStatus)}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  MSR
                </span>
                {getStatusIcon(record.msrStatus)}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getStatusText(record.msrStatus)}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  PANA
                </span>
                {getStatusIcon(record.panaStatus)}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getStatusText(record.panaStatus)}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  PHY
                </span>
                {getStatusIcon(record.phyStatus)}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getStatusText(record.phyStatus)}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  GSM
                </span>
                {getStatusIcon(record.gsmStatus)}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getStatusText(record.gsmStatus)}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  SAMSUNG
                </span>
                {getStatusIcon(record.samsungStatus)}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getStatusText(record.samsungStatus)}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  FOUR
                </span>
                {getStatusIcon(record.fourStatus)}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getStatusText(record.fourStatus)}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  AOI
                </span>
                {getStatusIcon(record.aoiStatus)}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getStatusText(record.aoiStatus)}
              </p>
            </div>
          </div>
        </div>

        {/* Notes */}
        {record.notes && (
          <div className="mb-8">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-2">
              Notes
            </h4>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {record.notes}
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-3">
          <Button
            variant="outline"
            onClick={printRecord}
          >
            <Printer className="w-4 h-4 mr-2" />
            Imprimer
          </Button>
          <Button
            onClick={() => onEdit(record.id)}
          >
            <Edit className="w-4 h-4 mr-2" />
            Modifier
          </Button>
        </div>
      </div>
    </div>
  );
}
