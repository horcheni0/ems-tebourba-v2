import { useState, useEffect } from "react";
import Button from "../ui/button/Button";
import InputField from "../form/input/InputField";
import TextArea from "../form/input/TextArea";
import { Plus, Edit, Trash2, UserPlus, Check, X, ChevronLeft, CreditCard, Building2 } from "lucide-react";
import { factoryAPI } from "../../services/api";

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
  createdAt: string;
  updatedAt: string;
}

interface ClientCard {
  id: string;
  nom: string;
  code: string;
  description?: string;
  specifications?: string;
  clientId: string;
  createdAt: string;
  updatedAt: string;
}

export default function ClientManagement() {
  const [clients, setClients] = useState<Client[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showCardForm, setShowCardForm] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editingCard, setEditingCard] = useState<ClientCard | null>(null);
  const [selectedClientForCard, setSelectedClientForCard] = useState<Client | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isServerRunning, setIsServerRunning] = useState(true);
  const [expandedClients, setExpandedClients] = useState<Set<string>>(new Set());

  const [clientFormData, setClientFormData] = useState({
    nom: "",
    code: "",
    email: "",
    telephone: "",
    adresse: "",
    contactPrincipal: "",
    notes: ""
  });

  const [cardFormData, setCardFormData] = useState({
    nom: "",
    code: "",
    description: "",
    specifications: ""
  });

  // Fetch clients on component mount
  useEffect(() => {
    // Test API connection first
    factoryAPI.healthCheck()
      .then(() => {
        setIsServerRunning(true);
        fetchClients();
      })
      .catch(() => {
        setIsServerRunning(false);
        setErrorMessage("Erreur de connexion à l'API. Vérifiez que le serveur backend est en cours d'exécution.");
      });
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      
      const response = await factoryAPI.getClients();
      
      if (response && response.success) {
        setClients(response.data || []);
      } else {
        const errorMsg = response?.error || "Erreur lors du chargement des clients";
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      setErrorMessage("Erreur de connexion au serveur. Vérifiez que le serveur backend est en cours d'exécution.");
    } finally {
      setLoading(false);
    }
  };

  const resetClientForm = () => {
    setClientFormData({
      nom: "",
      code: "",
      email: "",
      telephone: "",
      adresse: "",
      contactPrincipal: "",
      notes: ""
    });
    setEditingClient(null);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const resetCardForm = () => {
    setCardFormData({
      nom: "",
      code: "",
      description: "",
      specifications: ""
    });
    setEditingCard(null);
    setSelectedClientForCard(null);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleClientInputChange = (field: string, value: any) => {
    setClientFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCardInputChange = (field: string, value: any) => {
    setCardFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setErrorMessage("");
    setSuccessMessage("");

    if (!clientFormData.nom.trim()) {
      setErrorMessage("Le nom du client est requis");
      return;
    }

    if (!clientFormData.code.trim()) {
      setErrorMessage("Le code du client est requis");
      return;
    }

    setLoading(true);

    try {
      const clientData = {
        nom: clientFormData.nom.trim(),
        code: clientFormData.code.trim(),
        email: clientFormData.email.trim(),
        telephone: clientFormData.telephone.trim(),
        adresse: clientFormData.adresse.trim(),
        contactPrincipal: clientFormData.contactPrincipal.trim(),
        notes: clientFormData.notes.trim()
      };

      let response;
      
      if (editingClient) {
        // Update existing client
        response = await factoryAPI.updateClient(editingClient.id, clientData);
      } else {
        // Create new client
        response = await factoryAPI.createClient(clientData);
      }

      if (response && response.success) {
        setSuccessMessage(editingClient ? "Client modifié avec succès" : "Client ajouté avec succès");
        await fetchClients(); // Refresh the client list
        setShowForm(false);
        resetClientForm();
      } else {
        const errorMsg = response?.error || (editingClient ? "Erreur lors de la modification" : "Erreur lors de l'ajout");
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      setErrorMessage("Erreur lors de l'enregistrement du client.");
    } finally {
      setLoading(false);
    }
  };

  const handleCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setErrorMessage("");
    setSuccessMessage("");

    if (!cardFormData.nom.trim()) {
      setErrorMessage("Le nom de la carte est requis");
      return;
    }

    if (!cardFormData.code.trim()) {
      setErrorMessage("Le code de la carte est requis");
      return;
    }

    if (!selectedClientForCard && !editingCard) {
      setErrorMessage("Veuillez sélectionner un client");
      return;
    }

    setLoading(true);

    try {
      const cardData = {
        nom: cardFormData.nom.trim(),
        code: cardFormData.code.trim(),
        description: cardFormData.description.trim(),
        specifications: cardFormData.specifications.trim()
      };

      let response;
      
      if (editingCard) {
        // Update existing card
        response = await factoryAPI.updateClientCard(editingCard.id, cardData);
      } else {
        // Create new card
        const cardDataWithClient = {
          ...cardData,
          clientId: selectedClientForCard!.id
        };
        response = await factoryAPI.createClientCard(cardDataWithClient);
      }

      if (response && response.success) {
        setSuccessMessage(editingCard ? "Carte modifiée avec succès" : "Carte ajoutée avec succès");
        await fetchClients(); // Refresh the client list
        setShowCardForm(false);
        resetCardForm();
      } else {
        const errorMsg = response?.error || (editingCard ? "Erreur lors de la modification" : "Erreur lors de l'ajout");
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      setErrorMessage("Erreur lors de l'enregistrement de la carte.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setClientFormData({
      nom: client.nom,
      code: client.code,
      email: client.email || "",
      telephone: client.telephone || "",
      adresse: client.adresse || "",
      contactPrincipal: client.contactPrincipal || "",
      notes: client.notes || ""
    });
    setShowForm(true);
  };

  const handleEditCard = (card: ClientCard) => {
    setEditingCard(card);
    setCardFormData({
      nom: card.nom,
      code: card.code,
      description: card.description || "",
      specifications: card.specifications || ""
    });
    setShowCardForm(true);
  };

  const handleDeleteClient = async (clientId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce client et toutes ses cartes ?")) {
      return;
    }

    try {
      setLoading(true);
      
      const response = await factoryAPI.deleteClient(clientId);
      
      if (response && response.success) {
        setSuccessMessage("Client supprimé avec succès");
        await fetchClients(); // Refresh the client list
      } else {
        const errorMsg = response?.error || "Erreur lors de la suppression";
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      setErrorMessage("Erreur lors de la suppression du client.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette carte ?")) {
      return;
    }

    try {
      setLoading(true);
      
      const response = await factoryAPI.deleteClientCard(cardId);
      
      if (response && response.success) {
        setSuccessMessage("Carte supprimée avec succès");
        await fetchClients(); // Refresh the client list
      } else {
        const errorMsg = response?.error || "Erreur lors de la suppression";
        setErrorMessage(errorMsg);
      }
    } catch (error) {
      setErrorMessage("Erreur lors de la suppression de la carte.");
    } finally {
      setLoading(false);
    }
  };

  const toggleClientExpansion = (clientId: string) => {
    setExpandedClients(prev => {
      const newSet = new Set(prev);
      if (newSet.has(clientId)) {
        newSet.delete(clientId);
      } else {
        newSet.add(clientId);
      }
      return newSet;
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setShowCardForm(false);
    resetClientForm();
    resetCardForm();
  };

  // Client Form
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
                  <p>Le serveur backend n'est pas accessible.</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            {editingClient ? "Modifier le Client" : "Ajouter un Client"}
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

        <form onSubmit={handleClientSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom du Client<span className="text-red-500">*</span>
              </label>
              <InputField
                type="text"
                value={clientFormData.nom}
                onChange={(e) => handleClientInputChange("nom", e.target.value)}
                placeholder="Entrez le nom du client"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Code Client<span className="text-red-500">*</span>
              </label>
              <InputField
                type="text"
                value={clientFormData.code}
                onChange={(e) => handleClientInputChange("code", e.target.value)}
                placeholder="Entrez le code du client"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email
              </label>
              <InputField
                type="email"
                value={clientFormData.email}
                onChange={(e) => handleClientInputChange("email", e.target.value)}
                placeholder="email@exemple.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Téléphone
              </label>
              <InputField
                type="tel"
                value={clientFormData.telephone}
                onChange={(e) => handleClientInputChange("telephone", e.target.value)}
                placeholder="+216 12 345 678"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Adresse
            </label>
            <InputField
              type="text"
              value={clientFormData.adresse}
              onChange={(e) => handleClientInputChange("adresse", e.target.value)}
              placeholder="Adresse complète du client"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Contact Principal
            </label>
            <InputField
              type="text"
              value={clientFormData.contactPrincipal}
              onChange={(e) => handleClientInputChange("contactPrincipal", e.target.value)}
              placeholder="Nom du contact principal"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Notes
            </label>
            <TextArea
              value={clientFormData.notes}
              onChange={(value) => handleClientInputChange("notes", value)}
              placeholder="Notes additionnelles sur le client..."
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
              {editingClient ? "Modifier" : "Ajouter"}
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

  // Card Form
  if (showCardForm) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            {editingCard ? "Modifier la Carte" : "Ajouter une Carte"}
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

        <form onSubmit={handleCardSubmit} className="space-y-4">
          {!editingCard && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Client<span className="text-red-500">*</span>
              </label>
              <select
                value={selectedClientForCard?.id || ""}
                onChange={(e) => {
                  const client = clients.find(c => c.id === e.target.value);
                  setSelectedClientForCard(client || null);
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Sélectionner un client</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>
                    {client.nom} ({client.code})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom de la Carte<span className="text-red-500">*</span>
              </label>
              <InputField
                type="text"
                value={cardFormData.nom}
                onChange={(e) => handleCardInputChange("nom", e.target.value)}
                placeholder="Entrez le nom de la carte"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Code Carte<span className="text-red-500">*</span>
              </label>
              <InputField
                type="text"
                value={cardFormData.code}
                onChange={(e) => handleCardInputChange("code", e.target.value)}
                placeholder="Entrez le code de la carte"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <InputField
              type="text"
              value={cardFormData.description}
              onChange={(e) => handleCardInputChange("description", e.target.value)}
              placeholder="Description de la carte"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Spécifications
            </label>
            <TextArea
              value={cardFormData.specifications}
              onChange={(value) => handleCardInputChange("specifications", value)}
              placeholder="Spécifications techniques de la carte..."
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
              {editingCard ? "Modifier" : "Ajouter"}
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
                <p>Le serveur backend n'est pas accessible.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
          Gestion des Clients
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setShowCardForm(true);
              resetCardForm();
            }}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition-colors"
            disabled={!isServerRunning || clients.length === 0}
          >
            <CreditCard className="w-4 h-4" />
            Ajouter une Carte
          </button>
          <button
            onClick={() => {
              setShowForm(true);
              resetClientForm();
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
            disabled={!isServerRunning}
          >
            <UserPlus className="w-4 h-4" />
            Ajouter un Client
          </button>
        </div>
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

      {/* Client List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : clients.length === 0 ? (
        <div className="text-center py-12">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Aucun client trouvé
          </p>
          <button
            onClick={() => {
              setShowForm(true);
              resetClientForm();
            }}
            disabled={!isServerRunning}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors mx-auto"
          >
            <Plus className="w-4 h-4" />
            Ajouter le Premier Client
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {clients.map((client) => (
            <div key={client.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Client Header */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Building2 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {client.nom}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Code: {client.code}
                      </p>
                      {client.contactPrincipal && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Contact: {client.contactPrincipal}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => toggleClientExpansion(client.id)}
                      className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <CreditCard className="w-3 h-3" />
                      {client.cartes.length} Carte{client.cartes.length !== 1 ? 's' : ''}
                    </button>
                    <button
                      onClick={() => handleEditClient(client)}
                      className="flex items-center gap-1 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700"
                      disabled={!isServerRunning}
                    >
                      <Edit className="w-3 h-3" />
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDeleteClient(client.id)}
                      className="flex items-center gap-1 px-2 py-1 text-sm border border-red-300 dark:border-red-800 rounded bg-white dark:bg-gray-800 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20"
                      disabled={!isServerRunning}
                    >
                      <Trash2 className="w-3 h-3" />
                      Supprimer
                    </button>
                  </div>
                </div>
                
                {/* Client Details */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600 dark:text-gray-300">
                  {client.email && (
                    <div>
                      <span className="font-medium">Email:</span> {client.email}
                    </div>
                  )}
                  {client.telephone && (
                    <div>
                      <span className="font-medium">Téléphone:</span> {client.telephone}
                    </div>
                  )}
                  {client.adresse && (
                    <div className="md:col-span-2 lg:col-span-3">
                      <span className="font-medium">Adresse:</span> {client.adresse}
                    </div>
                  )}
                  {client.notes && (
                    <div className="md:col-span-2 lg:col-span-3">
                      <span className="font-medium">Notes:</span> {client.notes}
                    </div>
                  )}
                </div>
              </div>

              {/* Client Cards */}
              {expandedClients.has(client.id) && (
                <div className="p-6 bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                      Cartes Client
                    </h4>
                    <button
                      onClick={() => {
                        setSelectedClientForCard(client);
                        setShowCardForm(true);
                        resetCardForm();
                      }}
                      className="flex items-center gap-2 px-3 py-1 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                      disabled={!isServerRunning}
                    >
                      <Plus className="w-3 h-3" />
                      Ajouter une Carte
                    </button>
                  </div>
                  
                  {client.cartes.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                      Aucune carte pour ce client
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {client.cartes.map((card) => (
                        <div key={card.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <CreditCard className="w-4 h-4 text-green-600 dark:text-green-400" />
                              <h5 className="font-medium text-gray-900 dark:text-white">
                                {card.nom}
                              </h5>
                            </div>
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => handleEditCard(card)}
                                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                disabled={!isServerRunning}
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteCard(card.id)}
                                className="p-1 text-red-400 hover:text-red-600 dark:hover:text-red-300"
                                disabled={!isServerRunning}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                            Code: {card.code}
                          </p>
                          {card.description && (
                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                              {card.description}
                            </p>
                          )}
                          {card.specifications && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Spécifications: {card.specifications}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}