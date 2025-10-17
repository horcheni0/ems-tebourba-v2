import { useState, useEffect } from "react";
import Button from "../ui/button/Button";
import InputField from "../form/input/InputField";
import Select from "../form/Select";
import TextArea from "../form/input/TextArea";
import { Plus, Edit, Trash2, UserPlus, Check, X, ChevronLeft } from "lucide-react";
import { factoryAPI } from "../../services/api";

interface User {
  id: string;
  nom: string;
  prenom: string;
  role: "CONDUCTEUR_MACHINE" | "AVANT_FOUR" | "AOI";
  note: number;
  remarques?: string;
  createdAt: string;
  updatedAt: string;
}

const roleOptions = [
  { value: "CONDUCTEUR_MACHINE", label: "Conducteur Machine" },
  { value: "AVANT_FOUR", label: "Avant Four" },
  { value: "AOI", label: "AOI" }
];


export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isServerRunning, setIsServerRunning] = useState(true);

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    role: "CONDUCTEUR_MACHINE" as "CONDUCTEUR_MACHINE" | "AVANT_FOUR" | "AOI",
    note: 0,
    remarques: ""
  });

  // Fetch users on component mount
  useEffect(() => {
    // Test API connection first
    factoryAPI.healthCheck()
      .then(() => {
        setIsServerRunning(true);
        fetchUsers(); // Only fetch users if server is running
      })
      .catch(() => {
        setIsServerRunning(false);
        setErrorMessage("Erreur de connexion à l'API. Vérifiez que le serveur backend est en cours d'exécution.");
      });
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // Use direct fetch to ensure it works
      const response = await fetch('http://localhost:5000/api/users')
        .then(res => res.json())
        .catch(() => {
          return { success: false, error: "Erreur de connexion" };
        });
      
      if (response && response.success) {
        setUsers(response.data || []);
      } else {
        const errorMsg = response?.error || "Erreur lors du chargement des utilisateurs";
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      setErrorMessage("Erreur de connexion au serveur. Vérifiez que le serveur backend est en cours d'exécution.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      nom: "",
      prenom: "",
      role: "CONDUCTEUR_MACHINE",
      note: 0,
      remarques: ""
    });
    setEditingUser(null);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    // Prevent the default form submission behavior
    e.preventDefault();
    
    // Clear previous messages
    setErrorMessage("");
    setSuccessMessage("");

    // Validate form fields
    if (!formData.nom.trim()) {
      setErrorMessage("Le nom est requis");
      return;
    }

    if (!formData.prenom.trim()) {
      setErrorMessage("Le prénom est requis");
      return;
    }

    // Set loading state
    setLoading(true);

    try {
      // Prepare user data
      const userData = {
        nom: formData.nom.trim(),
        prenom: formData.prenom.trim(),
        role: formData.role,
        note: formData.note,
        remarques: formData.remarques.trim()
      };

      let response;
      
      // Handle edit vs create
      if (editingUser) {
        // Use direct fetch to ensure it works
        response = await fetch(`http://localhost:5000/api/users/${editingUser.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData)
        }).then(res => res.json());
      } else {
        // Use direct fetch to ensure it works
        response = await fetch('http://localhost:5000/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData)
        }).then(res => res.json());
      }

      // Handle response
      if (response && response.success) {
        setSuccessMessage(editingUser ? "Utilisateur modifié avec succès" : "Utilisateur ajouté avec succès");
        await fetchUsers(); // Refresh the user list
        setShowForm(false); // Hide the form
        resetForm(); // Reset form data
      } else {
        const errorMsg = response?.error || (editingUser ? "Erreur lors de la modification" : "Erreur lors de l'ajout");
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      setErrorMessage("Erreur de connexion au serveur. Vérifiez que le serveur backend est en cours d'exécution.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      nom: user.nom,
      prenom: user.prenom,
      role: user.role,
      note: user.note,
      remarques: user.remarques || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (userId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      return;
    }

    try {
      setLoading(true);
      
      // Use direct fetch to ensure it works
      const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
        method: 'DELETE'
      }).then(res => res.json());
      
      if (response && response.success) {
        setSuccessMessage("Utilisateur supprimé avec succès");
        await fetchUsers(); // Refresh the user list
      } else {
        const errorMsg = response?.error || "Erreur lors de la suppression";
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      setErrorMessage("Erreur de connexion au serveur. Vérifiez que le serveur backend est en cours d'exécution.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    resetForm();
  };

  if (showForm) {
    return (
      <div className="space-y-6">
        {/* Server Status Warning */}
        {!isServerRunning && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4 dark:bg-red-900/20 dark:border-red-800 mb-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                  Erreur de connexion au serveur
                </h3>
                <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                  <p>Le serveur backend n'est pas accessible. Veuillez vérifier que:</p>
                  <ul className="list-disc pl-5 mt-1 space-y-1">
                    <li>Le serveur backend est démarré</li>
                    <li>Le fichier .env est correctement configuré</li>
                    <li>Le port 5000 est disponible</li>
                  </ul>
                  <p className="mt-2">Commande pour démarrer le serveur: <code className="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">npm run dev</code> dans le dossier backend</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            {editingUser ? "Modifier l'Utilisateur" : "Ajouter un Utilisateur"}
          </h2>
          <Button
            onClick={handleCancel}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Retour à la Liste
          </Button>
        </div>

        {/* Form Error Message */}
        {errorMessage && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4 dark:bg-red-900/20 dark:border-red-800 mb-4">
            <p className="text-red-800 dark:text-red-200">{errorMessage}</p>
          </div>
        )}

        <form 
          onSubmit={handleSubmit} 
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom<span className="text-red-500">*</span>
              </label>
              <InputField
                type="text"
                value={formData.nom}
                onChange={(e) => handleInputChange("nom", e.target.value)}
                placeholder="Entrez le nom"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Prénom<span className="text-red-500">*</span>
              </label>
              <InputField
                type="text"
                value={formData.prenom}
                onChange={(e) => handleInputChange("prenom", e.target.value)}
                placeholder="Entrez le prénom"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Rôle
            </label>
            <Select
              value={formData.role}
              onChange={(value) => handleInputChange("role", value)}
              options={roleOptions}
              placeholder="Sélectionnez un rôle"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Note (0-10)
              </label>
              <InputField
                type="number"
                value={formData.note}
                onChange={(e) => handleInputChange("note", parseFloat(e.target.value) || 0)}
                min="0"
                max="10"
                step={0.1}
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Remarques
            </label>
            <TextArea
              value={formData.remarques}
              onChange={(value) => handleInputChange("remarques", value)}
              placeholder="Ajoutez des remarques (optionnel)"
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading || !isServerRunning}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Check className="w-4 h-4" />
              )}
              {editingUser ? "Modifier" : "Ajouter"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
              Annuler
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Server Status Warning */}
      {!isServerRunning && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 dark:bg-red-900/20 dark:border-red-800 mb-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                Erreur de connexion au serveur
              </h3>
              <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                <p>Le serveur backend n'est pas accessible. Veuillez vérifier que:</p>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>Le serveur backend est démarré</li>
                  <li>Le fichier .env est correctement configuré</li>
                  <li>Le port 5000 est disponible</li>
                </ul>
                <p className="mt-2">Commande pour démarrer le serveur: <code className="bg-red-100 dark:bg-red-900/40 px-1 py-0.5 rounded">npm run dev</code> dans le dossier backend</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
          Gestion des Utilisateurs
        </h2>
        <button
          onClick={() => {
            setShowForm(true);
            resetForm();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
          disabled={!isServerRunning}
        >
          <UserPlus className="w-4 h-4" />
          Ajouter un Utilisateur
        </button>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 dark:bg-green-900/20 dark:border-green-800">
          <p className="text-green-800 dark:text-green-200">{successMessage}</p>
        </div>
      )}

      {errorMessage && isServerRunning && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 dark:bg-red-900/20 dark:border-red-800">
          <p className="text-red-800 dark:text-red-200">{errorMessage}</p>
        </div>
      )}

      {/* User List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Aucun utilisateur trouvé
          </p>
          <button
            onClick={() => {
              setShowForm(true);
              resetForm();
            }}
            disabled={!isServerRunning}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors mx-auto"
          >
            <Plus className="w-4 h-4" />
            Ajouter le Premier Utilisateur
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Utilisateur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Rôle
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Note
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {user.prenom} {user.nom}
                        </div>
                        {user.remarques && (
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {user.remarques}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                        {user.role === "CONDUCTEUR_MACHINE" && "Conducteur Machine"}
                        {user.role === "AVANT_FOUR" && "Avant Four"}
                        {user.role === "AOI" && "AOI"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm text-gray-900 dark:text-white">
                          {user.note}/10
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="flex items-center gap-1 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700"
                          disabled={!isServerRunning}
                        >
                          <Edit className="w-3 h-3" />
                          Modifier
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="flex items-center gap-1 px-2 py-1 text-sm border border-red-300 dark:border-red-800 rounded bg-white dark:bg-gray-800 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20"
                          disabled={!isServerRunning}
                        >
                          <Trash2 className="w-3 h-3" />
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}