import { useState, useEffect } from "react";
import Button from "../ui/button/Button";
import InputField from "../form/input/InputField";
import Select from "../form/Select";
import { Filter, RefreshCw, AlertTriangle, FileText } from "lucide-react";
import { factoryAPI } from "../../services/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useRefresh } from "../../context/RefreshContext";

// Extend jsPDF with autoTable
declare module "jspdf" {
  interface jsPDF {
    lastAutoTable: {
      finalY: number;
    };
  }
}

interface ProductionEntry {
  id: string;
  userId: string;
  user: {
    nom: string;
    prenom: string;
    role: string;
  };
  line: number;
  cardCode: string;
  lot?: string;
  quantity: number;
  timeSpent: number;
  failedCards: number;
  problemDetails?: string;
  productionDate?: string; // Date when production was actually done
  createdAt: string; // Date when record was created in system
}

interface User {
  id: string;
  nom: string;
  prenom: string;
  role: string;
}

const lineOptions = [
  { value: "1", label: "Ligne 1" },
  { value: "2", label: "Ligne 2" },
  { value: "3", label: "Ligne 3" },
  { value: "4", label: "Ligne 4" },
  { value: "5", label: "Ligne 5" },
  { value: "6", label: "Ligne 6" }
];

const roleOptions = [
  { value: "CONDUCTEUR_MACHINE", label: "Conducteur Machine" },
  { value: "AVANT_FOUR", label: "Avant Four" },
  { value: "AOI", label: "AOI" }
];

export default function ReportsAndFilters() {
  const [productionEntries, setProductionEntries] = useState<ProductionEntry[]>([]);
  const [allProductionEntries, setAllProductionEntries] = useState<ProductionEntry[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { refreshTrigger } = useRefresh();

  const [filters, setFilters] = useState({
    userId: "" as string,
    line: "" as string,
    cardCode: "",
    lot: "",
    role: "" as string,
    endDate: ""
  });

  // Fetch data on component mount and when refresh is triggered
  useEffect(() => {
    fetchUsers();
    fetchAllProductionEntries();
  }, [refreshTrigger]); // Re-fetch when refreshTrigger changes

  // Apply filters automatically when filters change
  useEffect(() => {
    applyFilters();
  }, [filters, allProductionEntries]);

  const fetchUsers = async () => {
    try {
      const response = await factoryAPI.getUsers();
      if (response.success) {
        setUsers(response.data);
      } else {
        setErrorMessage("Erreur lors du chargement des utilisateurs");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setErrorMessage("Erreur de connexion au serveur");
    }
  };

  const fetchAllProductionEntries = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      const response = await factoryAPI.getProductionEntries();
      if (response.success) {
        setAllProductionEntries(response.data);
      } else {
        setErrorMessage("Erreur lors du chargement des données");
      }
    } catch (error) {
      console.error("Error fetching production entries:", error);
      setErrorMessage("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    if (allProductionEntries.length === 0) return;

    let filtered = [...allProductionEntries];

    // Filter by user
    if (filters.userId) {
      filtered = filtered.filter(entry => entry.userId === filters.userId);
    }

    // Filter by line
    if (filters.line) {
      filtered = filtered.filter(entry => entry.line.toString() === filters.line);
    }

    // Filter by card code (case-insensitive partial match)
    if (filters.cardCode.trim()) {
      filtered = filtered.filter(entry => 
        entry.cardCode.toLowerCase().includes(filters.cardCode.toLowerCase())
      );
    }

    // Filter by lot (case-insensitive partial match)
    if (filters.lot.trim()) {
      filtered = filtered.filter(entry => 
        entry.lot?.toLowerCase().includes(filters.lot.toLowerCase())
      );
    }

    // Filter by role
    if (filters.role) {
      filtered = filtered.filter(entry => entry.user?.role === filters.role);
    }

    // Filter by date - prioritize productionDate, fallback to createdAt
    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59, 999); // End of day
      filtered = filtered.filter(entry => {
        // Use productionDate if available, otherwise createdAt
        const entryDate = entry.productionDate 
          ? new Date(entry.productionDate)
          : new Date(entry.createdAt);
        entryDate.setHours(23, 59, 59, 999); // End of day for comparison
        return entryDate <= endDate;
      });
    }

    setProductionEntries(filtered);
  };

  const handleFilterChange = (field: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      userId: "",
      line: "",
      cardCode: "",
      lot: "",
      role: "",
      endDate: ""
    });
  };

  const handleExportData = () => {
    generatePDFReport();
  };

  const generatePDFReport = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;
    let yPosition = margin;

    // Set font styles
    doc.setFont("helvetica");
    
    // Header
    doc.setFontSize(24);
    doc.setTextColor(44, 62, 80);
    doc.text("Rapport de Production", pageWidth / 2, yPosition, { align: "center" });
    yPosition += 15;

    doc.setFontSize(12);
    doc.setTextColor(127, 140, 141);
    doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, pageWidth / 2, yPosition, { align: "center" });
    yPosition += 20;

         // Summary Statistics
     doc.setFontSize(16);
     doc.setTextColor(44, 62, 80);
     doc.text("Résumé des Statistiques", margin, yPosition);
     yPosition += 10;

         // Calculate totals - only count AOI (final stage) for total production
     const aoiEntries = productionEntries.filter(entry => entry.user.role === 'AOI');
     const totalQuantity = aoiEntries.reduce((sum, entry) => sum + entry.quantity, 0);
     const totalFailed = aoiEntries.reduce((sum, entry) => sum + entry.failedCards, 0);
     
     // For time, don't sum all hours since workers might work simultaneously
     // Instead, take the maximum time spent per day per line
     const timeByLineAndDate = productionEntries.reduce((acc, entry) => {
       const date = new Date(entry.createdAt).toDateString();
       const key = `${entry.line}-${date}`;
       if (!acc[key]) acc[key] = 0;
       acc[key] = Math.max(acc[key], entry.timeSpent);
       return acc;
     }, {} as Record<string, number>);
     const totalTime = Object.values(timeByLineAndDate).reduce((sum, time) => sum + time, 0);
     
     const avgFailureRate = totalQuantity > 0 ? ((totalFailed / totalQuantity) * 100).toFixed(2) : "0.00";

    const statsData = [
      ["Métrique", "Valeur"],
      ["Total des Entrées", productionEntries.length.toString()],
      ["Production Totale", totalQuantity.toLocaleString()],
      ["Défauts Totaux", totalFailed.toString()],
      ["Temps Total (h)", totalTime.toString()],
      ["Taux de Défaut Moyen", `${avgFailureRate}%`]
    ];

    autoTable(doc, {
      startY: yPosition,
      head: [statsData[0]],
      body: statsData.slice(1),
      theme: 'grid',
      headStyles: {
        fillColor: [52, 152, 219],
        textColor: 255,
        fontStyle: 'bold'
      },
      bodyStyles: {
        textColor: 44,
        fontSize: 10
      },
      margin: { left: margin, right: margin }
    });

    yPosition = (doc as any).lastAutoTable.finalY + 15;

         // Filter Summary
     if (Object.values(filters).some(f => f !== "")) {
       doc.setFontSize(14);
       doc.setTextColor(44, 62, 80);
       doc.text("Filtres Appliqués", margin, yPosition);
       yPosition += 10;

      const activeFilters = [];
      if (filters.userId) {
        const user = users.find(u => u.id === filters.userId);
        if (user) activeFilters.push(["Utilisateur", `${user.prenom} ${user.nom}`]);
      }
      if (filters.line) activeFilters.push(["Ligne", `Ligne ${filters.line}`]);
      if (filters.cardCode) activeFilters.push(["Code Carte", filters.cardCode]);
      if (filters.lot) activeFilters.push(["Référence du Lot", filters.lot]);
      if (filters.role) {
        const roleLabel = getRoleLabel(filters.role);
        activeFilters.push(["Rôle", roleLabel]);
      }
      if (filters.startDate) activeFilters.push(["Date Début", filters.startDate]);
      if (filters.endDate) activeFilters.push(["Date Fin", filters.endDate]);

      if (activeFilters.length > 0) {
        autoTable(doc, {
          startY: yPosition,
          head: [["Filtre", "Valeur"]],
          body: activeFilters,
          theme: 'striped',
          headStyles: {
            fillColor: [155, 89, 182],
            textColor: 255,
            fontStyle: 'bold'
          },
          bodyStyles: {
            textColor: 44,
            fontSize: 9
          },
          margin: { left: margin, right: margin }
        });
        yPosition = (doc as any).lastAutoTable.finalY + 15;
      }
    }

         // Performance by Role
     const roleStats = calculateRoleStats();
     if (roleStats.length > 0) {
       doc.setFontSize(14);
       doc.setTextColor(44, 62, 80);
       doc.text("Performance par Rôle", margin, yPosition);
       yPosition += 10;

      autoTable(doc, {
        startY: yPosition,
        head: [["Rôle", "Production", "Défauts", "Taux (%)", "Temps (h)"]],
        body: roleStats.map(stat => [
          getRoleLabel(stat.role),
          stat.quantity.toLocaleString(),
          stat.failed.toString(),
          stat.failureRate.toFixed(2),
          stat.timeSpent.toString()
        ]),
        theme: 'grid',
        headStyles: {
          fillColor: [46, 204, 113],
          textColor: 255,
          fontStyle: 'bold'
        },
        bodyStyles: {
          textColor: 44,
          fontSize: 9
        },
        margin: { left: margin, right: margin }
      });
      yPosition = (doc as any).lastAutoTable.finalY + 15;
    }

         // Performance by Line
     const lineStats = calculateLineStats();
     if (lineStats.length > 0) {
       doc.setFontSize(14);
       doc.setTextColor(44, 62, 80);
       doc.text("Performance par Ligne", margin, yPosition);
       yPosition += 10;

      autoTable(doc, {
        startY: yPosition,
        head: [["Ligne", "Production", "Défauts", "Taux (%)", "Temps (h)"]],
        body: lineStats.map(stat => [
          `Ligne ${stat.line}`,
          stat.quantity.toLocaleString(),
          stat.failed.toString(),
          stat.failureRate.toFixed(2),
          stat.timeSpent.toString()
        ]),
        theme: 'grid',
        headStyles: {
          fillColor: [230, 126, 34],
          textColor: 255,
          fontStyle: 'bold'
        },
        bodyStyles: {
          textColor: 44,
          fontSize: 9
        },
        margin: { left: margin, right: margin }
      });
      yPosition = (doc as any).lastAutoTable.finalY + 15;
    }

    // Check if we need a new page for the detailed data
    if (yPosition > pageHeight - 100) {
      doc.addPage();
      yPosition = margin;
    }

         // Detailed Production Data
     doc.setFontSize(14);
     doc.setTextColor(44, 62, 80);
     doc.text("Données Détaillées", margin, yPosition);
     yPosition += 10;

    const tableData = productionEntries.map(entry => [
      `${entry.user.prenom} ${entry.user.nom}`,
      getRoleLabel(entry.user.role),
      `Ligne ${entry.line}`,
      entry.cardCode,
      entry.lot || '-',
      entry.quantity.toString(),
      entry.timeSpent.toString(),
      entry.failedCards.toString(),
      `${calculateFailureRate(entry.quantity, entry.failedCards)}%`,
      entry.productionDate 
        ? new Date(entry.productionDate).toLocaleDateString('fr-FR')
        : 'Non spécifiée'
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [["Utilisateur", "Rôle", "Ligne", "Code Carte", "Référence Lot", "Quantité", "Temps (h)", "Défauts", "Taux (%)", "Date Production"]],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [231, 76, 60],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 8
      },
      bodyStyles: {
        textColor: 44,
        fontSize: 7
      },
      margin: { left: margin, right: margin },
      styles: {
        overflow: 'linebreak',
        cellWidth: 'auto'
      },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 20 },
        2: { cellWidth: 15 },
        3: { cellWidth: 20 },
        4: { cellWidth: 20 },
        5: { cellWidth: 15 },
        6: { cellWidth: 15 },
        7: { cellWidth: 15 },
        8: { cellWidth: 15 },
        9: { cellWidth: 20 }
      }
    });

    // Footer
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    if (finalY < pageHeight - 30) {
      doc.setFontSize(10);
      doc.setTextColor(127, 140, 141);
      doc.text("Rapport généré automatiquement par le système de contrôle qualité", pageWidth / 2, finalY, { align: "center" });
    }

    // Save the PDF
    const fileName = `rapport_production_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  const calculateRoleStats = () => {
    const roleMap = new Map();
    
    productionEntries.forEach(entry => {
      const role = entry.user.role;
      if (!roleMap.has(role)) {
        roleMap.set(role, { quantity: 0, failed: 0, timeSpent: 0 });
      }
      const stats = roleMap.get(role);
      stats.quantity += entry.quantity;
      stats.failed += entry.failedCards;
      stats.timeSpent += entry.timeSpent;
    });

    return Array.from(roleMap.entries()).map(([role, stats]: [string, any]) => ({
      role,
      quantity: stats.quantity,
      failed: stats.failed,
      failureRate: stats.quantity > 0 ? (stats.failed / stats.quantity) * 100 : 0,
      timeSpent: stats.timeSpent
    }));
  };

     const calculateLineStats = () => {
     const lineMap = new Map();
     
     // Only count AOI entries for line totals (final production)
     const aoiEntries = productionEntries.filter(entry => entry.user.role === 'AOI');
     
     aoiEntries.forEach(entry => {
       const line = entry.line;
       if (!lineMap.has(line)) {
         lineMap.set(line, { quantity: 0, failed: 0, timeSpent: 0 });
       }
       const stats = lineMap.get(line);
       stats.quantity += entry.quantity;
       stats.failed += entry.failedCards;
       stats.timeSpent += entry.timeSpent;
     });

     return Array.from(lineMap.entries()).map(([line, stats]: [number, any]) => ({
       line,
       quantity: stats.quantity,
       failed: stats.failed,
       failureRate: stats.quantity > 0 ? (stats.failed / stats.quantity) * 100 : 0,
       timeSpent: stats.timeSpent
     })).sort((a, b) => a.line - b.line);
   };

  const userOptions = users.map(user => ({
    value: user.id,
    label: `${user.prenom} ${user.nom} (${user.role})`
  }));

  const getRoleLabel = (role: string) => {
    const option = roleOptions.find(opt => opt.value === role);
    return option ? option.label : role;
  };

  const calculateFailureRate = (quantity: number, failed: number): string => {
    if (quantity === 0) return "0.00";
    return ((failed / quantity) * 100).toFixed(2);
  };

  return (
    <div className="space-y-6">
      {/* Error Message */}
      {errorMessage && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 dark:bg-red-900/20 dark:border-red-800">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-red-800 dark:text-red-200">{errorMessage}</span>
          </div>
        </div>
      )}

      {/* Filters Section */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtres et Recherche
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Les filtres s'appliquent automatiquement pendant la saisie
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Utilisateur
            </label>
            <Select
              value={filters.userId}
              onChange={(value) => handleFilterChange("userId", value)}
              options={userOptions}
              placeholder="Tous les utilisateurs"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ligne de Production
            </label>
            <Select
              value={filters.line}
              onChange={(value) => handleFilterChange("line", value)}
              options={lineOptions}
              placeholder="Toutes les lignes"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Code de Carte
            </label>
            <InputField
              type="text"
              value={filters.cardCode}
              onChange={(e) => handleFilterChange("cardCode", e.target.value)}
              placeholder="Rechercher par code"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Référence du Lot
            </label>
            <InputField
              type="text"
              value={filters.lot}
              onChange={(e) => handleFilterChange("lot", e.target.value)}
              placeholder="Rechercher par référence"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Rôle
            </label>
            <Select
              value={filters.role}
              onChange={(value) => handleFilterChange("role", value)}
              options={roleOptions}
              placeholder="Tous les rôles"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date de Fin
            </label>
            <InputField
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange("endDate", e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleResetFilters}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Réinitialiser les Filtres
          </Button>
          
          <Button
            onClick={fetchAllProductionEntries}
            variant="primary"
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Actualiser les Données
          </Button>

          <Button
            onClick={handleExportData}
            variant="outline"
            className="flex items-center gap-2"
            disabled={productionEntries.length === 0}
          >
            <FileText className="w-4 h-4" />
            Exporter PDF
          </Button>
        </div>
      </div>

      {/* Results Section */}
      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Résultats ({productionEntries.length} entrées)
          </h3>
          {allProductionEntries.length > 0 && (
            <div className="mt-2 space-y-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Affichage de {productionEntries.length} sur {allProductionEntries.length} entrées totales
              </p>
              {productionEntries.length > 0 && (
                <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400">
                  <span>
                    📅 Entrées avec date de production: {productionEntries.filter(e => e.productionDate).length}
                  </span>
                  <span>
                    📝 Entrées sans date de production: {productionEntries.filter(e => !e.productionDate).length}
                  </span>
                </div>
              )}
              {filters.endDate && (
                <div className="text-xs text-blue-600 dark:text-blue-400">
                  🔍 Filtrage par date de production jusqu'au: {new Date(filters.endDate).toLocaleDateString()}
                </div>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : productionEntries.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">
              {allProductionEntries.length === 0 
                ? "Aucune donnée disponible" 
                : "Aucune donnée trouvée avec les filtres actuels"
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Rôle
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Ligne
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Code Carte
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Référence Lot
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Quantité
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Temps (h)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Défauts
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Taux (%)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Date de Production
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {productionEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {entry.user?.prenom || "Unknown"} {entry.user?.nom || "User"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                        {entry.user?.role ? getRoleLabel(entry.user.role) : "Unknown"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      Ligne {entry.line}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {entry.cardCode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {entry.lot || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {entry.quantity.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {entry.timeSpent}h
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                      {entry.failedCards}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${
                        parseFloat(calculateFailureRate(entry.quantity, entry.failedCards)) > 2 
                          ? 'text-red-600 dark:text-red-400' 
                          : 'text-green-600 dark:text-green-400'
                      }`}>
                        {calculateFailureRate(entry.quantity, entry.failedCards)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {entry.productionDate 
                        ? new Date(entry.productionDate).toLocaleDateString()
                        : <span className="text-gray-400 italic">Non spécifiée</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
