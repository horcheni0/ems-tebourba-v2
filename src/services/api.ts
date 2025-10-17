// API service for Quality Dashboard
const API_BASE_URL = 'http://localhost:5000/api';

// Factory Quality Control API endpoints
export const factoryAPI = {
  // Users
  getUsers: () => fetch(`${API_BASE_URL}/users`).then(res => res.json()),
  getUserById: (id: string) => fetch(`${API_BASE_URL}/users/${id}`).then(res => res.json()),
  createUser: (userData: any) => fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  }).then(res => res.json()),
  updateUser: (id: string, userData: any) => fetch(`${API_BASE_URL}/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  }).then(res => res.json()),
  deleteUser: (id: string) => fetch(`${API_BASE_URL}/users/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getUsersByRole: (role: string) => fetch(`${API_BASE_URL}/users/role/${role}`).then(res => res.json()),
  
  // Quality Documents
  getQualityDocuments: (params?: any) => {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetch(`${API_BASE_URL}/quality/documents${queryString}`).then(res => res.json());
  },
  getQualityDocumentById: (id: string) => fetch(`${API_BASE_URL}/quality/documents/${id}`).then(res => res.json()),
  createQualityDocument: (documentData: any) => fetch(`${API_BASE_URL}/quality/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(documentData)
  }).then(res => res.json()),
  updateQualityDocument: (id: string, documentData: any) => fetch(`${API_BASE_URL}/quality/documents/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(documentData)
  }).then(res => res.json()),
  deleteQualityDocument: (id: string) => fetch(`${API_BASE_URL}/quality/documents/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getQualityDocumentStats: () => fetch(`${API_BASE_URL}/quality/documents/stats`).then(res => res.json()),

  // Production
  getProductionEntries: (params?: any) => {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetch(`${API_BASE_URL}/production${queryString}`).then(res => res.json());
  },
  getProductionEntryById: (id: string) => fetch(`${API_BASE_URL}/production/${id}`).then(res => res.json()),
  createProductionEntry: (entryData: any) => fetch(`${API_BASE_URL}/production`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entryData)
  }).then(res => res.json()),
  updateProductionEntry: (id: string, entryData: any) => fetch(`${API_BASE_URL}/production/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entryData)
  }).then(res => res.json()),
  deleteProductionEntry: (id: string) => fetch(`${API_BASE_URL}/production/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),

  // Dashboard
  getDashboardStats: () => fetch(`${API_BASE_URL}/dashboard/stats`).then(res => res.json()),
  getProductionByLines: () => fetch(`${API_BASE_URL}/dashboard/production-by-lines`).then(res => res.json()),
  getComponentPerformance: () => fetch(`${API_BASE_URL}/dashboard/component-performance`).then(res => res.json()),
  getUserPerformance: () => fetch(`${API_BASE_URL}/dashboard/user-performance`).then(res => res.json()),
  getRecentActivity: () => fetch(`${API_BASE_URL}/dashboard/recent-activity`).then(res => res.json()),
  resetProductionData: () => fetch(`${API_BASE_URL}/dashboard/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }).then(res => res.json()),
  
  resetProductionLine: (lineNumber: number) => fetch(`${API_BASE_URL}/dashboard/reset-line/${lineNumber}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }).then(res => res.json()),

  // Objectives
  getAllObjectives: () => fetch(`${API_BASE_URL}/objectives`).then(res => res.json()),
  getActiveObjectives: () => fetch(`${API_BASE_URL}/objectives/active`).then(res => res.json()),
  getCurrentLineObjectives: () => fetch(`${API_BASE_URL}/objectives/current`).then(res => res.json()),
  createLineObjective: (lineObjectiveData: any) => fetch(`${API_BASE_URL}/objectives/line`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lineObjectiveData)
  }).then(res => res.json()),
  updateObjective: (id: string, objectiveData: any) => fetch(`${API_BASE_URL}/objectives/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(objectiveData)
  }).then(res => res.json()),
  deleteObjective: (id: string) => fetch(`${API_BASE_URL}/objectives/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getAllObjectiveModifications: () => fetch(`${API_BASE_URL}/objectives/modifications/all`).then(res => res.json()),
  getObjectiveModifications: (line: number) => fetch(`${API_BASE_URL}/objectives/modifications/${line}`).then(res => res.json()),

  // Health check
  healthCheck: () => fetch(`${API_BASE_URL}/health`).then(res => res.json()),
  
  // Feeders
  getAllFeeders: () => fetch(`${API_BASE_URL}/feeders`).then(res => res.json()),
  getFeederById: (id: string) => fetch(`${API_BASE_URL}/feeders/${id}`).then(res => res.json()),
  createFeeder: (feederData: any) => fetch(`${API_BASE_URL}/feeders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(feederData)
  }).then(res => res.json()),
  updateFeeder: (id: string, feederData: any) => fetch(`${API_BASE_URL}/feeders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(feederData)
  }).then(res => res.json()),
  deleteFeeder: (id: string) => fetch(`${API_BASE_URL}/feeders/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getFeederStats: () => fetch(`${API_BASE_URL}/feeders/stats`).then(res => res.json()),

  // Temperature Control
  getTemperatureControls: (params?: any) => {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetch(`${API_BASE_URL}/temperature${queryString}`).then(res => res.json());
  },
  getTemperatureControlById: (id: string) => fetch(`${API_BASE_URL}/temperature/${id}`).then(res => res.json()),
  createTemperatureControl: (temperatureData: any) => fetch(`${API_BASE_URL}/temperature`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(temperatureData)
  }).then(res => res.json()),
  updateTemperatureControl: (id: string, temperatureData: any) => fetch(`${API_BASE_URL}/temperature/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(temperatureData)
  }).then(res => res.json()),
  deleteTemperatureControl: (id: string) => fetch(`${API_BASE_URL}/temperature/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getTemperatureControlStats: () => fetch(`${API_BASE_URL}/temperature/stats`).then(res => res.json()),

  // Thermal Profile
  getThermalProfiles: (params?: any) => {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetch(`${API_BASE_URL}/quality/thermal-profile${queryString}`).then(res => res.json());
  },
  getThermalProfileById: (id: string) => fetch(`${API_BASE_URL}/quality/thermal-profile/${id}`).then(res => res.json()),
  createThermalProfile: (formData: FormData) => fetch(`${API_BASE_URL}/quality/thermal-profile`, {
    method: 'POST',
    body: formData
  }).then(res => res.json()),
  updateThermalProfile: (id: string, formData: FormData) => fetch(`${API_BASE_URL}/quality/thermal-profile/${id}`, {
    method: 'PUT',
    body: formData
  }).then(res => res.json()),
  deleteThermalProfile: (id: string) => fetch(`${API_BASE_URL}/quality/thermal-profile/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getThermalProfileStats: () => fetch(`${API_BASE_URL}/quality/thermal-profile/stats`).then(res => res.json()),

  // Export Plans
  getExportPlans: (params?: any) => {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetch(`${API_BASE_URL}/exports${queryString}`).then(res => res.json());
  },
  getExportPlanById: (id: string) => fetch(`${API_BASE_URL}/exports/${id}`).then(res => res.json()),
  createExportPlan: (exportData: any) => fetch(`${API_BASE_URL}/exports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(exportData)
  }).then(async res => {
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `HTTP error! status: ${res.status}`);
    }
    return data;
  }),
  updateExportPlan: (id: string, exportData: any) => fetch(`${API_BASE_URL}/exports/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(exportData)
  }).then(res => res.json()),
  deleteExportPlan: (id: string) => fetch(`${API_BASE_URL}/exports/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getExportStats: () => fetch(`${API_BASE_URL}/exports/stats`).then(res => res.json()),

  // Avis Records
  getAvisRecords: (params?: any) => {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetch(`${API_BASE_URL}/avis${queryString}`).then(res => res.json());
  },
  getAvisById: (id: string) => fetch(`${API_BASE_URL}/avis/${id}`).then(res => res.json()),
  createAvis: (formData: FormData) => fetch(`${API_BASE_URL}/avis`, {
    method: 'POST',
    body: formData
  }).then(async res => {
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `HTTP error! status: ${res.status}`);
    }
    return data;
  }),
  updateAvis: (id: string, formData: FormData) => fetch(`${API_BASE_URL}/avis/${id}`, {
    method: 'PUT',
    body: formData
  }).then(res => res.json()),
  deleteAvis: (id: string) => fetch(`${API_BASE_URL}/avis/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getAvisStats: () => fetch(`${API_BASE_URL}/avis/stats`).then(res => res.json()),
  downloadAvisFile: (id: string) => fetch(`${API_BASE_URL}/avis/${id}/download`),

  // Temperature Controls (updated to use new endpoint)
  createTemperatureControlNew: (temperatureData: any) => fetch(`${API_BASE_URL}/temperature`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(temperatureData)
  }).then(res => res.json()),
  getTemperatureControlsNew: (params?: any) => {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetch(`${API_BASE_URL}/temperature${queryString}`).then(res => res.json());
  },
  getTemperatureControlByIdNew: (id: string) => fetch(`${API_BASE_URL}/temperature/${id}`).then(res => res.json()),
  updateTemperatureControlNew: (id: string, temperatureData: any) => fetch(`${API_BASE_URL}/temperature/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(temperatureData)
  }).then(res => res.json()),
  deleteTemperatureControlNew: (id: string) => fetch(`${API_BASE_URL}/temperature/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getTemperatureStatsNew: () => fetch(`${API_BASE_URL}/temperature/stats`).then(res => res.json()),

  // Clients
  getClients: () => fetch(`${API_BASE_URL}/clients`).then(res => res.json()),
  getClientById: (id: string) => fetch(`${API_BASE_URL}/clients/${id}`).then(res => res.json()),
  createClient: (clientData: any) => fetch(`${API_BASE_URL}/clients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(clientData)
  }).then(res => res.json()),
  updateClient: (id: string, clientData: any) => fetch(`${API_BASE_URL}/clients/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(clientData)
  }).then(res => res.json()),
  deleteClient: (id: string) => fetch(`${API_BASE_URL}/clients/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),
  getClientStats: () => fetch(`${API_BASE_URL}/clients/stats`).then(res => res.json()),

  // Client Cards
  getAllClientCards: () => fetch(`${API_BASE_URL}/clients/cards/all`).then(res => res.json()),
  getClientCardsByClientId: (clientId: string) => fetch(`${API_BASE_URL}/clients/${clientId}/cards`).then(res => res.json()),
  createClientCard: (cardData: any) => fetch(`${API_BASE_URL}/clients/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cardData)
  }).then(res => res.json()),
  updateClientCard: (id: string, cardData: any) => fetch(`${API_BASE_URL}/clients/cards/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cardData)
  }).then(res => res.json()),
  deleteClientCard: (id: string) => fetch(`${API_BASE_URL}/clients/cards/${id}`, {
    method: 'DELETE'
  }).then(res => res.json()),

  // Health check
  healthCheck: () => fetch(`${API_BASE_URL}/health`).then(res => res.json())
};

// Legacy quality dashboard API (keeping for compatibility)
export const qualityAPI = {
  getQualityData: () => fetch(`${API_BASE_URL}/quality-data`).then(res => res.json()),
  submitQualityData: (data: any) => fetch(`${API_BASE_URL}/quality-data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(res => res.json())
};
