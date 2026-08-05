import { useCallback, useState } from 'react';
import submitChangeRequest from '../services/servicenowApi';

/**
 * @module useServiceNowRequest
 * @description Owns the ServiceNow integration configuration (Demo vs
 * Live mode, instance credentials) and the lifecycle of a single
 * Change Request submission: in-flight state, the last result, and
 * the response modal's open/closed state.
 * @author Ojasv Singh
 */

const INITIAL_CONFIG = {
  mode: 'mock',
  instanceUrl: '',
  username: '',
  password: '',
};

export default function useServiceNowRequest() {
  const [config, setConfig] = useState(INITIAL_CONFIG);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  /** Merges a partial patch into the current ServiceNow configuration. */
  const updateConfig = useCallback((patch) => {
    setConfig((current) => ({ ...current, ...patch }));
  }, []);

  /**
   * Submits a Change Request payload using the currently configured
   * transport (mock or live), then opens the response modal with the
   * result — success or failure alike.
   *
   * @param {Object} requestPayload
   */
  const trigger = useCallback(
    async (requestPayload) => {
      setIsSubmitting(true);
      const result = await submitChangeRequest(config, requestPayload);
      setLastResult(result);
      setIsSubmitting(false);
      setIsModalOpen(true);
      return result;
    },
    [config]
  );

  const closeModal = useCallback(() => setIsModalOpen(false), []);

  return {
    config,
    updateConfig,
    isSubmitting,
    lastResult,
    isModalOpen,
    trigger,
    closeModal,
  };
}
