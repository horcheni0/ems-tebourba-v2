import { useState } from "react";
import { FileText, FileSpreadsheet } from "lucide-react";
import Button from "../ui/button/Button";
import { QualityRecord } from "./QualityRecordsTable";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

interface ExportProps {
  records: QualityRecord[];
  filters: {
    startDate: string;
    endDate: string;
    line: string;
    status: string;
  };
}

export default function QualityRecordsExport({ records, filters }: ExportProps) {
  const [exporting, setExporting] = useState(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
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

  const exportToPDF = async () => {
    try {
      setExporting(true);
      
      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("Registre des Contrôles Qualité SMD", 105, 20, { align: "center" });
      
      // Subtitle with date range
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      let dateRangeText = "Tous les enregistrements";
      if (filters.startDate && filters.endDate) {
        dateRangeText = `Période: ${formatDate(filters.startDate)} - ${formatDate(filters.endDate)}`;
      } else if (filters.startDate) {
        dateRangeText = `À partir du ${formatDate(filters.startDate)}`;
      } else if (filters.endDate) {
        dateRangeText = `Jusqu'au ${formatDate(filters.endDate)}`;
      }
      doc.text(dateRangeText, 105, 30, { align: "center" });
      
      // Line filter if applied
      if (filters.line) {
        doc.text(`Ligne: ${filters.line}`, 105, 38, { align: "center" });
      }
      
      // Prepare table data
      const tableData = records.map((record) => [
        formatDate(record.date),
        `Ligne ${record.line}`,
        record.cardCode || "-",
        record.lot || "-",
        record.operator || "-",
        getStatusText(record),
      ]);
      
      // Create table
      autoTable(doc, {
        head: [["Date", "Ligne", "Code Carte", "Lot", "Opérateur", "Statut"]],
        body: tableData,
        startY: 45,
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [59, 130, 246], // Blue color
          textColor: 255,
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252], // Light gray
        },
      });
      
      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text(
          `Rapport généré le ${new Date().toLocaleDateString("fr-FR")} - Page ${i} de ${pageCount}`,
          105,
          doc.internal.pageSize.height - 10,
          { align: "center" }
        );
      }
      
      // Save the PDF
      doc.save(`controles-qualite-smd-${new Date().toISOString().split("T")[0]}.pdf`);
      
    } catch (error) {
      console.error("Error exporting to PDF:", error);
      alert("Une erreur est survenue lors de l'export PDF.");
    } finally {
      setExporting(false);
    }
  };

  const exportToExcel = async () => {
    try {
      setExporting(true);
      
      // Prepare data for Excel
      const excelData = records.map((record) => ({
        Date: formatDate(record.date),
        Ligne: record.line,
        "Code Carte": record.cardCode || "-",
        Lot: record.lot || "-",
        Opérateur: record.operator || "-",
        "MPM": record.mpmStatus || "-",
        "MSR": record.msrStatus || "-",
        "PANA": record.panaStatus || "-",
        "PHY": record.phyStatus || "-",
        "GSM": record.gsmStatus || "-",
        "SAMSUNG": record.samsungStatus || "-",
        "FOUR": record.fourStatus || "-",
        "AOI": record.aoiStatus || "-",
        "Statut": getStatusText(record),
        "Notes": record.notes || "-",
      }));
      
      // Create workbook
      const ws = XLSX.utils.json_to_sheet(excelData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Contrôles Qualité");
      
      // Save file
      XLSX.writeFile(wb, `controles-qualite-smd-${new Date().toISOString().split("T")[0]}.xlsx`);
      
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      alert("Une erreur est survenue lors de l'export Excel.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex items-center justify-end space-x-3 mb-6">
      <Button
        variant="outline"
        onClick={exportToPDF}
        disabled={exporting || records.length === 0}
        className="border-blue-500 text-blue-600 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-900/20"
      >
        <FileText className="w-4 h-4 mr-2" />
        Exporter PDF
      </Button>
      <Button
        variant="outline"
        onClick={exportToExcel}
        disabled={exporting || records.length === 0}
        className="border-green-500 text-green-600 hover:bg-green-50 dark:border-green-400 dark:text-green-400 dark:hover:bg-green-900/20"
      >
        <FileSpreadsheet className="w-4 h-4 mr-2" />
        Exporter Excel
      </Button>
    </div>
  );
}
