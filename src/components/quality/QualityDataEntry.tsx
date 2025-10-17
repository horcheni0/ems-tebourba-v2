import React, { useState } from "react";
import Button from "../ui/button/Button";
import InputField from "../form/input/InputField";
import Select from "../form/Select";
import TextArea from "../form/input/TextArea";
import { useNavigate } from "react-router-dom";
import { AlertTriangle } from "lucide-react";

export default function QualityDataEntry() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    department: "",
    date: "",
    time: "",
    operator: "",
    machine: "",
    line: "",
    productCode: "",
    lotNumber: "",
    shift: "",
    totalProduced: "",
    totalRejected: "",
    defectType: "",
    documentCode: "",
    complianceStatus: "",
    remarks: "",
    inspectionType: "",
    actionTaken: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const departments = [
    { value: "smd", label: "SMD (Surface-Mount Device)" },
    { value: "pth", label: "PTH (Plated Through Hole)" },
  ];

  const smdMachines = [
    "MPM", "MSR", "PANA", "PHY", "GSM", "SUMSUNG", "FOUR", "AOI"
  ];

  const pthMachines = [
    "Séquenceur", "Axial1", "Axial2", "Axial Séquence", "Radial1", "Radial2", "Radial3"
  ];

  const documentCodes = {
    smd: ["FOR308", "FOR094", "FOR149", "FOR135", "FOR075", "FOR024", "FOR228", "FOR252"],
    pth: ["FOR032", "FOR031", "FOR086", "FOR078", "FOR076", "FOR077", "FOR225", "FOR226", "FOR227"]
  };

  const complianceOptions = [
    { value: "ok", label: "OK ✓" },
    { value: "na", label: "NA (Non Applicable)" },
    { value: "nok", label: "NOK ✗" },
  ];

  const inspectionTypes = [
    { value: "visual", label: "Inspection Visuelle" },
    { value: "functional", label: "Test Fonctionnel" },
    { value: "dimensional", label: "Contrôle Dimensionnel" },
    { value: "electrical", label: "Test Électrique" },
    { value: "xray", label: "Inspection Rayons X" },
  ];

  const shiftOptions = [
    { value: "1", label: "Poste 1 (Matin)" },
    { value: "2", label: "Poste 2 (Après-midi)" },
    { value: "3", label: "Poste 3 (Nuit)" },
  ];

  const lineOptions = [
    { value: "1", label: "Ligne 1" },
    { value: "2", label: "Ligne 2" },
    { value: "3", label: "Ligne 3" },
    { value: "4", label: "Ligne 4" },
    { value: "5", label: "Ligne 5" },
    { value: "6", label: "Ligne 6" },
  ];

  const actionOptions = [
    { value: "rework", label: "Retravail" },
    { value: "scrap", label: "Mise au rebut" },
    { value: "repair", label: "Réparation" },
    { value: "monitor", label: "Surveillance" },
    { value: "none", label: "Aucune action requise" },
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setErrorMessage(""); // Clear error when user makes changes
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    
    try {
      // Validate required fields
      if (!formData.department) {
        throw new Error("Veuillez sélectionner un département");
      }
      if (!formData.date) {
        throw new Error("Veuillez saisir une date");
      }
      if (!formData.time) {
        throw new Error("Veuillez saisir une heure");
      }
      if (!formData.operator) {
        throw new Error("Veuillez saisir le nom de l'opérateur");
      }
      if (!formData.machine) {
        throw new Error("Veuillez sélectionner une machine");
      }
      if (!formData.line) {
        throw new Error("Veuillez sélectionner une ligne");
      }
      
      // Here you would send data to your MySQL database
      console.log("Quality data submitted:", formData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Show success message
      setShowSuccess(true);
      
      // Reset form
      setFormData({
        department: "",
        date: "",
        time: "",
        operator: "",
        machine: "",
        line: "",
        productCode: "",
        lotNumber: "",
        shift: "",
        totalProduced: "",
        totalRejected: "",
        defectType: "",
        documentCode: "",
        complianceStatus: "",
        remarks: "",
        inspectionType: "",
        actionTaken: "",
      });
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate("/");
      }, 2000);
      
    } catch (error: any) {
      console.error("Error submitting data:", error);
      setErrorMessage(error.message || "Une erreur est survenue lors de l'enregistrement des données");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMachines = () => {
    return formData.department === "smd" ? smdMachines : pthMachines;
  };

  const getDocumentCodes = () => {
    return formData.department ? documentCodes[formData.department as keyof typeof documentCodes] : [];
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">
          Saisie des Données de Qualité
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Enregistrement des contrôles qualité SMD et PTH
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-red-800 dark:text-red-200">{errorMessage}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Department Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Département <span className="text-red-500">*</span>
            </label>
            <Select
              defaultValue={formData.department}
              onChange={(value) => handleInputChange("department", value)}
              options={departments}
              placeholder="Sélectionner un département"
              required
            />
          </div>

          {/* Line */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ligne <span className="text-red-500">*</span>
            </label>
            <Select
              defaultValue={formData.line}
              onChange={(value) => handleInputChange("line", value)}
              options={lineOptions}
              placeholder="Sélectionner une ligne"
              required
            />
          </div>

          {/* Shift */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Poste <span className="text-red-500">*</span>
            </label>
            <Select
              defaultValue={formData.shift}
              onChange={(value) => handleInputChange("shift", value)}
              options={shiftOptions}
              placeholder="Sélectionner un poste"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Date <span className="text-red-500">*</span>
            </label>
            <InputField
              type="date"
              value={formData.date}
              onChange={(e) => handleInputChange("date", e.target.value)}
              required
            />
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Heure <span className="text-red-500">*</span>
            </label>
            <InputField
              type="time"
              value={formData.time}
              onChange={(e) => handleInputChange("time", e.target.value)}
              required
            />
          </div>

          {/* Operator */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Opérateur <span className="text-red-500">*</span>
            </label>
            <InputField
              type="text"
              value={formData.operator}
              onChange={(e) => handleInputChange("operator", e.target.value)}
              placeholder="Nom de l'opérateur"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Product Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Code Produit
            </label>
            <InputField
              type="text"
              value={formData.productCode}
              onChange={(e) => handleInputChange("productCode", e.target.value)}
              placeholder="Ex: 48340-01"
            />
          </div>

          {/* Lot Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Numéro de Lot
            </label>
            <InputField
              type="text"
              value={formData.lotNumber}
              onChange={(e) => handleInputChange("lotNumber", e.target.value)}
              placeholder="Ex: LOT-2023-001"
            />
          </div>

          {/* Machine */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Machine/Processus <span className="text-red-500">*</span>
            </label>
            <Select
              defaultValue={formData.machine}
              onChange={(value) => handleInputChange("machine", value)}
              options={getMachines().map(machine => ({ value: machine, label: machine }))}
              placeholder="Sélectionner une machine"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Document Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Code Document
            </label>
            <Select
              defaultValue={formData.documentCode}
              onChange={(value) => handleInputChange("documentCode", value)}
              options={getDocumentCodes().map(code => ({ value: code, label: code }))}
              placeholder="Sélectionner un code document"
            />
          </div>

          {/* Inspection Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type d'Inspection
            </label>
            <Select
              defaultValue={formData.inspectionType}
              onChange={(value) => handleInputChange("inspectionType", value)}
              options={inspectionTypes}
              placeholder="Sélectionner un type d'inspection"
            />
          </div>

          {/* Action Taken */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Action Prise
            </label>
            <Select
              defaultValue={formData.actionTaken}
              onChange={(value) => handleInputChange("actionTaken", value)}
              options={actionOptions}
              placeholder="Sélectionner une action"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Total Produced */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Total Produit
            </label>
            <InputField
              type="number"
              value={formData.totalProduced}
              onChange={(e) => handleInputChange("totalProduced", e.target.value)}
              placeholder="Nombre total produit"
              min="0"
            />
          </div>

          {/* Total Rejected */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Total Rejeté
            </label>
            <InputField
              type="number"
              value={formData.totalRejected}
              onChange={(e) => handleInputChange("totalRejected", e.target.value)}
              placeholder="Nombre total rejeté"
              min="0"
            />
          </div>

          {/* Compliance Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Statut de Conformité
            </label>
            <Select
              defaultValue={formData.complianceStatus}
              onChange={(value) => handleInputChange("complianceStatus", value)}
              options={complianceOptions}
              placeholder="Sélectionner le statut"
            />
          </div>
        </div>

        {/* Defect Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Type de Défaut
          </label>
          <InputField
            type="text"
            value={formData.defectType}
            onChange={(e) => handleInputChange("defectType", e.target.value)}
            placeholder="Description du type de défaut"
          />
        </div>

        {/* Remarks */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Remarques
          </label>
          <TextArea
            value={formData.remarks}
            onChange={(value) => handleInputChange("remarks", value)}
            placeholder="Observations supplémentaires..."
            rows={3}
          />
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">
                  ✅ Données enregistrées avec succès!
                </p>
                <p className="text-sm text-green-700">
                  Redirection vers le dashboard dans 2 secondes...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button 
            onClick={() => handleSubmit({} as React.FormEvent)}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Enregistrement..." : "Enregistrer les Données"}
          </Button>
        </div>
      </form>
    </div>
  );
}
