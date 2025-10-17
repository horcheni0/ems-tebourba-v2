import { useState } from 'react';
import { FileText, FileSpreadsheet } from 'lucide-react';
import Button from '../ui/button/Button';
import { DocumentRecord } from '../../pages/DocumentHistory';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ExportProps {
  records: DocumentRecord[];
  filters: any;
}

export default function DocumentExport({ records, filters }: ExportProps) {
  const [exporting, setExporting] = useState(false);
  const [exportType, setExportType] = useState<'csv' | 'pdf'>('csv');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  const generateCSV = () => {
    // Define CSV headers
    const headers = [
      'Date',
      'Contrôleur',
      'Ligne',
      'Code Carte',
      'Lot',
      'Poste',
      'Conducteur',
      'Four',
      'AOI',
      'Problèmes',
      'Description des Problèmes',
      'Machines avec Problèmes',
      'ETAT 5S',
      'Notes'
    ];

    // Convert records to CSV rows
    const rows = records.map(record => {
      // Process problem machines if available
      let problemMachinesText = '';
      if (record.problemMachines && Object.keys(record.problemMachines).length > 0) {
        problemMachinesText = Object.keys(record.problemMachines)
          .filter(machine => record.problemMachines?.[machine])
          .join(', ');
      }
      
      // Check if all 5S items are checked
      const etat5sStatus = record.trier && record.nettoyer && record.standardiser && record.ranger && record.suivre ? '1' : '0';
      
      return [
        formatDate(record.date),
        record.controller || '',
        record.line || '',
        record.cardCode || '',
        record.lot || '',
        record.shift || '',
        record.conducteur || '',
        record.fourName || '',
        record.aoiName || '',
        record.hasProblems ? 'Oui' : 'Non',
        record.lineProblems || '',
        problemMachinesText,
        etat5sStatus,
        record.notes || ''
      ];
    });

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    return csvContent;
  };

  const generatePDF = () => {
    // Create a new PDF document
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text('Historique des Documents de Contrôle', 14, 22);
    
    // Add date
    doc.setFontSize(11);
    doc.text(`Date d'exportation: ${new Date().toLocaleDateString("fr-FR")}`, 14, 30);
    
    // Add filter information if any filters are applied
    let yPos = 38;
    const hasFilters = Object.values(filters).some(val => val !== "" && val !== false);
    
    if (hasFilters) {
      doc.setFontSize(12);
      doc.text('Filtres appliqués:', 14, yPos);
      yPos += 8;
      
      if (filters.startDate) {
        doc.setFontSize(10);
        doc.text(`• Date début: ${filters.startDate}`, 18, yPos);
        yPos += 6;
      }
      
      if (filters.endDate) {
        doc.setFontSize(10);
        doc.text(`• Date fin: ${filters.endDate}`, 18, yPos);
        yPos += 6;
      }
      
      if (filters.controller) {
        doc.setFontSize(10);
        doc.text(`• Contrôleur: ${filters.controller}`, 18, yPos);
        yPos += 6;
      }
      
      if (filters.line) {
        doc.setFontSize(10);
        doc.text(`• Ligne: ${filters.line}`, 18, yPos);
        yPos += 6;
      }
      
      yPos += 6;
    }
    
    // Define table columns
    const columns = [
      { header: 'Date', dataKey: 'date' },
      { header: 'Contrôleur', dataKey: 'controller' },
      { header: 'Ligne', dataKey: 'line' },
      { header: 'Code Carte', dataKey: 'cardCode' },
      { header: 'Lot', dataKey: 'lot' },
      { header: 'Problèmes', dataKey: 'problems' }
    ];
    
    // Prepare data for the table
    const data = records.map(record => ({
      date: formatDate(record.date),
      controller: record.controller || '-',
      line: `Ligne ${record.line}`,
      cardCode: record.cardCode || '-',
      lot: record.lot || '-',
      problems: record.hasProblems ? 'Oui' : 'Non'
    }));
    
    // Add the table to the PDF
    autoTable(doc, {
      startY: yPos,
      head: [columns.map(col => col.header)],
      body: data.map(row => columns.map(col => row[col.dataKey as keyof typeof row])),
      theme: 'striped',
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: 'bold'
      },
      styles: {
        overflow: 'linebreak',
        cellWidth: 'auto',
        fontSize: 9
      },
      columnStyles: {
        date: { cellWidth: 25 },
        controller: { cellWidth: 35 },
        line: { cellWidth: 20 },
        problems: { cellWidth: 20 }
      }
    });
    
    // Get the Y position after the table
    let currentY = (doc as any).lastAutoTable.finalY + 20;
    
    // Add problem details section for documents with problems
    const documentsWithProblems = records.filter(record => record.hasProblems && record.lineProblems);
    
    if (documentsWithProblems.length > 0) {
      doc.setFontSize(14);
      doc.text('Détails des Problèmes', 14, currentY);
      currentY += 10;
      
      documentsWithProblems.forEach((record, index) => {
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        
        // Create a header for each problem record
        const recordHeader = `${index + 1}. ${formatDate(record.date)} - Ligne ${record.line} - ${record.controller}`;
        doc.text(recordHeader, 14, currentY);
        currentY += 6;
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        
        // Add problem description with word wrapping
        if (record.lineProblems) {
          const splitText = doc.splitTextToSize(record.lineProblems, 180);
          doc.text(splitText, 14, currentY);
          currentY += splitText.length * 5 + 3;
        }
        
        // Add problem machines if available
        if (record.problemMachines && Object.keys(record.problemMachines).length > 0) {
          const problemMachines = Object.keys(record.problemMachines)
            .filter(machine => record.problemMachines?.[machine])
            .join(', ');
            
          if (problemMachines) {
            doc.text(`Machines concernées: ${problemMachines}`, 14, currentY);
            currentY += 6;
          }
        }
        
        // Add some spacing between records
        currentY += 8;
        
        // Add a page if we're getting close to the bottom
        if (currentY > doc.internal.pageSize.height - 40) {
          doc.addPage();
          currentY = 20;
        }
      });
    }
    
    // Add footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(
        `Page ${i} sur ${pageCount} - Factory Quality Control System`,
        doc.internal.pageSize.width / 2,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }
    
    return doc;
  };

  const handleExport = async (type: 'csv' | 'pdf') => {
    try {
      setExporting(true);
      setExportType(type);

      if (type === 'csv') {
        // Generate CSV content
        const csvContent = generateCSV();
        
        // Create a Blob with the CSV content
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        
        // Create a download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        
        // Set filename with current date
        const now = new Date();
        const filename = `documents_export_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.csv`;
        link.setAttribute('download', filename);
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Generate PDF
        const doc = generatePDF();
        
        // Set filename with current date
        const now = new Date();
        const filename = `documents_export_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.pdf`;
        
        // Save the PDF
        doc.save(filename);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Une erreur est survenue lors de l\'exportation des données.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex space-x-3">
      <Button
        variant="outline"
        onClick={() => handleExport('csv')}
        disabled={exporting || records.length === 0}
        className="flex items-center"
      >
        <FileSpreadsheet className="w-4 h-4 mr-2" />
        {exporting && exportType === 'csv' ? 'Exportation...' : `Exporter CSV`}
      </Button>
      
      <Button
        variant="primary"
        onClick={() => handleExport('pdf')}
        disabled={exporting || records.length === 0}
        className="flex items-center"
      >
        <FileText className="w-4 h-4 mr-2" />
        {exporting && exportType === 'pdf' ? 'Exportation...' : `Exporter PDF`}
      </Button>
    </div>
  );
}