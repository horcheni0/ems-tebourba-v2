import { useState, useEffect } from "react";
import Button from "../ui/button/Button";
import InputField from "../form/input/InputField";
import Select from "../form/Select";
import TextArea from "../form/input/TextArea";
import { Save, Check, X } from "lucide-react";
import { factoryAPI } from "../../services/api";
import { useRefresh } from "../../context/RefreshContext";

interface User {
  id: string;
  nom: string;
  prenom: string;
  role: "CONDUCTEUR_MACHINE" | "AVANT_FOUR" | "AOI";
}

interface Client {
  id: string;
  nom: string;
  code: string;
  email?: string;
  telephone?: string;
  adresse?: string;
  contactPrincipal?: string;
  notes?: string;
  cartes: ClientCard[];
}

interface ClientCard {
  id: string;
  nom: string;
  code: string;
  description?: string;
  specifications?: string;
  clientId: string;
}

interface FormData {
  userId: string;
  line: string;
  role: string;
  cardCode: string;
  lot: string;
  quantity: number;
  timeSpent: number;
  failedCards: number;
  problemDetails: string;
  productionDate: string;
  clientId: string;
  clientCardId: string;
}

const lineOptions = [
  { value: "1", label: "Ligne 1" },
  { value: "2", label: "Ligne 2" },
  { value: "3", label: "Ligne 3" },
  { value: "4", label: "Ligne 4" },
  { value: "5", label: "Ligne 5" },
  { value: "6", label: "Ligne 6" }
];

const roleOptions = [
  { value: "CONDUCTEUR_MACHINE", label: "Conducteur Machine" },
  { value: "AVANT_FOUR", label: "Avant Four" },
  { value: "AOI", label: "AOI" }
];

export default function DailyProductionForm() {
  const [users, setUsers] = useState<User[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [clientCards, setClientCards] = useState<ClientCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const { triggerRefresh } = useRefresh();

  const [formData, setFormData] = useState<FormData>({
    userId: "",
    line: "",
    role: "",
    cardCode: "",
    lot: "",
    quantity: 0,
    timeSpent: 0,
    failedCards: 0,
    problemDetails: "",
    productionDate: new Date().toISOString().split('T')[0], // Default to today
    clientId: "",
    clientCardId: ""
  });

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
    fetchClients();
  }, []);

  // Debug effect to monitor form data changes
  useEffect(() => {
    console.log('Form data updated:', formData);
  }, [formData]);

  // Debug effect to monitor users and clients loading
  useEffect(() => {
    console.log('Users loaded:', users.length);
    console.log('Clients loaded:', clients.length);
  }, [users, clients]);

  const fetchUsers = async () => {
    try {
      const response = await factoryAPI.getUsers();
      if (response.success) {
        setUsers(response.data);
        console.log('Users loaded successfully:', response.data.length);
        // Clear any previous error messages when data loads successfully
        if (errorMessage.includes('utilisateurs')) {
          setErrorMessage("");
        }
      } else {
        console.error('Failed to load users:', response.error);
        setErrorMessage("Erreur lors du chargement des utilisateurs: " + (response.error || "Erreur inconnue"));
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setErrorMessage("Erreur de connexion au serveur pour charger les utilisateurs. Vérifiez que le serveur backend est démarré.");
    }
  };

  const fetchClients = async () => {
    try {
      const response = await factoryAPI.getClients();
      if (response.success) {
        setClients(response.data);
        console.log('Clients loaded successfully:', response.data.length);
        // Clear any previous error messages when data loads successfully
        if (errorMessage.includes('clients')) {
          setErrorMessage("");
        }
      } else {
        console.error('Failed to load clients:', response.error);
        setErrorMessage("Erreur lors du chargement des clients: " + (response.error || "Erreur inconnue"));
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      setErrorMessage("Erreur de connexion au serveur pour charger les clients. Vérifiez que le serveur backend est démarré.");
    }
  };

  const fetchClientCards = async (clientId: string) => {
    try {
      const response = await factoryAPI.getClientCardsByClientId(clientId);
      if (response.success) {
        setClientCards(response.data);
        console.log('Client cards loaded successfully:', response.data.length);
      } else {
        console.error('Failed to load client cards:', response.error);
        setClientCards([]);
        setErrorMessage("Erreur lors du chargement des cartes client: " + (response.error || "Erreur inconnue"));
      }
    } catch (error) {
      console.error("Error fetching client cards:", error);
      setClientCards([]);
      setErrorMessage("Erreur de connexion au serveur pour charger les cartes client.");
    }
  };

  // Filter users based on selected role
  const getFilteredUsers = () => {
    let filtered = [...users]; // Create a copy of the users array

    // Filter by role if selected
    if (formData.role) {
      filtered = filtered.filter(user => user.role === formData.role);
    }

    return filtered;
  };

  const handleInputChange = (field: keyof FormData, value: any) => {
    console.log(`Field ${field} changed to:`, value); // Debug log
    
    setFormData(prev => {
      const newData = { ...prev };

      if (field === "userId") {
        newData.userId = value;
        // Auto-fill role when user is selected
        if (value) {
          const selectedUser = users.find(user => user.id === value);
          if (selectedUser) {
            newData.role = selectedUser.role;
            console.log('Auto-filled role:', selectedUser.role);
          }
        } else {
          // Clear role when user is cleared
          newData.role = "";
        }
      } else if (field === "line") {
        newData.line = value;
        console.log('Line set to:', value);
      } else if (field === "role") {
        newData.role = value;
        // Only clear user if the selected user doesn't have this role
        if (newData.userId) {
          const selectedUser = users.find(user => user.id === newData.userId);
          if (selectedUser && selectedUser.role !== value) {
            newData.userId = "";
            console.log('Cleared user due to role mismatch');
          }
        }
      } else if (field === "clientId") {
        newData.clientId = value;
        newData.clientCardId = ""; // Clear client card when client changes
        newData.cardCode = ""; // Clear card code when client changes
        if (value) {
          fetchClientCards(value);
          console.log('Fetching client cards for client:', value);
        } else {
          setClientCards([]);
        }
      } else if (field === "clientCardId") {
        newData.clientCardId = value;
        // Auto-fill cardCode when client card is selected
        if (value) {
          const selectedCard = clientCards.find(card => card.id === value);
          if (selectedCard) {
            newData.cardCode = selectedCard.code;
            console.log('Auto-filled card code:', selectedCard.code);
          }
        } else {
          // Clear card code when client card is cleared
          newData.cardCode = "";
        }
      } else if (field === "cardCode") {
        // Allow manual entry of card code
        newData.cardCode = value;
        console.log('Card code manually set to:', value);
      } else {
        (newData as any)[field] = value;
        console.log(`Field ${field} set to:`, value);
      }

      console.log('Updated form data:', newData); // Debug log
      return newData;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitProduction();
  };

  const submitProduction = async () => {
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // Validate required fields before sending
      if (!formData.userId || !formData.line || !formData.cardCode || !formData.quantity || !formData.timeSpent) {
        setErrorMessage("Veuillez remplir tous les champs obligatoires (Utilisateur, Ligne, Code de carte, Quantité, Temps passé)");
        setLoading(false);
        return;
      }

      // Additional validation
      if (formData.quantity <= 0) {
        setErrorMessage("La quantité doit être supérieure à 0");
        setLoading(false);
        return;
      }

      if (formData.timeSpent <= 0) {
        setErrorMessage("Le temps passé doit être supérieur à 0");
        setLoading(false);
        return;
      }

      if (formData.failedCards < 0) {
        setErrorMessage("Le nombre de cartes défectueuses ne peut pas être négatif");
        setLoading(false);
        return;
      }

      // ALWAYS use the user selected date, never override with current date
      const productionDate = formData.productionDate; // Use exactly what user selected
      
      console.log('User selected production date:', productionDate); // Debug log
      
      const productionData = {
        ...formData,
        userId: formData.userId, // Keep as string for MongoDB
        line: parseInt(formData.line),
        clientId: formData.clientId || null,
        clientCardId: formData.clientCardId || null,
        productionDate: productionDate // Send the exact date user selected
      };

      console.log('Sending production data:', productionData); // Debug log
      console.log('Production date being sent:', productionData.productionDate); // Debug log for date specifically
      
      const response = await factoryAPI.createProductionEntry(productionData);
      
      if (response.success) {
        setSuccessMessage("Production enregistrée avec succès!");
        // Trigger refresh for other components
        triggerRefresh();
        // Reset form
        setFormData({
          userId: "",
          line: "",
          role: "",
          cardCode: "",
          lot: "",
          quantity: 0,
          timeSpent: 0,
          failedCards: 0,
          problemDetails: "",
          productionDate: new Date().toISOString().split('T')[0], // Reset to today
          clientId: "",
          clientCardId: ""
        });
        setClientCards([]); // Clear client cards
      } else {
        setErrorMessage(response.error || "Une erreur s'est produite lors de l'enregistrement");
      }
    } catch (error) {
      console.error("Error saving production:", error);
      setErrorMessage("Erreur de connexion au serveur. Vérifiez que le serveur backend est démarré.");
    } finally {
      setLoading(false);
    }
  };

  // Function to reload all data
  const reloadData = async () => {
    setErrorMessage("");
    setSuccessMessage("");
    await Promise.all([fetchUsers(), fetchClients()]);
  };

  const filteredUsers = getFilteredUsers();
  const userOptions = filteredUsers.map(user => ({
    value: user.id,
    label: `${user.prenom} ${user.nom} (${user.role})`
  }));

  // Client options
  const clientOptions = clients.map(client => ({
    value: client.id,
    label: `${client.nom} (${client.code})`
  }));

  // Client card options
  const clientCardOptions = clientCards.map(card => ({
    value: card.id,
    label: `${card.nom} (${card.code})`
  }));

  // Always return all line options
  const getLineOptions = () => {
    return lineOptions;
  };

  // Filter role options based on selected user
  const getRoleOptions = () => {
    if (formData.userId) {
      const selectedUser = users.find(user => user.id === formData.userId);
      if (selectedUser) {
        return roleOptions.filter(option => option.value === selectedUser.role);
      }
    }
    return roleOptions;
  };

  const lineOptionsToShow = getLineOptions();
  const roleOptionsToShow = getRoleOptions();

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {successMessage && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 dark:bg-green-900/20 dark:border-green-800">
          <div className="flex items-center">
            <Check className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" />
            <span className="text-green-800 dark:text-green-200">{successMessage}</span>
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 dark:bg-red-900/20 dark:border-red-800">
          <div className="flex items-center">
            <X className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-red-800 dark:text-red-200">{errorMessage}</span>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                📊 Enregistrement de Production Quotidienne
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                Enregistrez les données de production pour le contrôle qualité
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={reloadData}
              className="flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Recharger
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date Selection Section */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                📅 Date de Production
              </label>
              <InputField
                type="date"
                value={formData.productionDate}
                onChange={(e) => {
                  console.log('Date input changed:', e.target.value); // Debug log
                  handleInputChange("productionDate", e.target.value);
                }}
                className="w-full"
              />
            </div>
          </div>

          {/* User Selection Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Utilisateur
              </label>
              <Select
                value={formData.userId}
                onChange={(value) => handleInputChange("userId", value)}
                options={userOptions}
                placeholder="Sélectionnez un utilisateur"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Ligne de Production
              </label>
              <Select
                value={formData.line}
                onChange={(value) => handleInputChange("line", value)}
                options={lineOptionsToShow}
                placeholder="Sélectionnez une ligne"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rôle/Composant
              </label>
              <Select
                value={formData.role}
                onChange={(value) => handleInputChange("role", value)}
                options={roleOptionsToShow}
                placeholder="Sélectionnez un rôle"
              />
            </div>
          </div>

          {/* Client and Card Selection Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                👥 Client
              </label>
              <Select
                value={formData.clientId}
                onChange={(value) => handleInputChange("clientId", value)}
                options={clientOptions}
                placeholder="Sélectionnez un client"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                🎴 Modèle de Carte Client
              </label>
              <Select
                value={formData.clientCardId}
                onChange={(value) => handleInputChange("clientCardId", value)}
                options={clientCardOptions}
                placeholder="Sélectionnez un modèle de carte"
                disabled={!formData.clientId}
              />
            </div>
          </div>

          {/* Production Details Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Code de Carte
              </label>
              <InputField
                type="text"
                value={formData.cardCode}
                onChange={(e) => handleInputChange("cardCode", e.target.value)}
                placeholder="Ex: CARD-001, PCB-2024"
              />
              {formData.clientCardId && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Rempli automatiquement depuis le modèle de carte client (vous pouvez le modifier)
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Référence du Lot
              </label>
              <InputField
                type="text"
                value={formData.lot}
                onChange={(e) => handleInputChange("lot", e.target.value)}
                placeholder="Ex: LOT-2024-001"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Quantité Produite
              </label>
              <InputField
                type="number"
                value={formData.quantity}
                onChange={(e) => handleInputChange("quantity", parseInt(e.target.value) || 0)}
                min="0"
                placeholder="Nombre de cartes produites"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Temps Passé (heures)
              </label>
              <InputField
                type="number"
                value={formData.timeSpent}
                onChange={(e) => handleInputChange("timeSpent", parseFloat(e.target.value) || 0)}
                min="0"
                step={0.5}
                placeholder="Temps de production en heures"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cartes Défectueuses
              </label>
              <InputField
                type="number"
                value={formData.failedCards}
                onChange={(e) => handleInputChange("failedCards", parseInt(e.target.value) || 0)}
                min="0"
                placeholder="Nombre de cartes défectueuses"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Détails des Problèmes
            </label>
            <TextArea
              value={formData.problemDetails}
              onChange={(value) => handleInputChange("problemDetails", value)}
              placeholder="Décrivez les problèmes rencontrés, les défauts observés..."
              rows={4}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              disabled={loading}
              className="flex items-center gap-2"
              onClick={submitProduction}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Save className="w-4 h-4" />
              )}
              Enregistrer la Production
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
