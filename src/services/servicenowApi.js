/**
 * @module ServiceNowApiService
 * @description Transport layer for provisioning ServiceNow Change
 * Requests against the `change_request` Table API. Supports a local
 * "mock" transport for offline demos and a "live" transport that
 * issues a real, Basic-Authenticated REST call against a ServiceNow
 * instance.
 * @author Ojasv Singh
 */

const CHANGE_REQUEST_ENDPOINT = '/api/now/table/change_request';
const MOCK_LATENCY_MS = 650;

/**
 * @typedef {Object} ServiceNowConfig
 * @property {'mock'|'live'} mode
 * @property {string} [instanceUrl]  e.g. "https://dev123456.service-now.com"
 * @property {string} [username]
 * @property {string} [password]     Password or API key
 */

/**
 * @typedef {Object} ChangeRequestResult
 * @property {boolean} ok
 * @property {number} status
 * @property {string} statusText
 * @property {string|null} ticketNumber
 * @property {Object} requestPayload
 * @property {Object|null} responseBody
 * @property {string|null} errorMessage
 */

/**
 * Generates a realistic-looking ServiceNow change ticket number for
 * demo/offline use, in the standard `CHG00xxxxx` format.
 *
 * @returns {string}
 */
function generateMockTicketNumber() {
  const sequence = Math.floor(10000 + Math.random() * 89999);
  return `CHG00${sequence}`;
}

/**
 * Produces a short pseudo sys_id, used only by the mock transport to
 * make the simulated response body look structurally accurate.
 *
 * @returns {string}
 */
function generateMockSysId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

/**
 * Encodes a username/password pair as a Basic Authentication header
 * value.
 *
 * @param {string} username
 * @param {string} password
 * @returns {string}
 */
function buildBasicAuthHeader(username, password) {
  const credentials = `${username}:${password}`;
  const encoded =
    typeof btoa === 'function' ? btoa(credentials) : Buffer.from(credentials, 'utf-8').toString('base64');
  return `Basic ${encoded}`;
}

/**
 * Simulates a ServiceNow Table API POST without making any network
 * call, so the demo works offline and every time reliably. Response
 * shape mirrors the real Table API's `{ result: {...} }` envelope.
 *
 * @param {Object} requestPayload
 * @returns {Promise<ChangeRequestResult>}
 */
async function submitMockChangeRequest(requestPayload) {
  await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS + Math.random() * 350));

  const ticketNumber = generateMockTicketNumber();
  const responseBody = {
    result: {
      sys_id: generateMockSysId(),
      number: ticketNumber,
      state: '-5',
      approval: requestPayload.approval,
      category: requestPayload.category,
      short_description: requestPayload.short_description,
      requested_by: requestPayload.requested_by,
      opened_at: new Date().toISOString(),
    },
  };

  return {
    ok: true,
    status: 201,
    statusText: 'Created (Simulated)',
    ticketNumber,
    requestPayload,
    responseBody,
    errorMessage: null,
  };
}

/**
 * Issues a real POST request against a ServiceNow instance's Table
 * API using Basic Authentication.
 *
 * Note: ServiceNow instances must have CORS explicitly enabled for
 * the calling origin, or the browser will block this request before
 * it ever reaches the network tab. That failure surfaces to the
 * caller as a normal `errorMessage` rather than an uncaught exception.
 *
 * @param {ServiceNowConfig} config
 * @param {Object} requestPayload
 * @returns {Promise<ChangeRequestResult>}
 */
async function submitLiveChangeRequest(config, requestPayload) {
  const { instanceUrl, username, password } = config;

  if (!instanceUrl || !username || !password) {
    return {
      ok: false,
      status: 0,
      statusText: 'Configuration Incomplete',
      ticketNumber: null,
      requestPayload,
      responseBody: null,
      errorMessage: 'Instance URL, username, and password/API key are all required in Live Mode.',
    };
  }

  const normalizedUrl = instanceUrl.trim().replace(/\/+$/, '');
  const endpoint = `${normalizedUrl}${CHANGE_REQUEST_ENDPOINT}`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: buildBasicAuthHeader(username, password),
      },
      body: JSON.stringify(requestPayload),
    });

    let responseBody = null;
    try {
      responseBody = await response.json();
    } catch {
      responseBody = null;
    }

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText || (response.ok ? 'OK' : 'Request Failed'),
      ticketNumber: responseBody?.result?.number ?? null,
      requestPayload,
      responseBody,
      errorMessage: response.ok
        ? null
        : responseBody?.error?.message || `ServiceNow responded with ${response.status} ${response.statusText}`,
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      statusText: 'Network Error',
      ticketNumber: null,
      requestPayload,
      responseBody: null,
      errorMessage:
        error instanceof Error
          ? `${error.message} — browsers block cross-origin requests to ServiceNow unless CORS is explicitly enabled for this instance/origin.`
          : 'Unknown network error occurred while contacting ServiceNow.',
    };
  }
}

/**
 * Dispatches a Change Request to ServiceNow using either the mock or
 * live transport, depending on the supplied configuration's `mode`.
 *
 * @param {ServiceNowConfig} config
 * @param {Object} requestPayload
 * @returns {Promise<ChangeRequestResult>}
 */
export async function submitChangeRequest(config, requestPayload) {
  if (config.mode === 'live') {
    return submitLiveChangeRequest(config, requestPayload);
  }
  return submitMockChangeRequest(requestPayload);
}

export default submitChangeRequest;
