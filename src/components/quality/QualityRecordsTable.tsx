import { CheckCircle, XCircle, AlertTriangle, Eye, Edit, Trash2 } from "lucide-react";
import Button from "../ui/button/Button";

export interface QualityRecord {
  id: string;
  date: string;
  department: string;
  controller: string;
  line: number;
  machine?: string;
  cardCode?: string;
  lot?: string;
  operator?: string;
  mpmStatus?: "OK" | "NA" | "NOK" | null;
  msrStatus?: "OK" | "NA" | "NOK" | null;
  panaStatus?: "OK" | "NA" | "NOK" | null;
  phyStatus?: "OK" | "NA" | "NOK" | null;
  gsmStatus?: "OK" | "NA" | "NOK" | null;
  samsungStatus?: "OK" | "NA" | "NOK" | null;
  fourStatus?: "OK" | "NA" | "NOK" | null;
  aoiStatus?: "OK" | "NA" | "NOK" | null;
  qualityApproval: boolean;
  notes?: string;
}

interface TableProps {
  records: QualityRecord[];
  loading: boolean;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function QualityRecordsTable({
  records,
  loading,
  onView,
  onEdit,
  onDelete,
}: TableProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  const getStatusIcon = (record: QualityRecord) => {
    if (record.qualityApproval) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }

    // Check if any control point is NOK
    const hasNOK = [
      record.mpmStatus,
      record.msrStatus,
      record.panaStatus,
      record.phyStatus,
      record.gsmStatus,
      record.samsungStatus,
      record.fourStatus,
      record.aoiStatus,
    ].some((status) => status === "NOK");

    if (hasNOK) {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }

    return <AlertTriangle className="w-5 h-5 text-amber-500" />;
  };

  const getStatusText = (record: QualityRecord) => {
    if (record.qualityApproval) {
      return "Approuvé";
    }

    const hasNOK = [
      record.mpmStatus,
      record.msrStatus,
      record.panaStatus,
      record.phyStatus,
      record.gsmStatus,
      record.samsungStatus,
      record.fourStatus,
      record.aoiStatus,
    ].some((status) => status === "NOK");

    if (hasNOK) {
      return "Problèmes détectés";
    }

    return "En attente";
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-white/[0.03] rounded-xl border border-gray-200 dark:border-gray-800 p-5">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="bg-white dark:bg-white/[0.03] rounded-xl border border-gray-200 dark:border-gray-800 p-5">
        <div className="flex flex-col items-center justify-center h-64">
          <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-800 dark:text-white/90 mb-1">
            Aucun enregistrement trouvé
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Essayez de modifier vos filtres ou créez un nouveau contrôle
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-white/[0.03] rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Dép./Ligne
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Contrôleur
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Carte / Lot
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Opérateur
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Statut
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
                  <div className="flex flex-col">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                      Ligne {record.line}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {record.department === "smd" ? "SMD" : "PTH"}
                    </span>
                    {record.machine && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Machine: {record.machine}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                  {record.controller || "-"}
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
                  {record.operator || "-"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {getStatusIcon(record)}
                    <span className="ml-2 text-sm text-gray-800 dark:text-gray-200">
                      {getStatusText(record)}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onView(record.id)}
                      title="Voir les détails"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(record.id)}
                      title="Modifier"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(record.id)}
                      title="Supprimer"
                      className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
