import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/button/Button';
import Select from '../form/Select';
import Checkbox from '../form/input/Checkbox';
import InputField from '../form/input/InputField';
import TextArea from '../form/input/TextArea';
import Label from '../form/Label';
import { factoryAPI } from '../../services/api';

interface ComponentStatus {
  active: boolean;
  note: string;
}

interface LineComponents {
  [key: string]: {
    label: string;
    components: string[];
  }
}

const lineComponentsMap: LineComponents = {
  '1': {
    label: 'Line 1',
    components: ['MSR', 'PANA', 'PHY']
  },
  '2': {
    label: 'Line 2',
    components: ['MSR', 'PANA', 'GSM']
  },
  '3': {
    label: 'Line 3',
    components: ['PANA', 'PHY1', 'PHY2']
  },
  '4': {
    label: 'Line 4',
    components: ['SMG', 'PHY1', 'PHY2']
  },
  '5': {
    label: 'Line 5',
    components: ['MSR', 'PHY1', 'PHY2']
  },
  '6': {
    label: 'Line 6',
    components: ['MSR', 'PHY1', 'PHY2']
  }
};

const FeederForm: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feederNumber, setFeederNumber] = useState('');
  const [selectedLine, setSelectedLine] = useState('1');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Component status objects
  const [componentStatus, setComponentStatus] = useState<{[key: string]: ComponentStatus}>({
    MSR: { active: false, note: '' },
    PANA: { active: false, note: '' },
    PHY: { active: false, note: '' },
    PHY1: { active: false, note: '' },
    PHY2: { active: false, note: '' },
    GSM: { active: false, note: '' },
    SMG: { active: false, note: '' },
  });

  // Get available components for the selected line
  const getLineComponents = () => {
    return lineComponentsMap[selectedLine]?.components || [];
  };

  const handleComponentStatusChange = (component: string, active: boolean) => {
    setComponentStatus({
      ...componentStatus,
      [component]: {
        ...componentStatus[component],
        active
      }
    });
  };

  const handleComponentNoteChange = (component: string, note: string) => {
    setComponentStatus({
      ...componentStatus,
      [component]: {
        ...componentStatus[component],
        note
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!feederNumber) {
      setErrorMessage('Veuillez saisir un numéro de feeder');
      return;
    }
    
    setErrorMessage('');

    try {
      setIsSubmitting(true);
      
      // Prepare data for API
      const formData = {
        feederNumber,
        line: parseInt(selectedLine),
        notes,
        msrActive: componentStatus.MSR?.active || false,
        msrNote: componentStatus.MSR?.note || '',
        panaActive: componentStatus.PANA?.active || false,
        panaNote: componentStatus.PANA?.note || '',
        phyActive: componentStatus.PHY?.active || false,
        phyNote: componentStatus.PHY?.note || '',
        phy1Active: componentStatus.PHY1?.active || false,
        phy1Note: componentStatus.PHY1?.note || '',
        phy2Active: componentStatus.PHY2?.active || false,
        phy2Note: componentStatus.PHY2?.note || '',
        gsmActive: componentStatus.GSM?.active || false,
        gsmNote: componentStatus.GSM?.note || '',
        smgActive: componentStatus.SMG?.active || false,
        smgNote: componentStatus.SMG?.note || '',
      };

      // Send to API using factoryAPI
      try {
        await factoryAPI.createFeeder(formData);
      } catch (apiError) {
        throw new Error('Failed to save feeder data');
      }

      setSuccessMessage('Données feeder enregistrées avec succès');
      setTimeout(() => {
        navigate('/feeder-list');
      }, 1500);
    } catch (error) {
      console.error('Error saving feeder data:', error);
      setErrorMessage('Échec de l\'enregistrement des données feeder');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Enregistrement Feeder</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Saisir les informations du feeder et l'état des composants
        </p>
      </div>
      
      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span className="text-red-800 dark:text-red-200">{errorMessage}</span>
          </div>
        </div>
      )}
      
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-600 dark:text-green-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="text-green-800 dark:text-green-200">{successMessage}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="mb-4">
            <Label htmlFor="feederNumber">Numéro de Feeder</Label>
            <InputField
              id="feederNumber"
              placeholder="Saisir le numéro de feeder"
              value={feederNumber}
              onChange={(e) => setFeederNumber(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <Label htmlFor="line">Ligne de Production</Label>
            <Select
              value={selectedLine}
              onChange={(value) => setSelectedLine(value)}
              options={Object.entries(lineComponentsMap).map(([lineNum, lineData]) => ({
                value: lineNum,
                label: lineData.label
              }))}
            />
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100 mb-4">
            État des Composants pour Ligne {selectedLine}
          </h3>
          
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {getLineComponents().map((component) => (
                <div key={component} className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium text-gray-800 dark:text-gray-200">{component}</span>
                    <div className="flex items-center">
                      <Checkbox
                        id={`${component}-active`}
                        checked={componentStatus[component]?.active ?? false}
                        onChange={(checked) => handleComponentStatusChange(component, checked)}
                        label="Actif"
                      />
                    </div>
                  </div>
                  <div className={componentStatus[component]?.active ? "opacity-50" : ""}>
                    <Label htmlFor={`${component}-note`}>Note (si inactif)</Label>
                    <TextArea
                      placeholder={`Pourquoi ${component} n'est pas actif ?`}
                      value={componentStatus[component]?.note || ''}
                      onChange={(value) => handleComponentNoteChange(component, value)}
                      disabled={componentStatus[component]?.active}
                      rows={2}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-4">
          <Label htmlFor="notes">Notes Supplémentaires</Label>
          <TextArea
            placeholder="Saisir des notes supplémentaires sur ce feeder"
            value={notes}
            onChange={(value) => setNotes(value)}
            rows={3}
          />
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/feeder-list')}
            disabled={isSubmitting}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default FeederForm;
