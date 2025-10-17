import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare, Save, AlertCircle, CheckCircle, Upload, User, FileText, Download } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Input from "../../components/form/input/InputField";
import TextArea from "../../components/form/input/TextArea";
import Label from "../../components/form/Label";
import Select from "../../components/form/Select";
import { factoryAPI } from "../../services/api";

interface AvisData {
  controller: string;
  userId: string;
  userName: string;
  notes: string;
  file?: File;
}

interface User {
  id: string;
  nom: string;
  prenom: string;
  role: string;
}

export default function AvisPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<AvisData>({
    controller: "",
    userId: "",
    userName: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>("");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await factoryAPI.getUsers();
      if (response.success) {
        setUsers(response.data || []);
      }
    } catch (error) {
      console.error("Error loading users:", error);
    }
  };

  const userOptions = [
    { value: "", label: "Sélectionner un utilisateur" },
    ...users.map(user => ({
      value: user.id,
      label: `${user.nom} ${user.prenom} (${user.role})`
    }))
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Auto-fill userName when user is selected
    if (field === 'userId' && value) {
      const selectedUser = users.find(user => user.id === value);
      if (selectedUser) {
        setFormData(prev => ({
          ...prev,
          userName: `${selectedUser.nom} ${selectedUser.prenom}`
        }));
      }
    }

    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        setError("Type de fichier non supporté. Seuls les PDF et images sont autorisés.");
        return;
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError("Le fichier est trop volumineux. Taille maximale: 10MB.");
        return;
      }

      setSelectedFile(file);
      setError("");

      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setFilePreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreview("");
      }
    }
  };

  const validateForm = () => {
    const requiredFields = ['controller', 'userName'];

    for (const field of requiredFields) {
      if (!formData[field as keyof AvisData]) {
        return `Le champ ${field} est requis`;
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
      // Create FormData for file upload
      const submitData = new FormData();
      submitData.append('controller', formData.controller);
      submitData.append('userName', formData.userName);
      if (formData.userId) {
        submitData.append('userId', formData.userId);
      }
      if (formData.notes) {
        submitData.append('notes', formData.notes);
      }
      if (selectedFile) {
        submitData.append('file', selectedFile);
      }

      const response = await factoryAPI.createAvis(submitData);
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to save avis record');
      }
      
      setSuccess(true);
      
      // Reset form after success
      setTimeout(() => {
        setSuccess(false);
        setFormData({
          controller: "",
          userId: "",
          userName: "",
          notes: "",
        });
        setSelectedFile(null);
        setFilePreview("");
        // Reset file input
        const fileInput = document.getElementById('file-upload') as HTMLInputElement;
        if (fileInput) {
          fileInput.value = '';
        }
      }, 3000);
      
    } catch (error) {
      console.error("Error submitting avis data:", error);
      
      // Show more specific error messages
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Une erreur est survenue lors de l'enregistrement de l'avis.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Avis | Dashboard Qualité"
        description="Formulaire d'avis avec téléchargement de fichiers"
      />
      
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
              Avis
            </h1>
          </div>
          <Button
            onClick={() => navigate('/avis-history')}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          >
            <FileText className="w-4 h-4" />
            Voir l'Historique
          </Button>
        </div>
        <p className="text-gray-500 dark:text-gray-400">
          Enregistrement d'avis avec possibilité de télécharger des fichiers PDF ou images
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
            Avis enregistré avec succès !
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Informations Générales
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="controller">Contrôleur *</Label>
              <Input
                id="controller"
                value={formData.controller}
                onChange={(e) => handleInputChange('controller', e.target.value)}
                placeholder="Nom du contrôleur"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="userId">Utilisateur</Label>
              <Select
                value={formData.userId}
                onChange={(value) => handleInputChange('userId', value)}
                options={userOptions}
                placeholder="Sélectionner un utilisateur"
              />
            </div>
            
            <div className="md:col-span-2">
              <Label htmlFor="userName">Nom Utilisateur *</Label>
              <Input
                id="userName"
                value={formData.userName}
                onChange={(e) => handleInputChange('userName', e.target.value)}
                placeholder="Nom de l'utilisateur"
                required
              />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Ce champ se remplit automatiquement lors de la sélection d'un utilisateur, mais peut être modifié manuellement.
              </p>
            </div>
          </div>
        </div>

        {/* File Upload Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-green-600 dark:text-green-400" />
            Téléchargement de Fichier
          </h2>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="file-upload">Fichier (PDF ou Image)</Label>
              <input
                id="file-upload"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.gif"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 dark:text-gray-400
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-lg file:border-0
                  file:text-sm file:font-semibold
                  file:bg-blue-50 file:text-blue-700
                  hover:file:bg-blue-100
                  dark:file:bg-blue-900/20 dark:file:text-blue-300
                  dark:hover:file:bg-blue-900/40"
              />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Formats acceptés: PDF, JPG, PNG, GIF. Taille maximale: 10MB
              </p>
            </div>

            {selectedFile && (
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    {selectedFile.type.startsWith('image/') ? (
                      <img
                        src={filePreview}
                        alt="Preview"
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                        <FileText className="w-8 h-8 text-red-600 dark:text-red-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setFilePreview("");
                      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
                      if (fileInput) {
                        fileInput.value = '';
                      }
                    }}
                    className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  >
                    Supprimer
                  </Button>
                </div>
              </div>
            )}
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
              placeholder="Notes et observations concernant l'avis..."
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
                Enregistrer l'Avis
              </>
            )}
          </Button>
        </div>
      </form>
    </>
  );
}


