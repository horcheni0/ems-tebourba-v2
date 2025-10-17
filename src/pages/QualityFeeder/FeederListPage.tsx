import React from 'react';
// import { Helmet } from 'react-helmet-async'; // Commented out since not used
import PageMeta from '../../components/common/PageMeta';
import FeederList from '../../components/quality/FeederList';

const FeederListPage: React.FC = () => {
  return (
    <>
      <PageMeta
        title="Enregistrements Feeder | EMS Quality Control"
        description="Consulter et gérer les enregistrements d'état des composants feeder"
      />
      
      <div className="container mx-auto px-4 py-6">
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 mb-2">
                Enregistrements Feeder
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                Consulter et gérer les enregistrements d'état des composants feeder
              </p>
            </div>
          </div>
        </div>
        
        <div className="mt-6">
          <FeederList />
        </div>
      </div>
    </>
  );
};

export default FeederListPage;
