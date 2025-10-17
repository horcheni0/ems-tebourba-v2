import { useState } from "react";
// import { useNavigate } from "react-router-dom"; // Not used
import { FileSpreadsheet, Save, AlertCircle, CheckCircle, Calendar, Package, Users, FileText } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import TextArea from "../../components/form/input/TextArea";
import Label from "../../components/form/Label";
import Select from "../../components/form/Select";
import { factoryAPI } from "../../services/api";

interface ExportData {
  // Date fields
  date: string;
  exportDate: string;
  
  // Client information
  clientCode: string;
  clientName: string;
  
  // Product information
  productCode: string;
  lotNumber: string;
  lotQuantity: string;
  shippedQuantity: string;
  
  // Notes
  notes: string;
}

export default function ExportPage() {
  // const navigate = useNavigate(); // Commented out since not used
  const [formData, setFormData] = useState<ExportData>({
    date: new Date().toISOString().split("T")[0],
    exportDate: new Date().toISOString().split("T")[0],
    clientCode: "",
    clientName: "",
    productCode: "",
    lotNumber: "",
    lotQuantity: "",
    shippedQuantity: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Client options
  const clientOptions = [
    { value: "", label: "Sélectionner un client" },
    { value: "ariston", label: "Ariston" },
    { value: "bertelli", label: "Bertelli" },
    { value: "innotec", label: "Innotec" },
    { value: "avs", label: "AVS" },
    { value: "elmarc_phoenix", label: "Elmarc Phoenix" },
    { value: "ceza", label: "Ceza" },
    { value: "faber", label: "Faber" },
    { value: "elmarc_acus", label: "Elmarc Acus" },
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
      'date', 'exportDate', 'clientCode', 'clientName', 'productCode', 'lotNumber', 'lotQuantity', 'shippedQuantity'
    ];

    for (const field of requiredFields) {
      if (!formData[field as keyof ExportData]) {
        return `Le champ ${field} est requis`;
      }
    }

    // Validate quantities are numeric
    const quantityFields = ['lotQuantity', 'shippedQuantity'];
    for (const field of quantityFields) {
      const value = formData[field as keyof ExportData] as string;
      if (value && isNaN(Number(value))) {
        return `La quantité ${field} doit être un nombre`;
      }
    }

    // Validate shipped quantity doesn't exceed lot quantity
    const lotQty = Number(formData.lotQuantity);
    const shippedQty = Number(formData.shippedQuantity);
    if (shippedQty > lotQty) {
      return "La quantité expédiée ne peut pas dépasser la quantité du lot";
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
      const response = await factoryAPI.createExportPlan(formData);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to save export plan');
      }
      
      setSuccess(true);
      
      // Reset form after success
      setTimeout(() => {
        setSuccess(false);
        setFormData({
          date: new Date().toISOString().split("T")[0],
          exportDate: new Date().toISOString().split("T")[0],
          clientCode: "",
          clientName: "",
          productCode: "",
          lotNumber: "",
          lotQuantity: "",
          shippedQuantity: "",
          notes: "",
        });
      }, 3000);
      
    } catch (error) {
      console.error("Error submitting export data:", error);
      
      // Show more specific error messages
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Une erreur est survenue lors de l'enregistrement du plan d'export.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Plan d'Export | Dashboard Qualité"
        description="Formulaire de plan d'export (VF Service)"
      />
      
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-8 h-8 text-green-600 dark:text-green-400" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
              Plan d'Export (VF Service)
            </h1>
          </div>
        </div>
        <p className="text-gray-500 dark:text-gray-400">
          Gestion des plans d'export pour les services VF
        </p>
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
            Plan d'export enregistré avec succès !
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Date Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Informations de Date
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="exportDate">Date d'Export *</Label>
              <Input
                id="exportDate"
                type="date"
                value={formData.exportDate}
                onChange={(e) => handleInputChange('exportDate', e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        {/* Client Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            Informations Client
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clientCode">Code Client *</Label>
              <Input
                id="clientCode"
                value={formData.clientCode}
                onChange={(e) => handleInputChange('clientCode', e.target.value)}
                placeholder="Code du client"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="clientName">Nom Client *</Label>
              <Select
                value={formData.clientName}
                onChange={(value) => handleInputChange('clientName', value)}
                options={clientOptions}
                placeholder="Sélectionner un client"
                required
              />
            </div>
          </div>
        </div>

        {/* Product Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            Informations Produit
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="productCode">Code Produits *</Label>
              <Input
                id="productCode"
                value={formData.productCode}
                onChange={(e) => handleInputChange('productCode', e.target.value)}
                placeholder="Code du produit"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="lotNumber">N° Lot *</Label>
              <Input
                id="lotNumber"
                value={formData.lotNumber}
                onChange={(e) => handleInputChange('lotNumber', e.target.value)}
                placeholder="Numéro de lot"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="lotQuantity">Quantité Lot *</Label>
              <Input
                id="lotQuantity"
                type="number"
                value={formData.lotQuantity}
                onChange={(e) => handleInputChange('lotQuantity', e.target.value)}
                placeholder="Quantité du lot"
                min="1"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="shippedQuantity">Quantité à Expédier *</Label>
              <Input
                id="shippedQuantity"
                type="number"
                value={formData.shippedQuantity}
                onChange={(e) => handleInputChange('shippedQuantity', e.target.value)}
                placeholder="Quantité à expédier"
                min="1"
                required
              />
            </div>
          </div>
        </div>

        {/* Notes Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            Notes
          </h2>
          
          <div>
            <Label htmlFor="notes">Observations</Label>
            <TextArea
              value={formData.notes}
              onChange={(value) => handleInputChange('notes', value)}
              placeholder="Notes et observations concernant l'export..."
              rows={4}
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
                Enregistrer le Plan d'Export
              </>
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
