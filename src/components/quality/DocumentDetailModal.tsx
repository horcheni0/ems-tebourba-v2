import { X, AlertCircle, CheckCircle, Check, FileText } from "lucide-react";
import Button from "../ui/button/Button";
import { DocumentRecord } from "../../pages/DocumentHistory";
import { jsPDF } from "jspdf";
// We're using jsPDF directly without autotable for this component
// import autoTable from "jspdf-autotable";

interface DocumentDetailModalProps {
  record: DocumentRecord | null;
  onClose: () => void;
}

const DocumentDetailModal: React.FC<DocumentDetailModalProps> = ({ record, onClose }) => {
  if (!record) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  // Get problem machines as an array if they exist
  const getProblemMachines = () => {
    if (!record.problemMachines) return [];
    return Object.keys(record.problemMachines).filter(
      (machine) => record.problemMachines?.[machine]
    );
  };
  
  // Get checked machines as an array if they exist
  const getCheckedMachines = () => {
    // In the record, machine fields are stored as machineXXX: true/false
    // Filter out the machine fields and extract the machine names
    const machineFields = Object.keys(record).filter(key => 
      key.startsWith('machine') && record[key] === true
    );
    
    return machineFields.map(field => field.replace('machine', ''));
  };
  
  // Function to generate and download a PDF of the current document
  const handleExportPDF = () => {
    // Create a new PDF document
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text('Document de Contrôle SMD', 14, 22);
    
    // Add date and ID
    doc.setFontSize(11);
    doc.text(`Date: ${formatDate(record.date)}`, 14, 30);
    doc.text(`ID: ${record.id}`, 14, 36);
    
    // Add basic information
    let yPos = 44;
    doc.setFontSize(14);
    doc.text('Informations de base', 14, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.text(`Contrôleur: ${record.controller}`, 14, yPos);
    yPos += 6;
    doc.text(`Ligne: ${record.line}`, 14, yPos);
    yPos += 6;
    if (record.cardCode) {
      doc.text(`Code Carte: ${record.cardCode}`, 14, yPos);
      yPos += 6;
    }
    if (record.lot) {
      doc.text(`Référence Lot: ${record.lot}`, 14, yPos);
      yPos += 6;
    }
    if (record.shift) {
      doc.text(`Poste: ${record.shift}`, 14, yPos);
      yPos += 6;
    }
    
    yPos += 4;
    
    // Add document conformity
    doc.setFontSize(14);
    doc.text('Vérification de la conformité des documents', 14, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.text(`Approligne: ${record.approligne || '-'}`, 14, yPos);
    doc.text(`Status: ${record.approligneStatus || '-'}`, 100, yPos);
    yPos += 6;
    doc.text(`FOR30R: ${record.for30r ? 'Oui' : 'Non'}`, 14, yPos);
    doc.text(`FOR094: ${record.for094 ? 'Oui' : 'Non'}`, 100, yPos);
    yPos += 10;
    
    // Add Conducteur, Four, AOI
    doc.setFontSize(14);
    doc.text('Conducteur, Four et AOI', 14, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.text(`Conducteur: ${record.conducteur || '-'}`, 14, yPos);
    doc.text(`Status: ${record.conducteurStatus || '-'}`, 100, yPos);
    yPos += 6;
    doc.text(`Four: ${record.fourName || '-'}`, 14, yPos);
    doc.text(`Status: ${record.fourStatus || '-'}`, 100, yPos);
    yPos += 6;
    if (record.thermalProfile) {
      doc.text(`Profil thermique: Oui`, 14, yPos);
      yPos += 6;
    }
    doc.text(`AOI: ${record.aoiName || '-'}`, 14, yPos);
    doc.text(`Status: ${record.aoiStatus || '-'}`, 100, yPos);
    yPos += 6;
    if (record.for252) {
      doc.text(`FOR252: Oui`, 14, yPos);
      yPos += 6;
    }
    if (record.chariotNumber) {
      doc.text(`Numéro de chariot: Oui`, 14, yPos);
      yPos += 6;
    }
    if (record.chariotPartsIdentified) {
      doc.text(`Identification des 3 parties du chariot: Oui`, 14, yPos);
      yPos += 6;
    }
    
    yPos += 4;
    
    // Add machines checked
    const checkedMachines = getCheckedMachines();
    if (checkedMachines.length > 0) {
      doc.setFontSize(14);
      doc.text('Machines vérifiées', 14, yPos);
      yPos += 8;
      
      doc.setFontSize(10);
      const machinesText = checkedMachines.join(', ');
      doc.text(machinesText, 14, yPos);
      yPos += 10;
    }
    
    // Add ETAT 5S
    doc.setFontSize(14);
    doc.text('ETAT 5S DE LIGNE', 14, yPos);
    yPos += 8;
    
    // Calculate ETAT 5S status
    const etat5sStatus = record.trier && record.nettoyer && record.standardiser && record.ranger && record.suivre ? '1' : '0';
    
    doc.setFontSize(10);
    doc.text(`Trier: ${record.trier ? 'Oui' : 'Non'}`, 14, yPos);
    doc.text(`Nettoyer: ${record.nettoyer ? 'Oui' : 'Non'}`, 60, yPos);
    doc.text(`Standardiser: ${record.standardiser ? 'Oui' : 'Non'}`, 120, yPos);
    yPos += 6;
    doc.text(`Ranger: ${record.ranger ? 'Oui' : 'Non'}`, 14, yPos);
    doc.text(`Suivre: ${record.suivre ? 'Oui' : 'Non'}`, 60, yPos);
    doc.text(`ETAT 5S Status: ${etat5sStatus}`, 120, yPos);
    yPos += 10;
    
    // Add problems
    doc.setFontSize(14);
    doc.text('Problèmes', 14, yPos);
    yPos += 8;
    
    doc.setFontSize(10);
    doc.text(`Problèmes détectés: ${record.hasProblems ? 'Oui' : 'Non'}`, 14, yPos);
    yPos += 6;
    
    if (record.hasProblems) {
      if (record.lineProblems) {
        doc.text('Description des problèmes:', 14, yPos);
        yPos += 6;
        
        // Split long text into multiple lines
        const splitText = doc.splitTextToSize(record.lineProblems, 180);
        doc.text(splitText, 14, yPos);
        yPos += splitText.length * 5 + 4;
      }
      
      // Add problem machines
      const problemMachines = getProblemMachines();
      if (problemMachines.length > 0) {
        doc.text('Machines avec problèmes:', 14, yPos);
        yPos += 6;
        doc.text(problemMachines.join(', '), 14, yPos);
        yPos += 6;
      }
    }
    
    // Add notes if available
    if (record.notes) {
      yPos += 4;
      doc.setFontSize(14);
      doc.text('Notes', 14, yPos);
      yPos += 8;
      
      doc.setFontSize(10);
      const splitNotes = doc.splitTextToSize(record.notes, 180);
      doc.text(splitNotes, 14, yPos);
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
    
    // Save the PDF
    const filename = `document_controle_${record.id}_${formatDate(record.date).replace(/\//g, '-')}.pdf`;
    doc.save(filename);
  };

  return (
    <>
      {/* Full screen overlay with extremely high z-index */}
      <div className="fixed inset-0 z-[9999] bg-black bg-opacity-75" onClick={onClose}></div>
      
      {/* Modal container */}
      <div className="fixed inset-0 z-[10000] flex items-center justify-center pointer-events-none">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto pointer-events-auto">
        <div className="flex justify-end items-center px-6 py-3">
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="px-6 py-4">
          {/* Basic Information */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              Informations de base
            </h4>
            <div className="grid grid-cols-1 gap-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex flex-col">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Date</p>
                    <p className="text-base text-gray-800 dark:text-white font-medium">{formatDate(record.date)}</p>
                  </div>
                </div>
                <div>
                  <div className="flex flex-col">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Contrôleur</p>
                    <p className="text-base text-gray-800 dark:text-white font-medium">{record.controller || "-"}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex flex-col">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Ligne</p>
                    <p className="text-base text-gray-800 dark:text-white">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                        Ligne {record.line}
                      </span>
                    </p>
                  </div>
                </div>
                <div>
                  <div className="flex flex-col">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Poste</p>
                    <p className="text-base text-gray-800 dark:text-white font-medium">{record.shift || "-"}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex flex-col">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Code Carte</p>
                    <p className="text-base text-gray-800 dark:text-white font-medium">{record.cardCode || "-"}</p>
                  </div>
                </div>
                <div>
                  <div className="flex flex-col">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Référence Lot</p>
                    <p className="text-base text-gray-800 dark:text-white font-medium">{record.lot || "-"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Document Conformity */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              Vérification de la conformité des documents
            </h4>
            <div className="grid grid-cols-1 gap-4">
              <div className="flex flex-row justify-between items-start">
                <div className="flex flex-col">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Approligne</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      record.approligneStatus === "OK" 
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" 
                        : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                    }`}>
                      {record.approligneStatus === "OK" ? "OK" : "NA"}
                    </span>
                  </div>
                  <p className="text-base text-gray-800 dark:text-white font-medium">{record.approligne || "-"}</p>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center">
                    <div className={`w-5 h-5 rounded mr-2 flex items-center justify-center ${record.for30r ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                      {record.for30r && <CheckCircle className="w-4 h-4 text-white" />}
                    </div>
                    <span className="text-gray-800 dark:text-gray-200">FOR30R</span>
                  </div>
                  <div className="flex items-center">
                    <div className={`w-5 h-5 rounded mr-2 flex items-center justify-center ${record.for094 ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                      {record.for094 && <CheckCircle className="w-4 h-4 text-white" />}
                    </div>
                    <span className="text-gray-800 dark:text-gray-200">FOR094</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Conducteur & Four & AOI */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              Conducteur, Four et AOI
            </h4>
            
            {/* Conducteur */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Conducteur</p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  record.conducteurStatus === "OK" 
                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" 
                    : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                }`}>
                  {record.conducteurStatus === "OK" ? "OK" : "NA"}
                </span>
              </div>
              <p className="text-base text-gray-800 dark:text-white font-medium">{record.conducteur || "-"}</p>
            </div>
            
            {/* Four & AOI in a grid */}
            <div className="grid grid-cols-2 gap-6">
              {/* Four */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Four</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    record.fourStatus === "OK" 
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" 
                      : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                  }`}>
                    {record.fourStatus === "OK" ? "OK" : "NA"}
                  </span>
                </div>
                <p className="text-base text-gray-800 dark:text-white font-medium">{record.fourName || "-"}</p>
                {record.thermalProfile && (
                  <div className="flex items-center mt-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Profil thermique</span>
                  </div>
                )}
              </div>
              
              {/* AOI */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">AOI</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    record.aoiStatus === "OK" 
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" 
                      : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                  }`}>
                    {record.aoiStatus === "OK" ? "OK" : "NA"}
                  </span>
                </div>
                <p className="text-base text-gray-800 dark:text-white font-medium">{record.aoiName || "-"}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {record.for252 && (
                    <div className="flex items-center bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                      <CheckCircle className="w-3 h-3 text-green-500 mr-1" />
                      <span className="text-xs text-gray-700 dark:text-gray-300">FOR252</span>
                    </div>
                  )}
                  {record.chariotNumber && (
                    <div className="flex items-center bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                      <CheckCircle className="w-3 h-3 text-green-500 mr-1" />
                      <span className="text-xs text-gray-700 dark:text-gray-300">Numéro chariot</span>
                    </div>
                  )}
                  {record.chariotPartsIdentified && (
                    <div className="flex items-center bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                      <CheckCircle className="w-3 h-3 text-green-500 mr-1" />
                      <span className="text-xs text-gray-700 dark:text-gray-300">Identification chariot</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Machines Section */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              Machines vérifiées
            </h4>
            {getCheckedMachines().length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {getCheckedMachines().map((machine) => (
                  <span
                    key={machine}
                    className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    {machine}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">Aucune machine vérifiée</p>
            )}
          </div>
          
          {/* Problems Section */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              Problèmes
            </h4>
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Problèmes détectés</p>
              {record.hasProblems ? (
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <span className="text-base text-red-600 dark:text-red-400 font-medium">Oui</span>
                </div>
              ) : (
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                  <span className="text-base text-green-600 dark:text-green-400 font-medium">Non</span>
                </div>
              )}
            </div>

            {record.hasProblems && (
              <>
                {record.lineProblems && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Description des problèmes</p>
                    <p className="text-base text-gray-800 dark:text-white bg-gray-50 dark:bg-gray-700/30 p-3 rounded-md">
                      {record.lineProblems}
                    </p>
                  </div>
                )}

                {getProblemMachines().length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Machines avec problèmes</p>
                    <div className="flex flex-wrap gap-2">
                      {getProblemMachines().map((machine) => (
                        <span
                          key={machine}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                        >
                          {machine}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* ETAT 5S Section */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              ETAT 5S DE LIGNE
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="flex items-center">
                <div className={`w-5 h-5 rounded mr-2 flex items-center justify-center ${record.trier ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                  {record.trier && <CheckCircle className="w-4 h-4 text-white" />}
                </div>
                <span className="text-gray-800 dark:text-gray-200">Trier</span>
              </div>
              <div className="flex items-center">
                <div className={`w-5 h-5 rounded mr-2 flex items-center justify-center ${record.nettoyer ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                  {record.nettoyer && <CheckCircle className="w-4 h-4 text-white" />}
                </div>
                <span className="text-gray-800 dark:text-gray-200">Nettoyer</span>
              </div>
              <div className="flex items-center">
                <div className={`w-5 h-5 rounded mr-2 flex items-center justify-center ${record.standardiser ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                  {record.standardiser && <CheckCircle className="w-4 h-4 text-white" />}
                </div>
                <span className="text-gray-800 dark:text-gray-200">Standardiser</span>
              </div>
              <div className="flex items-center">
                <div className={`w-5 h-5 rounded mr-2 flex items-center justify-center ${record.ranger ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                  {record.ranger && <CheckCircle className="w-4 h-4 text-white" />}
                </div>
                <span className="text-gray-800 dark:text-gray-200">Ranger</span>
              </div>
              <div className="flex items-center">
                <div className={`w-5 h-5 rounded mr-2 flex items-center justify-center ${record.suivre ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                  {record.suivre && <CheckCircle className="w-4 h-4 text-white" />}
                </div>
                <span className="text-gray-800 dark:text-gray-200">Suivre</span>
              </div>
            </div>
          </div>

          {/* Notes Section */}
          {record.notes && (
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
                Notes
              </h4>
              <p className="text-base text-gray-800 dark:text-white bg-gray-50 dark:bg-gray-700/30 p-3 rounded-md">
                {record.notes}
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end items-center border-t border-gray-200 dark:border-gray-700 px-6 py-4 gap-2">
          <Button variant="outline" onClick={handleExportPDF} className="flex items-center">
            <FileText className="w-4 h-4 mr-2" />
            Exporter PDF
          </Button>
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </div>
      </div>
    </>
  );
};

export default DocumentDetailModal;
