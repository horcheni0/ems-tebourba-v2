import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Thermometer, Save, AlertCircle, CheckCircle, Clock, Droplets, History } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import TextArea from "../../components/form/input/TextArea";
import Label from "../../components/form/Label";
import Select from "../../components/form/Select";
import { factoryAPI } from "../../services/api";
 
interface TemperatureData {
  // Basic information
  controller: string;
  zone: string;
  measurementDate: string;
  hour: string;
  
  // Temperature measurements for 5 zones
  zone1Temp: string;
  zone2Temp: string;
  zone3Temp: string;
  zone4Temp: string;
  zone5Temp: string;
  
  // Temperature observations
  temperatureObservations: string;
  
  // Humidity measurements for 5 zones
  zone1Humidity: string;
  zone2Humidity: string;
  zone3Humidity: string;
  zone4Humidity: string;
  zone5Humidity: string;
  
  // Humidity observations
  humidityObservations: string;
}

export default function TemperaturePage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<TemperatureData>({
    // Basic information
    controller: "",
    zone: "",
    measurementDate: new Date().toISOString().split("T")[0],
    hour: new Date().toLocaleTimeString("fr-FR", { 
      hour: '2-digit', 
      minute: '2-digit' 
    }),
    
    // Temperature measurements for 5 zones
    zone1Temp: "",
    zone2Temp: "",
    zone3Temp: "",
    zone4Temp: "",
    zone5Temp: "",
    
    // Temperature observations
    temperatureObservations: "",
    
    // Humidity measurements for 5 zones
    zone1Humidity: "",
    zone2Humidity: "",
    zone3Humidity: "",
    zone4Humidity: "",
    zone5Humidity: "",
    
    // Humidity observations
    humidityObservations: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Zone options for calculation
  const zoneOptions = [
    { value: "", label: "Sélectionner une zone" },
    { value: "SMD", label: "Zone SMD" },
    { value: "MAGAZA", label: "Zone MAGAZA" },
  ];


  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  const validateForm = () => {
    const requiredFields = [
      'controller', 'zone', 'measurementDate', 'hour'
    ];

    for (const field of requiredFields) {
      if (!formData[field as keyof TemperatureData]) {
        return `Le champ ${field} est requis`;
      }
    }

    // Validate temperature values are numeric and within acceptable range
    const tempFields = [
      'zone1Temp', 'zone2Temp', 'zone3Temp', 'zone4Temp', 'zone5Temp'
    ];

    for (const field of tempFields) {
      const value = formData[field as keyof TemperatureData] as string;
      if (value) {
        const numValue = Number(value);
        if (isNaN(numValue)) {
          return `La température ${field} doit être un nombre valide (ex: 22.4, 23.7)`;
        }
        // Temperature should be within 22°C ± 3°C (19-25°C)
        if (numValue < 19 || numValue > 25) {
          return `La température ${field} doit être entre 19°C et 25°C (22°C ± 3°C)`;
        }
      }
    }

    // Validate humidity values are numeric and within acceptable range
    const humidityFields = [
      'zone1Humidity', 'zone2Humidity', 'zone3Humidity', 'zone4Humidity', 'zone5Humidity'
    ];

    for (const field of humidityFields) {
      const value = formData[field as keyof TemperatureData] as string;
      if (value) {
        const numValue = Number(value);
        if (isNaN(numValue)) {
          return `L'humidité ${field} doit être un nombre valide (ex: 55.2, 48.7)`;
        }
        // Humidity should be within 55% ± 10% (45-65%)
        if (numValue < 45 || numValue > 65) {
          return `L'humidité ${field} doit être entre 45% et 65% (55% ± 10%)`;
        }
      }
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    // Validate form
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      setLoading(false);
      return;
    }

    try {
      // Submit to database
      const response = await factoryAPI.createTemperatureControl(formData);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to save temperature data');
      }
      
      setSuccess(true);
      
      // Reset form after success
      setTimeout(() => {
        setSuccess(false);
        // Reset form but keep basic info
        setFormData(prev => ({
          ...prev,
          zone1Temp: "",
          zone2Temp: "",
          zone3Temp: "",
          zone4Temp: "",
          zone5Temp: "",
          zone1Humidity: "",
          zone2Humidity: "",
          zone3Humidity: "",
          zone4Humidity: "",
          zone5Humidity: "",
          temperatureObservations: "",
          humidityObservations: "",
          hour: new Date().toLocaleTimeString("fr-FR", { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
        }));
      }, 3000);
      
    } catch (error) {
      console.error("Error submitting temperature data:", error);
      setError("Une erreur est survenue lors de l'enregistrement des données de température et humidité.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Contrôle Température | Dashboard Qualité"
        description="Formulaire de contrôle et suivi des températures de production"
      />
      
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Thermometer className="w-8 h-8 text-orange-600 dark:text-orange-400" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
              Contrôle de Températures
            </h1>
          </div>
          <Button
            onClick={() => navigate('/temperature-history')}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          >
            <History className="w-4 h-4" />
            Voir l'Historique
          </Button>
        </div>
        <p className="text-gray-500 dark:text-gray-400">
          Vérification de température et humidité du département SMD - 5 zones sous citées
        </p>
        <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">
            📋 Note: La vérification de température et humidité du département SMD s'effectue chaque jour dans les 5 zones sous citées
          </p>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
            💡 Exemples de valeurs: Température 22.4°C, 23.7°C | Humidité 55.2%, 48.7%
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          <span className="text-red-700 dark:text-red-300">{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
          <span className="text-green-700 dark:text-green-300">
            Données de température et humidité enregistrées avec succès !
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Informations Générales
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="controller">Nom Contrôleur *</Label>
              <Input
                id="controller"
                value={formData.controller}
                onChange={(e) => handleInputChange('controller', e.target.value)}
                placeholder="Nom du contrôleur"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="zone">Zone *</Label>
              <Select
                value={formData.zone}
                onChange={(value) => handleInputChange('zone', value)}
                options={zoneOptions}
                placeholder="Sélectionner une zone"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="measurementDate">Date Relevé *</Label>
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
            
            <div>
              <Label htmlFor="hour">Heure *</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <Input
                  id="hour"
                  type="time"
                  value={formData.hour}
                  onChange={(e) => handleInputChange('hour', e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Temperature Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            Température
          </h2>
          
          {/* Temperature Guidelines */}
          <div className="mb-4 p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
            <p className="text-sm text-orange-700 dark:text-orange-300 font-medium">
              🌡️ Consignes: 22°C ± 3°C (Plage acceptable: 19°C - 25°C)
            </p>
            <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
              💡 Vous pouvez saisir des valeurs décimales (ex: 22.4, 23.7, 19.2)
            </p>
          </div>
          
          {/* Temperature Measurements for 5 zones */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {[1, 2, 3, 4, 5].map((zone) => (
              <div key={zone}>
                <Label htmlFor={`zone${zone}Temp`}>Zone {zone} Relevée</Label>
                <Input
                  id={`zone${zone}Temp`}
                  type="number"
                  value={formData[`zone${zone}Temp` as keyof TemperatureData] as string}
                  onChange={(e) => handleInputChange(`zone${zone}Temp`, e.target.value)}
                  placeholder="22.4"
                  step="0.1"
                  min="0"
                  max="50"
                  hint="Saisissez la température en °C (ex: 22.4)"
                />
              </div>
            ))}
          </div>
          
          {/* Temperature Observations */}
          <div>
            <Label htmlFor="temperatureObservations">Observations</Label>
            <TextArea
              value={formData.temperatureObservations}
              onChange={(value) => handleInputChange('temperatureObservations', value)}
              placeholder="Observations concernant les températures..."
              rows={3}
            />
          </div>
        </div>

        {/* Humidity Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Droplets className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Humidité
          </h2>
          
          {/* Humidity Guidelines */}
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">
              💧 Consignes: 55% ± 10% (Plage acceptable: 45% - 65%)
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              💡 Vous pouvez saisir des valeurs décimales (ex: 55.2, 48.7, 62.3)
            </p>
          </div>
          
          {/* Humidity Measurements for 5 zones */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
            {[1, 2, 3, 4, 5].map((zone) => (
              <div key={zone}>
                <Label htmlFor={`zone${zone}Humidity`}>Zone {zone} Relevée</Label>
                <Input
                  id={`zone${zone}Humidity`}
                  type="number"
                  value={formData[`zone${zone}Humidity` as keyof TemperatureData] as string}
                  onChange={(e) => handleInputChange(`zone${zone}Humidity`, e.target.value)}
                  placeholder="55.2"
                  step="0.1"
                  min="0"
                  max="100"
                  hint="Saisissez l'humidité en % (ex: 55.2)"
                />
              </div>
            ))}
          </div>
          
          {/* Humidity Observations */}
          <div>
            <Label htmlFor="humidityObservations">Observations</Label>
            <TextArea
              value={formData.humidityObservations}
              onChange={(value) => handleInputChange('humidityObservations', value)}
              placeholder="Observations concernant l'humidité..."
              rows={3}
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Enregistrement...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Enregistrer les Données
              </>
            )}
          </Button>
        </div>
      </form>
    </>
  );
}

