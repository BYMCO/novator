const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('auth_token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    const error = await response.json();
    throw new Error(error.error || 'API request failed');
  }

  return response.json();
};

export const ledgerAPI = {
  getBalance: (userId, accountType) =>
    apiCall(`/ledger/balance?user_id=${userId}&type=${accountType}`),

  getTransactionHistory: (userId, limit = 50, offset = 0) =>
    apiCall(`/ledger/transactions?user_id=${userId}&limit=${limit}&offset=${offset}`),

  getLedgerHistory: (accountId, limit = 100) =>
    apiCall(`/ledger/history?account_id=${accountId}&limit=${limit}`),

  createBarterTransaction: (buyerId, sellerId, amountCents, description) =>
    apiCall('/transactions/barter', {
      method: 'POST',
      body: JSON.stringify({
        buyer_user_id: buyerId,
        seller_user_id: sellerId,
        amount_cents: amountCents,
        description,
      }),
    }),

  confirmTransaction: (transactionId) =>
    apiCall(`/transactions/${transactionId}/confirm`, { method: 'POST' }),
};

export const paymentAPI = {
  generatePaymentIntent: (transactionId) =>
    apiCall('/payments/intent', {
      method: 'POST',
      body: JSON.stringify({ transaction_id: transactionId }),
    }),

  generateQRCode: (paymentIntentId) =>
    apiCall(`/payments/qr/${paymentIntentId}`),

  confirmPayment: (paymentIntentId) =>
    apiCall(`/payments/${paymentIntentId}/confirm`, { method: 'POST' }),

  getPaymentStatus: (paymentIntentId) =>
    apiCall(`/payments/${paymentIntentId}/status`),
};

export const creditLineAPI = {
  getCreditLine: (userId) =>
    apiCall(`/credit-lines/${userId}`),

  requestCreditLine: (userId, amountCents) =>
    apiCall('/credit-lines', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        total_limit_cents: amountCents,
      }),
    }),

  approveCreditLine: (creditLineId, approved) =>
    apiCall(`/credit-lines/${creditLineId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ approved }),
    }),
};

export const medicalAPI = {
  submitRequest: (userId, symptoms) =>
    apiCall('/medical/triage', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        symptoms,
      }),
    }),

  getTriageResult: (requestId) =>
    apiCall(`/medical/triage/${requestId}`),
};
