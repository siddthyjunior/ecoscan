import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  extractApiErrorMessage,
  fetchCarbonFactors,
  fetchHealth,
  fetchWallet,
} from '../services/api';

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [wallet, setWallet] = useState({
    pointsBalance: 0,
    totalScans: 0,
    totalAvoidedEmissionsKg: 0,
    recentActivity: [],
    storageNotice: '',
  });
  const [health, setHealth] = useState({
    recognitionMode: 'demo',
    visionModel: null,
    storage: 'in-memory',
  });
  const [carbonConfig, setCarbonConfig] = useState({
    categories: [],
    actions: [],
    pointsPerKgAvoided: 10,
    sampleInsight: null,
    methodologyNote: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshWallet = useCallback(async () => {
    const data = await fetchWallet();
    setWallet(data);
    return data;
  }, []);

  const loadInitialState = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [walletData, healthData, factorsData] = await Promise.all([
        fetchWallet(),
        fetchHealth(),
        fetchCarbonFactors(),
      ]);
      setWallet(walletData);
      setHealth(healthData);
      setCarbonConfig(factorsData);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to connect to the EcoScan backend server.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialState();
  }, [loadInitialState]);

  const updateWalletSnapshot = useCallback((nextWallet) => {
    if (nextWallet) {
      setWallet((prev) => ({ ...prev, ...nextWallet }));
    }
  }, []);

  return (
    <WalletContext.Provider
      value={{
        wallet,
        health,
        carbonConfig,
        loading,
        error,
        refreshWallet,
        reloadAll: loadInitialState,
        updateWalletSnapshot,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWallet must be used inside a WalletProvider');
  }
  return ctx;
}
