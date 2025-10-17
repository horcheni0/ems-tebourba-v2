import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircleIcon,
  AlertIcon,
  BoxIcon,
  UserIcon,
} from "../../icons";
import Badge from "../ui/badge/Badge";

export default function QualityMetrics() {
  // Mock data - replace with actual database data
  const metrics = {
    smd: {
      rejectRate: 2.3,
      defectRate: 1.8,
      complianceRate: 94.5,
      totalProduced: 12500,
      totalRejected: 287,
    },
    pth: {
      rejectRate: 1.9,
      defectRate: 1.2,
      complianceRate: 96.2,
      totalProduced: 8900,
      totalRejected: 169,
    },
    overall: {
      rejectRate: 2.1,
      defectRate: 1.5,
      complianceRate: 95.3,
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
      {/* Overall Reject Rate */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-xl dark:bg-red-900/20">
          <AlertIcon className="text-red-600 size-6 dark:text-red-400" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Taux de Rejet Global
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {metrics.overall.rejectRate}%
            </h4>
          </div>
          <Badge color={metrics.overall.rejectRate > 3 ? "error" : "success"}>
            {metrics.overall.rejectRate > 3 ? <ArrowUpIcon /> : <ArrowDownIcon />}
            {metrics.overall.rejectRate > 3 ? "Élevé" : "Normal"}
          </Badge>
        </div>
      </div>

      {/* Overall Defect Rate */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-xl dark:bg-orange-900/20">
          <BoxIcon className="text-orange-600 size-6 dark:text-orange-400" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Taux de Défaut Global
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {metrics.overall.defectRate}%
            </h4>
          </div>
          <Badge color={metrics.overall.defectRate > 2 ? "error" : "success"}>
            {metrics.overall.defectRate > 2 ? <ArrowUpIcon /> : <ArrowDownIcon />}
            {metrics.overall.defectRate > 2 ? "Élevé" : "Normal"}
          </Badge>
        </div>
      </div>

      {/* Compliance Rate */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-xl dark:bg-green-900/20">
          <CheckCircleIcon className="text-green-600 size-6 dark:text-green-400" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Taux de Conformité
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {metrics.overall.complianceRate}%
            </h4>
          </div>
          <Badge color={metrics.overall.complianceRate < 90 ? "error" : "success"}>
            {metrics.overall.complianceRate < 90 ? <ArrowDownIcon /> : <ArrowUpIcon />}
            {metrics.overall.complianceRate < 90 ? "Faible" : "Bon"}
          </Badge>
        </div>
      </div>

      {/* Total Production */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl dark:bg-blue-900/20">
          <UserIcon className="text-blue-600 size-6 dark:text-blue-400" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Production Totale
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {(metrics.smd.totalProduced + metrics.pth.totalProduced).toLocaleString()}
            </h4>
          </div>
          <Badge color="success">
            <ArrowUpIcon />
            +12.5%
          </Badge>
        </div>
      </div>
    </div>
  );
}
