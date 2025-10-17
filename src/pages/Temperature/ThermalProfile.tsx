import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText, Settings, ArrowLeft, Save, X } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import Label from "../../components/form/Label";
import { factoryAPI } from "../../services/api";

interface ThermalProfileData {
  controller: string;
  furnace: string;
  measurementDate: string;
  pdfFile: File | null;
  pdfFileName: string;
  pdfFileUrl: string;
}

const furnaceOptions = [
  { value: "", label: "Sélectionner un four" },
  { value: "HELLER", label: "HELLER" },
  { value: "HOTFLOW7-1", label: "HOTFLOW7 (Four 1)" },
  { value: "HOTFLOW7-2", label: "HOTFLOW7 (Four 2)" },
  { value: "EXELSUIS", label: "EXELSUIS" },
  { value: "HOTFLOW7-3", label: "HOT FLOW7 (Four 3)" }
];

export default function ThermalProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState<ThermalProfileData>({
    controller: "",
    furnace: "",
    measurementDate: "",
    pdfFile: null,
    pdfFileName: "",
    pdfFileUrl: ""
  });

  const handleInputChange = (field: keyof ThermalProfileData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check if file is PDF
      if (file.type !== 'application/pdf') {
        setError("Veuillez sélectionner un fichier PDF valide");
        return;
      }
      
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError("Le fichier PDF ne doit pas dépasser 10MB");
        return;
      }

      setFormData(prev => ({
        ...prev,
        pdfFile: file,
        pdfFileName: file.name
      }));
      setError("");
    }
  };

  const removeFile = () => {
    setFormData(prev => ({
      ...prev,
      pdfFile: null,
      pdfFileName: "",
      pdfFileUrl: ""
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.controller.trim()) {
      setError("Le nom du contrôleur est requis");
      return false;
    }
    if (!formData.furnace) {
      setError("La sélection du four est requise");
      return false;
    }
    if (!formData.measurementDate) {
      setError("La date de mesure est requise");
      return false;
    }
    if (!formData.pdfFile) {
      setError("Le fichier PDF est requis");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Create FormData for file upload
      const formDataToSend = new FormData();
      formDataToSend.append('controller', formData.controller);
      formDataToSend.append('furnace', formData.furnace);
      formDataToSend.append('measurementDate', formData.measurementDate);
      if (formData.pdfFile) {
        formDataToSend.append('pdfFile', formData.pdfFile);
      }

      const response = await factoryAPI.createThermalProfile(formDataToSend);
      
      if (response.success) {
        setSuccess("Profil thermique enregistré avec succès");
        // Reset form
        setFormData({
          controller: "",
          furnace: "",
          measurementDate: "",
          pdfFile: null,
          pdfFileName: "",
          pdfFileUrl: ""
        });
        // Reset file input
        const fileInput = document.getElementById('pdfFile') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setError(response.error || "Erreur lors de l'enregistrement du profil thermique");
      }
    } catch (error) {
      console.error('Error saving thermal profile:', error);
      setError("Une erreur est survenue lors de l'enregistrement du profil thermique");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta 
        title="Profil Thermique" 
        description="Gestion et téléchargement des profils thermiques"
      />
      
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour
            </Button>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
              <Settings className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Profil Thermique
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Enregistrement des profils thermiques des fours
              </p>
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              {success}
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              {error}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Informations du Profil Thermique
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contrôleur */}
              <div>
                <Label htmlFor="controller">Contrôleur *</Label>
                <Input
                  id="controller"
                  type="text"
                  value={formData.controller}
                  onChange={(e) => handleInputChange('controller', e.target.value)}
                  placeholder="Nom du contrôleur"
                  required
                />
              </div>

              {/* Four */}
              <div>
                <Label htmlFor="furnace">Four *</Label>
                <Select
                  value={formData.furnace}
                  onChange={(value) => handleInputChange('furnace', value)}
                  options={furnaceOptions}
                  placeholder="Sélectionner un four"
                  required
                />
              </div>

              {/* Date de mesure */}
              <div>
                <Label htmlFor="measurementDate">Date de mesure *</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <Input
                    id="measurementDate"
                    type="date"
                    value={formData.measurementDate}
                    onChange={(e) => handleInputChange('measurementDate', e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              {/* Upload PDF */}
              <div>
                <Label htmlFor="pdfFile">Fichier PDF *</Label>
                <div className="mt-1">
                  <div className="flex items-center gap-4">
                    <label
                      htmlFor="pdfFile"
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      Télécharger PDF
                    </label>
                    <input
                      id="pdfFile"
                      type="file"
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      required
                    />
                    {formData.pdfFileName && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <FileText className="w-4 h-4" />
                        <span className="truncate max-w-48">{formData.pdfFileName}</span>
                        <button
                          type="button"
                          onClick={removeFile}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Formats acceptés: PDF (max 10MB)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              onClick={() => navigate('/thermal-profile-history')}
              className="px-6 py-2 bg-green-600 text-white hover:bg-green-700"
            >
              Voir l'Historique
            </Button>
            <Button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Enregistrer le Profil
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
