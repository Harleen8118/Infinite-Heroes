
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import {useCallback, useState, useEffect} from 'react';

const API_KEY_STORAGE = 'infinite_heroes_api_key';

export const useApiKey = () => {
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);

  // Load API key from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(API_KEY_STORAGE);
    if (stored) {
      // Set it in process.env for the app to use
      process.env.API_KEY = stored;
    }
  }, []);

  // Check if API key is available in environment
  const validateApiKey = useCallback(async (): Promise<boolean> => {
     // Check both build-time env (from .env.local) and runtime env (from localStorage)
     const hasKey = !!process.env.API_KEY && process.env.API_KEY.trim().length > 0;
     if (!hasKey) {
       setShowApiKeyDialog(true);
       return false;
     }
     return true;
  }, []);

  const handleApiKeyDialogContinue = useCallback(async (apiKey: string) => {
    // Store the API key in localStorage and process.env
    localStorage.setItem(API_KEY_STORAGE, apiKey);
    process.env.API_KEY = apiKey;
    setShowApiKeyDialog(false);
  }, []);

  return {
    showApiKeyDialog,
    setShowApiKeyDialog,
    validateApiKey,
    handleApiKeyDialogContinue,
  };
};
