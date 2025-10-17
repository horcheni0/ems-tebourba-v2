import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export interface QualityRecord {
  id: number;
  department: string;
  date: string;
  time: string;
  operator: string;
  machine: string;
  totalProduced: number;
  totalRejected: number;
  defectType: string;
  documentCode: string;
  complianceStatus: string;
  remarks: string;
  rejectRate: number;
  createdAt: string;
}

export const exportToExcel = (records: QualityRecord[], department: 'SMD' | 'PTH' | 'all') => {
  const workbook = XLSX.utils.book_new();
  
  // Filter records by department if specified
  const filteredRecords = department === 'all' 
    ? records 
    : records.filter(record => record.department === department);

  if (department === 'SMD' || department === 'all') {
    // Create SMD Control Document
    const smdRecords = filteredRecords.filter(record => record.department === 'SMD');
    if (smdRecords.length > 0) {
      const smdSheet = createSMDControlSheet(smdRecords);
      XLSX.utils.book_append_sheet(workbook, smdSheet, 'Contrôle SMD');
    }
  }

  if (department === 'PTH' || department === 'all') {
    // Create PTH Control Document
    const pthRecords = filteredRecords.filter(record => record.department === 'PTH');
    if (pthRecords.length > 0) {
      const pthSheet = createPTHControlSheet(pthRecords);
      XLSX.utils.book_append_sheet(workbook, pthSheet, 'Contrôle PTH');
    }
  }

  // Create Summary Sheet
  const summarySheet = createSummarySheet(filteredRecords);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Résumé');

  // Generate filename
  const date = new Date().toISOString().split('T')[0];
  const filename = `Quality_Control_${department === 'all' ? 'All' : department}_${date}.xlsx`;

  // Save the file
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(data, filename);
};

const createSMDControlSheet = (records: QualityRecord[]) => {
  // Create SMD Control Document structure
  const smdData = [
    // Header
    ['Electronics Manufacturing Services', '', '', '', '', 'Document d\'essai'],
    ['E.M.S.', '', '', '', '', ''],
    ['', '', '', '', '', ''],
    ['Document du Contrôle Volant SMD', '', '', '', '', ''],
    ['', '', '', '', '', ''],
    ['DEPARTEMENT : SMD', '', '', '', '', ''],
    ['DATE:', '', 'Heure:', '', 'Durée: 1 heure', ''],
    ['Poste: 1 [ ] 2 [ ]', '', '', '', '', ''],
    ['Contrôle : Soumaya / Takwa', '', '', '', '', ''],
    ['', '', '', '', '', ''],
    
    // Document Compliance Verification Section
    ['Vérification de la conformité des documents', '', '', '', '', ''],
    ['Points à controler', 'HEURE', 'Poste/Ligne', 'opérateur', 'Documents', 'OK/NA'],
    ['', '', '', '', '', ''],
    ['Approligne', '', '', '', 'FOR308/ FOR094', ''],
    ['MPM', '', '', '', 'FOR308/ FOR094', ''],
    ['MSR', '', '', '', 'FOR308/ FOR094', ''],
    ['PANA', '', '', '', 'For149/ FOR135 /FOR075/ FOR024/ FOR228', ''],
    ['PHY', '', '', '', 'For149/ FOR135 /FOR075/ FOR024/ FOR228', ''],
    ['GSM', '', '', '', 'For149/ FOR135 /FOR075/ FOR024/ FOR228', ''],
    ['SUMSUNG', '', '', '', 'For149/ FOR135 /FOR075/ FOR024/ FOR228', ''],
    ['FOUR', '', '', '', 'Profil thermique', ''],
    ['AOI', '', '', '', 'FOR252 INuméro de chariot / Identification des 3 parties du chariot (Produit : Contrôlé , Attend contrôle , à réparer )', ''],
    ['', '', '', '', '', ''],
    
    // Operator Training and Monitoring Section
    ['Formation et surveillance des opérateurs', '', '', '', '', ''],
    ['Numéro', 'Poste / Ligne', 'opérateur', 'Remarques', '', ''],
    ['1', 'Avant four', '', '', '', ''],
    ['2', 'Avant four', '', '', '', ''],
    ['3', 'Avant four', '', '', '', ''],
    ['4', 'Avant four', '', '', '', ''],
    ['5', 'Avant four', '', '', '', ''],
    ['', '', '', '', '', ''],
    
    // Footer
    ['Signature du technicien qualité', '', '', '', '', ''],
    ['', '', '', '', '', ''],
    ['REV', 'Signification', '', '', '', ''],
    ['FOR308', 'FICHE DE VERIFICATION KIT SMD', '', '', '', ''],
    ['FOR094', 'Fiche Sortie KIT CMS', '', '', '', ''],
    ['FOR149', 'Fiche Technique CMS', '', '', '', ''],
    ['FOR075', 'Check List de démarrage Production CMS', '', '', '', ''],
    ['FOR024', 'Suivi chargement feeders', '', '', '', ''],
    ['FOR228', 'TRS', '', '', '', ''],
    ['FOR135', 'Journal de bord', '', '', '', ''],
    ['FOR252', 'Suivi des défauts SMD', '', '', '', '']
  ];

  // Fill in actual data from records
  records.forEach((record, index) => {
    const rowIndex = 13 + index; // Start after header
    if (rowIndex < smdData.length) {
      smdData[rowIndex] = [
        record.machine,
        record.time,
        'Ligne 1',
        record.operator,
        record.documentCode,
        record.complianceStatus
      ];
    }
  });

  const worksheet = XLSX.utils.aoa_to_sheet(smdData);
  
  // Set column widths
  worksheet['!cols'] = [
    { width: 20 },
    { width: 12 },
    { width: 15 },
    { width: 20 },
    { width: 50 },
    { width: 10 }
  ];

  return worksheet;
};

const createPTHControlSheet = (records: QualityRecord[]) => {
  // Create PTH Control Document structure
  const pthData = [
    // Header
    ['Electronics Manufacturing Services', '', '', '', '', '', '', '', 'Document d\'essai'],
    ['E.M.S.', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    ['Document du Contrôle PTH', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    ['DATE :', '', 'Heure :', '', 'Durée: 1 heure', '', '', '', ''],
    ['Poste : 1 [ ] 2 [ ]', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    ['DEPARTEMENT : PTH', '', '', '', '', '', '', '', ''],
    ['Les points à vérifier', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    
    // Machine columns header
    ['Machine Conduceur', 'Séquenceur', 'Axial1', 'Axial2', 'Axial Séquence', 'Radial1', 'Radial2', 'Radial3', ''],
    ['Documents', '', '', '', '', '', '', '', ''],
    ['FOR032', '', '', '', '', '', '', '', ''],
    ['FOR031', '', '', '', '', '', '', '', ''],
    ['FOR086', '', '', '', '', '', '', '', ''],
    ['FOR078', '', '', '', '', '', '', '', ''],
    ['FOR076', '', '', '', '', '', '', '', ''],
    ['FOR077', '', '', '', '', '', '', '', ''],
    ['FOR225', '', '', '', '', '', '', '', ''],
    ['FOR226', '', '', '', '', '', '', '', ''],
    ['FOR227', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    
    // 5S Status
    ['Etat 5S', '', '', '', '', '', '', '', ''],
    ['OK/NOK', '', '', '', '', '', '', '', ''],
    ['1 ou 0', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    
    // Notes
    ['Notes :', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    
    // Signatures
    ['Visa Service Méthodes :', '', '', '', '', '', '', '', ''],
    ['Visa Qualité:', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', ''],
    
    // Document Legend
    ['REV', 'Signification', '', '', '', '', '', '', ''],
    ['FOR032', 'Fiche programme', '', '', '', '', '', '', ''],
    ['FOR031', 'Suivi chargement PTH', '', '', '', '', '', '', ''],
    ['FOR086', 'document contrôle volant', '', '', '', '', '', '', ''],
    ['FOR078', 'check list démarrage production séq', '', '', '', '', '', '', ''],
    ['FOR076', 'check liste démarrage production Ax', '', '', '', '', '', '', ''],
    ['FOR077', 'Check list démarrage production Rad', '', '', '', '', '', '', ''],
    ['FOR225', 'TRS Séquenceur', '', '', '', '', '', '', ''],
    ['FOR226', 'TRS AXIAL', '', '', '', '', '', '', ''],
    ['FOR227', 'TRS Radial', '', '', '', '', '', '', '']
  ];

  // Fill in actual data from records
  records.forEach((record) => {
    const machineIndex = getPTHMachineIndex(record.machine);
    if (machineIndex > 0) {
      // Find the row for the document code
      const docRowIndex = pthData.findIndex(row => row[0] === record.documentCode);
      if (docRowIndex > 0) {
        pthData[docRowIndex][machineIndex] = record.complianceStatus;
      }
    }
  });

  const worksheet = XLSX.utils.aoa_to_sheet(pthData);
  
  // Set column widths
  worksheet['!cols'] = [
    { width: 25 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 15 },
    { width: 12 },
    { width: 12 },
    { width: 12 },
    { width: 15 }
  ];

  return worksheet;
};

const getPTHMachineIndex = (machine: string): number => {
  const machineMap: { [key: string]: number } = {
    'Séquenceur': 1,
    'Axial1': 2,
    'Axial2': 3,
    'Axial Séquence': 4,
    'Radial1': 5,
    'Radial2': 6,
    'Radial3': 7
  };
  return machineMap[machine] || 0;
};

const createSummarySheet = (records: QualityRecord[]) => {
  // Create a summary sheet with all records in a table format
  const summaryData = [
    ['Résumé des Contrôles Qualité', '', '', '', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', '', '', '', ''],
    ['ID', 'Date', 'Heure', 'Département', 'Opérateur', 'Machine', 'Produit', 'Rejeté', 'Taux Rejet (%)', 'Document', 'Statut', 'Remarques'],
    ...records.map(record => [
      record.id,
      record.date,
      record.time,
      record.department,
      record.operator,
      record.machine,
      record.totalProduced,
      record.totalRejected,
      record.rejectRate.toFixed(2),
      record.documentCode,
      record.complianceStatus,
      record.remarks
    ])
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(summaryData);
  
  // Set column widths
  worksheet['!cols'] = [
    { width: 8 },
    { width: 12 },
    { width: 10 },
    { width: 15 },
    { width: 20 },
    { width: 15 },
    { width: 12 },
    { width: 12 },
    { width: 15 },
    { width: 12 },
    { width: 10 },
    { width: 40 }
  ];

  return worksheet;
};
