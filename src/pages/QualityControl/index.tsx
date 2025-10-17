import { useState } from "react";
import { Save, CheckCircle, XCircle, AlertCircle, Clock } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import InputField from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import TextArea from "../../components/form/input/TextArea";

interface ControlPoint {
  name: string;
  label: string;
  status: "OK" | "NA" | "NOK" | null;
}

export default function QualityControlSMD() {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    shift: "",
    department: "smd",
    controller: "",
    line: "",
    machine: "",
    cardCode: "",
    lot: "",
    operator: "",
    thermalProfile: false,
    chariotNumber: "",
    chariotPartsOk: false,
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

  // Get available machines for the selected line
  const getMachinesForLine = (lineNumber: string) => {
    if (!lineNumber) return [];
    return lineMachines[lineNumber as keyof typeof lineMachines] || [];
  };

  // Generate control points based on the selected line
  const getControlPointsForLine = (lineNumber: string): ControlPoint[] => {
    if (!lineNumber) return [];
    
    const machines = lineMachines[lineNumber as keyof typeof lineMachines] || [];
    return machines.map(machine => ({
      name: `${machine.toLowerCase()}Status`,
      label: machine,
      status: null
    }));
  };

  const [controlPoints, setControlPoints] = useState<ControlPoint[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Update control points when line changes
    if (field === "line") {
      setControlPoints(getControlPointsForLine(value));
      // Reset machine when line changes
      setFormData(prev => ({
        ...prev,
        machine: ""
      }));
    }
  };

  const handleControlPointChange = (name: string, status: "OK" | "NA" | "NOK") => {
    setControlPoints((prev) =>
      prev.map((point) =>
        point.name === name ? { ...point, status } : point
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      // Check if line is selected
      if (!formData.line) {
        setError("Veuillez sélectionner une ligne avant de soumettre le formulaire.");
        return;
      }

      // Convert control points to API format
      const controlPointsData = controlPoints.reduce(
        (acc, point) => ({
          ...acc,
          [point.name]: point.status,
        }),
        {}
      );

      // Prepare data for API
      const apiData = {
        ...formData,
        ...controlPointsData,
      };

      console.log("Form data to submit:", apiData);

      // TODO: Replace with actual API call
      // const response = await fetch("/api/quality/smd", {
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: JSON.stringify(apiData),
      // });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
      
      // Reset form after success
      setTimeout(() => {
        setSuccess(false);
        
        // Reset only status fields, keep date, line, etc.
        setControlPoints(controlPoints.map(point => ({
          ...point,
          status: null
        })));
        
        setFormData(prev => ({
          ...prev,
          notes: "",
          thermalProfile: false,
          chariotNumber: "",
          chariotPartsOk: false,
        }));
      }, 3000);
      
    } catch (error) {
      console.error("Error submitting form:", error);
      setError("Une erreur est survenue lors de l'enregistrement du formulaire.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Contrôle Qualité SMD | Factory Quality Control"
        description="Formulaire de contrôle qualité SMD"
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
              Formulaire enregistré avec succès !
            </span>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-white/[0.03] rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
        <form onSubmit={handleSubmit}>
          {/* Header Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date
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
                Poste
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
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Département
              </label>
              <Select
                defaultValue={formData.department}
                onChange={(value) => handleInputChange("department", value)}
                options={[
                  { value: "smd", label: "SMD (Surface-Mount Device)" },
                  { value: "pth", label: "PTH (Plated Through Hole)" },
                ]}
                placeholder="Sélectionner un département"
                required
              />
            </div>
          </div>

          {/* Controller Section */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contrôleur
            </label>
            <InputField
              type="text"
              value={formData.controller}
              onChange={(e) => handleInputChange("controller", e.target.value)}
              placeholder="Nom du contrôleur"
              required
            />
          </div>

          {/* Department and Line Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Département
              </label>
              <Select
                defaultValue={formData.department}
                onChange={(value) => handleInputChange("department", value)}
                options={[
                  { value: "smd", label: "SMD (Surface-Mount Device)" },
                  { value: "pth", label: "PTH (Plated Through Hole)" },
                ]}
                placeholder="Sélectionner un département"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Ligne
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

          {/* Machine Section */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Machine/Processus
            </label>
            <Select
              defaultValue={formData.machine}
              onChange={(value) => handleInputChange("machine", value)}
              options={[
                { value: "", label: "Sélectionner une machine" },
                ...getMachinesForLine(formData.line).map(machine => ({
                  value: machine,
                  label: machine
                }))
              ]}
              placeholder="Sélectionner une machine"
              disabled={!formData.line}
            />
            {!formData.line && (
              <p className="mt-1 text-sm text-amber-600 dark:text-amber-400">
                Veuillez d'abord sélectionner une ligne
              </p>
            )}
          </div>

          {/* Card and Lot Info Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Code Carte
              </label>
              <InputField
                type="text"
                value={formData.cardCode}
                onChange={(e) => handleInputChange("cardCode", e.target.value)}
                placeholder="Ex: 48340-01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Référence Lot
              </label>
              <InputField
                type="text"
                value={formData.lot}
                onChange={(e) => handleInputChange("lot", e.target.value)}
                placeholder="Ex: LOT-2023-001"
              />
            </div>
          </div>

          {/* Operator Section */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Opérateur
            </label>
            <InputField
              type="text"
              value={formData.operator}
              onChange={(e) => handleInputChange("operator", e.target.value)}
              placeholder="Nom de l'opérateur"
            />
          </div>

          {/* Control Points Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
              Points de contrôle
            </h3>

            {formData.line ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-800/50">
                      <th className="py-3 px-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                        Point à contrôler
                      </th>
                      <th className="py-3 px-4 text-center text-sm font-medium text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                        OK
                      </th>
                      <th className="py-3 px-4 text-center text-sm font-medium text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                        NA
                      </th>
                      <th className="py-3 px-4 text-center text-sm font-medium text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                        NOK
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {controlPoints.map((point) => (
                      <tr key={point.name} className="border-b border-gray-200 dark:border-gray-700">
                        <td className="py-3 px-4 text-sm text-gray-800 dark:text-gray-200">
                          {point.label}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <label className="inline-flex items-center justify-center cursor-pointer">
                            <input
                              type="radio"
                              name={point.name}
                              checked={point.status === "OK"}
                              onChange={() => handleControlPointChange(point.name, "OK")}
                              className="form-radio h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400"
                            />
                          </label>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <label className="inline-flex items-center justify-center cursor-pointer">
                            <input
                              type="radio"
                              name={point.name}
                              checked={point.status === "NA"}
                              onChange={() => handleControlPointChange(point.name, "NA")}
                              className="form-radio h-5 w-5 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-600 focus:ring-gray-500 dark:focus:ring-gray-400"
                            />
                          </label>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <label className="inline-flex items-center justify-center cursor-pointer">
                            <input
                              type="radio"
                              name={point.name}
                              checked={point.status === "NOK"}
                              onChange={() => handleControlPointChange(point.name, "NOK")}
                              className="form-radio h-5 w-5 text-red-600 dark:text-red-400 border-gray-300 dark:border-gray-600 focus:ring-red-500 dark:focus:ring-red-400"
                            />
                          </label>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" />
                  <span className="text-blue-800 dark:text-blue-200">
                    Veuillez sélectionner une ligne pour afficher les points de contrôle correspondants
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Additional Checks Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
                Profil thermique
              </h3>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="thermalProfile"
                  checked={formData.thermalProfile}
                  onChange={(e) => handleInputChange("thermalProfile", e.target.checked)}
                  className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                />
                <label
                  htmlFor="thermalProfile"
                  className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  Profil thermique vérifié
                </label>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
                Chariot
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Numéro de chariot
                  </label>
                  <InputField
                    type="text"
                    value={formData.chariotNumber}
                    onChange={(e) => handleInputChange("chariotNumber", e.target.value)}
                    placeholder="Numéro de chariot"
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="chariotPartsOk"
                    checked={formData.chariotPartsOk}
                    onChange={(e) => handleInputChange("chariotPartsOk", e.target.checked)}
                    className="h-5 w-5 text-blue-600 dark:text-blue-400 border-gray-300 dark:border-gray-600 focus:ring-blue-500 dark:focus:ring-blue-400 rounded"
                  />
                  <label
                    htmlFor="chariotPartsOk"
                    className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                  >
                    Identification des 3 parties du chariot
                  </label>
                </div>
              </div>
            </div>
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
                  Enregistrer le contrôle
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
