import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { factoryAPI } from "../../services/api";
import { Save, CheckCircle, XCircle, AlertCircle, Clock } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import InputField from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import TextArea from "../../components/form/input/TextArea";

interface FormData {
  // Basic information
  date: string; // Date du contrôle
  controller: string;
  line: string;
  cardCode: string;
  lot: string;
  shift: string; // poste
  
  // Document conformity fields
  approligne: string;
  approligneStatus: "OK" | "NA" | "";
  for30r: boolean;
  for094: boolean;
  
  // Conductor field
  conducteur: string;
  conducteurStatus: "OK" | "NA" | "";
  
  // Four fields
  fourName: string;
  fourStatus: "OK" | "NA" | "";
  thermalProfile: boolean;
  
  // AOI fields
  aoiName: string;
  aoiStatus: "OK" | "NA" | "";
  for252: boolean;
  chariotNumber: boolean;
  chariotPartsIdentified: boolean;
  
  // 5S fields
  trier: boolean;
  nettoyer: boolean;
  standardiser: boolean;
  ranger: boolean;
  suivre: boolean;
  
  // Line problems
  hasProblems: boolean;
  lineProblems: string;
  problemMachines: Record<string, boolean>;
  
  // Dynamic machine fields will be added at runtime
  [key: string]: string | boolean | Record<string, boolean>;
  
  // Notes
  notes: string;
}

export default function QualityDocument() {
  const [formData, setFormData] = useState<FormData>({
    // Basic information
    date: new Date().toISOString().split("T")[0], // Today's date by default
    controller: "",
    line: "",
    cardCode: "",
    lot: "",
    shift: "", // poste
    
    // Document conformity fields
    approligne: "",
    approligneStatus: "",
    for30r: false,
    for094: false,
    
    // Conductor field
    conducteur: "",
    conducteurStatus: "",
    
    // Four fields
    fourName: "",
    fourStatus: "",
    thermalProfile: false,
    
    // AOI fields
    aoiName: "",
    aoiStatus: "",
    for252: false,
    chariotNumber: false,
    chariotPartsIdentified: false,
    
    // 5S fields
    trier: false,
    nettoyer: false,
    standardiser: false,
    ranger: false,
    suivre: false,
    
    // Line problems
    hasProblems: false,
    lineProblems: "",
    problemMachines: {},
    
    // Notes
    notes: "",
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
  
  // State to store machines for the selected line
  const [lineMachinesList, setLineMachinesList] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    
    // If line changes, update the machines list
    if (field === "line") {
      const selectedLine = value as string;
      if (selectedLine && lineMachines[selectedLine as keyof typeof lineMachines]) {
        setLineMachinesList(lineMachines[selectedLine as keyof typeof lineMachines]);
      } else {
        setLineMachinesList([]);
      }
    }
  };

  const handleCheckboxChange = (field: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: checked,
    }));
  };

  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const documentId = queryParams.get('id');

  // Fetch document data if editing
  useEffect(() => {
    if (documentId) {
      fetchDocument(documentId);
    }
  }, [documentId]);

  const fetchDocument = async (id: string) => {
    setLoading(true);
    try {
      const response = await factoryAPI.getQualityDocumentById(id);
      if (response.success) {
        // Convert problemMachines from JSON to object if needed
        const problemMachines = response.data.problemMachines ? 
          (typeof response.data.problemMachines === 'string' ? 
            JSON.parse(response.data.problemMachines) : 
            response.data.problemMachines) : 
          {};

        setFormData({
          ...response.data,
          date: response.data.date ? new Date(response.data.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          problemMachines
        });
      } else {
        setError("Impossible de charger le document.");
      }
    } catch (error) {
      console.error("Error fetching document:", error);
      setError("Une erreur est survenue lors du chargement du document.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      // Validate form - Basic information
      if (!formData.date) {
        throw new Error("Veuillez sélectionner une date de contrôle");
      }

      if (!formData.controller) {
        throw new Error("Veuillez saisir le nom du contrôleur");
      }

      if (!formData.line) {
        throw new Error("Veuillez sélectionner une ligne");
      }

      if (!formData.cardCode) {
        throw new Error("Veuillez saisir le code carte");
      }

      if (!formData.lot) {
        throw new Error("Veuillez saisir la référence du lot");
      }

      if (!formData.shift) {
        throw new Error("Veuillez sélectionner un poste");
      }

      // Validate Document conformity fields
      if (!formData.approligne) {
        throw new Error("Veuillez saisir l'approligne");
      }

      if (!formData.approligneStatus) {
        throw new Error("Veuillez sélectionner un statut pour l'approligne (OK ou NA)");
      }

      // Validate Conducteur field
      if (!formData.conducteur) {
        throw new Error("Veuillez saisir le nom du conducteur");
      }

      if (!formData.conducteurStatus) {
        throw new Error("Veuillez sélectionner un statut pour le conducteur (OK ou NA)");
      }

      // Validate Four fields
      if (!formData.fourName) {
        throw new Error("Veuillez saisir le nom du four");
      }

      if (!formData.fourStatus) {
        throw new Error("Veuillez sélectionner un statut pour le four (OK ou NA)");
      }

      // Validate AOI fields
      if (!formData.aoiName) {
        throw new Error("Veuillez saisir le nom de l'AOI");
      }

      if (!formData.aoiStatus) {
        throw new Error("Veuillez sélectionner un statut pour l'AOI (OK ou NA)");
      }

      // Validate Line problems if hasProblems is true
      if (formData.hasProblems && !formData.lineProblems) {
        throw new Error("Veuillez décrire les problèmes identifiés sur la ligne");
      }

      // Prepare data for submission
      const documentData = {
        ...formData,
        // Convert line to string to match the schema
        line: String(formData.line),
        // Send problemMachines as is since it's already an object
        problemMachines: formData.problemMachines || null
      };

      // Submit to API
      const response = documentId ?
        await factoryAPI.updateQualityDocument(documentId, documentData) :
        await factoryAPI.createQualityDocument(documentData);

      console.log('API Response:', response);
      
      if (response.success) {
        setSuccess(true);
        
        // Reset form or redirect after success
        setTimeout(() => {
          setSuccess(false);
          if (documentId) {
            navigate('/document-history');
          } else {
            // Reset form for new entries
            setFormData({
              // Basic information
              date: new Date().toISOString().split("T")[0], // Today's date by default
              controller: "",
              line: "",
              cardCode: "",
              lot: "",
              shift: "", // poste
              
              // Document conformity fields
              approligne: "",
              approligneStatus: "",
              for30r: false,
              for094: false,
              
              // Conductor field
              conducteur: "",
              conducteurStatus: "",
              
              // Four fields
              fourName: "",
              fourStatus: "",
              thermalProfile: false,
              
              // AOI fields
              aoiName: "",
              aoiStatus: "",
              for252: false,
              chariotNumber: false,
              chariotPartsIdentified: false,
              
              // 5S fields
              trier: false,
              nettoyer: false,
              standardiser: false,
              ranger: false,
              suivre: false,
              
              // Line problems
              hasProblems: false,
              lineProblems: "",
              problemMachines: {},
              
              // Notes
              notes: "",
            });
            setLineMachinesList([]);
          }
        }, 2000);
      } else {
        throw new Error(response.error || "Échec de l'enregistrement: " + JSON.stringify(response));
      }
    } catch (error: any) {
      console.error("Error submitting form:", error);
      
      // Provide more detailed error information
      if (error.response) {
        console.error("Response error:", error.response);
        setError(`Erreur serveur: ${error.response.status} - ${error.response.data?.error || error.message}`);
      } else if (error.request) {
        console.error("Request error:", error.request);
        setError("Erreur de connexion au serveur. Vérifiez que le backend est en cours d'exécution.");
      } else {
        setError(error.message || "Une erreur est survenue lors de l'enregistrement du formulaire.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Document de Contrôle SMD | Factory Quality Control"
        description="Formulaire de document de contrôle qualité SMD"
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 mb-2">
          📋 Document de Contrôle SMD
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          Vérification de la conformité des documents et processus SMD
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center">
            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-red-800 dark:text-red-200">{error}</span>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" />
            <span className="text-green-800 dark:text-green-200">
              Document enregistré avec succès !
            </span>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-white/[0.03] rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
          <p>Les champs marqués d'un <span className="text-red-500">*</span> sont obligatoires.</p>
        </div>
        <form onSubmit={handleSubmit}>
          {/* Basic Information Section */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              Informations de base
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date du Contrôle <span className="text-red-500">*</span>
                </label>
                <InputField
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleInputChange("date", e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Contrôleur <span className="text-red-500">*</span>
                </label>
                <InputField
                  type="text"
                  value={formData.controller}
                  onChange={(e) => handleInputChange("controller", e.target.value)}
                  placeholder="Nom du contrôleur"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Ligne <span className="text-red-500">*</span>
                </label>
                <Select
                  defaultValue={formData.line}
                  onChange={(value) => handleInputChange("line", value)}
                  options={[
                    { value: "1", label: "Ligne 1" },
                    { value: "2", label: "Ligne 2" },
                    { value: "3", label: "Ligne 3" },
                    { value: "4", label: "Ligne 4" },
                    { value: "5", label: "Ligne 5" },
                    { value: "6", label: "Ligne 6" },
                  ]}
                  placeholder="Sélectionner une ligne"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Code Carte <span className="text-red-500">*</span>
                </label>
                <InputField
                  type="text"
                  value={formData.cardCode}
                  onChange={(e) => handleInputChange("cardCode", e.target.value)}
                  placeholder="Ex: 48340-01"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Référence Lot <span className="text-red-500">*</span>
                </label>
                <InputField
                  type="text"
                  value={formData.lot}
                  onChange={(e) => handleInputChange("lot", e.target.value)}
                  placeholder="Ex: LOT-2023-001"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Poste <span className="text-red-500">*</span>
                </label>
                <Select
                  defaultValue={formData.shift}
                  onChange={(value) => handleInputChange("shift", value)}
                  options={[
                    { value: "1", label: "Poste 1" },
                    { value: "2", label: "Poste 2" },
                    { value: "3", label: "Poste 3" },
                  ]}
                  placeholder="Sélectionner un poste"
                  required
                />
              </div>
            </div>
          </div>

          
          {/* Document Conformity Section */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              Vérification de la conformité des documents
            </h2>
            
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Approligne <span className="text-red-500">*</span>
                </label>
                <div className="flex space-x-4">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="approligneOK"
                      name="approligneStatus"
                      checked={formData.approligneStatus === "OK"}
                      onChange={() => handleInputChange("approligneStatus", "OK")}
                      className="h-4 w-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                    />
                    <label
                      htmlFor="approligneOK"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      OK
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="approligneNA"
                      name="approligneStatus"
                      checked={formData.approligneStatus === "NA"}
                      onChange={() => handleInputChange("approligneStatus", "NA")}
                      className="h-4 w-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                    />
                    <label
                      htmlFor="approligneNA"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      NA
                    </label>
                  </div>
                </div>
              </div>
              <InputField
                type="text"
                value={formData.approligne}
                onChange={(e) => handleInputChange("approligne", e.target.value)}
                placeholder="Approligne"
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="for30r"
                  checked={formData.for30r}
                  onChange={(e) => handleCheckboxChange("for30r", e.target.checked)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                />
                <label
                  htmlFor="for30r"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  FOR30R
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="for094"
                  checked={formData.for094}
                  onChange={(e) => handleCheckboxChange("for094", e.target.checked)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                />
                <label
                  htmlFor="for094"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  FOR094
                </label>
              </div>
            </div>
          </div>
          
          {/* Conducteur Section */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              Conducteur
            </h2>
            
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Conducteur <span className="text-red-500">*</span>
                </label>
                <div className="flex space-x-4">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="conducteurOK"
                      name="conducteurStatus"
                      checked={formData.conducteurStatus === "OK"}
                      onChange={() => handleInputChange("conducteurStatus", "OK")}
                      className="h-4 w-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                    />
                    <label
                      htmlFor="conducteurOK"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      OK
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="conducteurNA"
                      name="conducteurStatus"
                      checked={formData.conducteurStatus === "NA"}
                      onChange={() => handleInputChange("conducteurStatus", "NA")}
                      className="h-4 w-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                    />
                    <label
                      htmlFor="conducteurNA"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      NA
                    </label>
                  </div>
                </div>
              </div>
              <InputField
                type="text"
                value={formData.conducteur}
                onChange={(e) => handleInputChange("conducteur", e.target.value)}
                placeholder="Nom du conducteur"
                required
              />
            </div>
          </div>
          
          {/* Machines Section */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              Machines {formData.line ? `de la Ligne ${formData.line}` : ""}
            </h2>
            
            {!formData.line ? (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" />
                  <span className="text-blue-800 dark:text-blue-200">
                    Veuillez sélectionner une ligne pour afficher les machines correspondantes
                  </span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {lineMachinesList.map((machine) => (
                  <div key={machine} className="flex items-center">
                    <input
                      type="checkbox"
                      id={`machine-${machine}`}
                      checked={formData[`machine${machine}` as keyof typeof formData] as boolean || false}
                      onChange={(e) => handleCheckboxChange(`machine${machine}`, e.target.checked)}
                      className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                    />
                    <label
                      htmlFor={`machine-${machine}`}
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      {machine}
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Four Section */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              Four
            </h2>
            
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Nom du Four <span className="text-red-500">*</span>
                </label>
                <div className="flex space-x-4">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="fourOK"
                      name="fourStatus"
                      checked={formData.fourStatus === "OK"}
                      onChange={() => handleInputChange("fourStatus", "OK")}
                      className="h-4 w-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                    />
                    <label
                      htmlFor="fourOK"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      OK
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="fourNA"
                      name="fourStatus"
                      checked={formData.fourStatus === "NA"}
                      onChange={() => handleInputChange("fourStatus", "NA")}
                      className="h-4 w-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                    />
                    <label
                      htmlFor="fourNA"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      NA
                    </label>
                  </div>
                </div>
              </div>
              <InputField
                type="text"
                value={formData.fourName}
                onChange={(e) => handleInputChange("fourName", e.target.value)}
                placeholder="Nom ou référence du four"
                required
              />
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="thermalProfile"
                checked={formData.thermalProfile}
                onChange={(e) => handleCheckboxChange("thermalProfile", e.target.checked)}
                className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
              />
              <label
                htmlFor="thermalProfile"
                className="ml-2 text-sm text-gray-700 dark:text-gray-300"
              >
                Profil thermique
              </label>
            </div>
          </div>
          
          {/* AOI Section */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              AOI
            </h2>
            
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Nom de l'AOI <span className="text-red-500">*</span>
                </label>
                <div className="flex space-x-4">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="aoiOK"
                      name="aoiStatus"
                      checked={formData.aoiStatus === "OK"}
                      onChange={() => handleInputChange("aoiStatus", "OK")}
                      className="h-4 w-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                    />
                    <label
                      htmlFor="aoiOK"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      OK
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="aoiNA"
                      name="aoiStatus"
                      checked={formData.aoiStatus === "NA"}
                      onChange={() => handleInputChange("aoiStatus", "NA")}
                      className="h-4 w-4 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                    />
                    <label
                      htmlFor="aoiNA"
                      className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                    >
                      NA
                    </label>
                  </div>
                </div>
              </div>
              <InputField
                type="text"
                value={formData.aoiName}
                onChange={(e) => handleInputChange("aoiName", e.target.value)}
                placeholder="Nom ou référence de l'AOI"
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="for252"
                  checked={formData.for252}
                  onChange={(e) => handleCheckboxChange("for252", e.target.checked)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                />
                <label
                  htmlFor="for252"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  FOR252
                </label>
              </div>
            </div>
            
            <div className="mt-4 flex items-center">
              <input
                type="checkbox"
                id="chariotNumber"
                checked={formData.chariotNumber}
                onChange={(e) => handleCheckboxChange("chariotNumber", e.target.checked)}
                className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
              />
              <label
                htmlFor="chariotNumber"
                className="ml-2 text-sm text-gray-700 dark:text-gray-300"
              >
                Numéro de chariot
              </label>
            </div>
            
            <div className="mt-4 flex items-center">
              <input
                type="checkbox"
                id="chariotPartsIdentified"
                checked={formData.chariotPartsIdentified}
                onChange={(e) => handleCheckboxChange("chariotPartsIdentified", e.target.checked)}
                className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
              />
              <label
                htmlFor="chariotPartsIdentified"
                className="ml-2 text-sm text-gray-700 dark:text-gray-300"
              >
                Identification des 3 parties du chariot
              </label>
            </div>
          </div>
          
          {/* 5S Section */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              ETAT 5S DE LIGNE
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="trier"
                  checked={formData.trier}
                  onChange={(e) => handleCheckboxChange("trier", e.target.checked)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                />
                <label
                  htmlFor="trier"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Trier
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="nettoyer"
                  checked={formData.nettoyer}
                  onChange={(e) => handleCheckboxChange("nettoyer", e.target.checked)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                />
                <label
                  htmlFor="nettoyer"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Nettoyer
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="standardiser"
                  checked={formData.standardiser}
                  onChange={(e) => handleCheckboxChange("standardiser", e.target.checked)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                />
                <label
                  htmlFor="standardiser"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Standardiser
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="ranger"
                  checked={formData.ranger}
                  onChange={(e) => handleCheckboxChange("ranger", e.target.checked)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                />
                <label
                  htmlFor="ranger"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Ranger
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="suivre"
                  checked={formData.suivre}
                  onChange={(e) => handleCheckboxChange("suivre", e.target.checked)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                />
                <label
                  htmlFor="suivre"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Suivre
                </label>
              </div>
            </div>
          </div>
          
          {/* Line Problems Section */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              Problèmes Ligne
            </h2>
            
            <div className="flex items-center space-x-6 mb-4">
              <div className="flex items-center">
                <input
                  type="radio"
                  id="hasProblemsYes"
                  name="hasProblems"
                  checked={formData.hasProblems === true}
                  onChange={() => handleInputChange("hasProblems", true)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                />
                <label
                  htmlFor="hasProblemsYes"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Oui
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="radio"
                  id="hasProblemsNo"
                  name="hasProblems"
                  checked={formData.hasProblems === false}
                  onChange={() => handleInputChange("hasProblems", false)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                />
                <label
                  htmlFor="hasProblemsNo"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Non
                </label>
              </div>
            </div>
            
            {formData.hasProblems && (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description des problèmes <span className="text-red-500">*</span>
                  </label>
                  <TextArea
                    value={formData.lineProblems}
                    onChange={(value) => handleInputChange("lineProblems", value)}
                    placeholder="Décrire les problèmes identifiés sur la ligne..."
                    rows={4}
                    required={formData.hasProblems}
                  />
                </div>
                
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Machines avec problèmes
                  </label>
                  
                  {!formData.line ? (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <div className="flex items-center">
                        <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" />
                        <span className="text-blue-800 dark:text-blue-200">
                          Veuillez sélectionner une ligne pour afficher les machines correspondantes
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {lineMachinesList.map((machine) => (
                        <div key={`problem-${machine}`} className="flex items-center">
                          <input
                            type="checkbox"
                            id={`problem-${machine}`}
                            checked={formData.problemMachines[machine] || false}
                            onChange={(e) => {
                              const newProblemMachines = { ...formData.problemMachines };
                              newProblemMachines[machine] = e.target.checked;
                              setFormData(prev => ({
                                ...prev,
                                problemMachines: newProblemMachines
                              }));
                            }}
                            className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                          />
                          <label
                            htmlFor={`problem-${machine}`}
                            className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                          >
                            {machine}
                          </label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Notes Section */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Notes
            </label>
            <TextArea
              value={formData.notes}
              onChange={(value) => handleInputChange("notes", value)}
              placeholder="Observations, remarques, problèmes identifiés..."
              rows={4}
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={loading}
              className="px-6 py-3"
            >
              {loading ? (
                <>
                  <Clock className="w-5 h-5 mr-2 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  Enregistrer le document
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
