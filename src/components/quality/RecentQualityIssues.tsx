import Badge from "../ui/badge/Badge";
import { AlertTriangle, CheckCircle, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function RecentQualityIssues() {
  const navigate = useNavigate();
  
  // Mock data - replace with actual database data
  const recentIssues = [
    {
      id: 1,
      date: "2024-01-15",
      time: "14:30",
      department: "SMD",
      machine: "AOI",
      operator: "Soumaya",
      totalProduced: 1200,
      totalRejected: 15,
      rejectRate: 1.25,
      status: "ok",
      defectType: "Soudure manquante",
      remarks: "Problème détecté et corrigé",
    },
    {
      id: 2,
      date: "2024-01-15",
      time: "13:45",
      department: "PTH",
      machine: "Radial2",
      operator: "Takwa",
      totalProduced: 800,
      totalRejected: 12,
      rejectRate: 1.5,
      status: "nok",
      defectType: "Composant mal orienté",
      remarks: "Nécessite intervention maintenance",
    },
    {
      id: 3,
      date: "2024-01-15",
      time: "12:20",
      department: "SMD",
      machine: "FOUR",
      operator: "Ahmed",
      totalProduced: 1500,
      totalRejected: 8,
      rejectRate: 0.53,
      status: "ok",
      defectType: "Température instable",
      remarks: "Température stabilisée",
    },
    {
      id: 4,
      date: "2024-01-15",
      time: "11:15",
      department: "PTH",
      machine: "Axial1",
      operator: "Fatima",
      totalProduced: 950,
      totalRejected: 22,
      rejectRate: 2.32,
      status: "nok",
      defectType: "Alimentation défaillante",
      remarks: "Machine arrêtée pour maintenance",
    },
    {
      id: 5,
      date: "2024-01-15",
      time: "10:30",
      department: "SMD",
      machine: "MPM",
      operator: "Karim",
      totalProduced: 1100,
      totalRejected: 6,
      rejectRate: 0.55,
      status: "ok",
      defectType: "Aucun défaut",
      remarks: "Production normale",
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ok":
        return <CheckCircle className="text-green-600 w-5 h-5" />;
      case "nok":
        return <AlertTriangle className="text-red-600 w-5 h-5" />;
      default:
        return <Info className="text-blue-600 w-5 h-5" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ok":
        return <Badge color="success">OK</Badge>;
      case "nok":
        return <Badge color="error">NOK</Badge>;
      default:
        return <Badge color="info">NA</Badge>;
    }
  };

  const getRejectRateColor = (rate: number) => {
    if (rate <= 1) return "text-green-600";
    if (rate <= 2) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
          Problèmes de Qualité Récents
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Derniers enregistrements de contrôle qualité
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Date/Heure
              </th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Dépt.
              </th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Machine
              </th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Opérateur
              </th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Produit/Rejeté
              </th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Taux Rejet
              </th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Statut
              </th>
              <th className="text-left py-3 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Type Défaut
              </th>
            </tr>
          </thead>
          <tbody>
            {recentIssues.map((issue) => (
              <tr
                key={issue.id}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
              >
                <td className="py-3 px-2">
                  <div className="text-sm text-gray-800 dark:text-white/90">
                    {issue.date}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {issue.time}
                  </div>
                </td>
                <td className="py-3 px-2">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                    {issue.department}
                  </span>
                </td>
                <td className="py-3 px-2">
                  <span className="text-sm text-gray-800 dark:text-white/90">
                    {issue.machine}
                  </span>
                </td>
                <td className="py-3 px-2">
                  <span className="text-sm text-gray-800 dark:text-white/90">
                    {issue.operator}
                  </span>
                </td>
                <td className="py-3 px-2">
                  <div className="text-sm text-gray-800 dark:text-white/90">
                    {issue.totalProduced.toLocaleString()}
                  </div>
                  <div className="text-xs text-red-600 dark:text-red-400">
                    {issue.totalRejected} rejetés
                  </div>
                </td>
                <td className="py-3 px-2">
                  <span className={`text-sm font-medium ${getRejectRateColor(issue.rejectRate)}`}>
                    {issue.rejectRate}%
                  </span>
                </td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(issue.status)}
                    {getStatusBadge(issue.status)}
                  </div>
                </td>
                <td className="py-3 px-2">
                  <div className="text-sm text-gray-800 dark:text-white/90 max-w-xs truncate">
                    {issue.defectType}
                  </div>
                  {issue.remarks && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 max-w-xs truncate">
                      {issue.remarks}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-center">
        <button 
          onClick={() => navigate("/quality-records")}
          className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
        >
          Voir tous les enregistrements →
        </button>
      </div>
    </div>
  );
}
