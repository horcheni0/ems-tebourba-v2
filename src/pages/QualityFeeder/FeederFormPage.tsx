import React from 'react';
// import { Helmet } from 'react-helmet-async'; // Commented out since not used
import PageMeta from '../../components/common/PageMeta';
import FeederForm from '../../components/quality/FeederForm';

const FeederFormPage: React.FC = () => {
  return (
    <>
      <PageMeta
        title="Enregistrement Feeder | EMS Quality Control"
        description="Enregistrer les feeders et l'état des composants"
      />
      
      <div className="container mx-auto px-4 py-6">
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 mb-2">
                Enregistrement Feeder
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                Enregistrer les feeders et l'état des composants
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-6">
          <FeederForm />
        </div>
      </div>
    </>
  );
};

export default FeederFormPage;
