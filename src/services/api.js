const requestJson = async (endpoint, options = {}) => {
  let response;
  try {
    response = await fetch(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    const networkError = new Error(
      'Unable to reach the booking server. Please ensure the application is running or connect with us directly on WhatsApp.'
    );
    networkError.code = 'NETWORK_ERROR';
    throw networkError;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error(
      data?.message || 'Request could not be completed. Please try again.'
    );
    err.status = response.status;
    err.code = data?.code || 'API_ERROR';
    err.fieldErrors = data?.errors || null;
    throw err;
  }

  return data;
};

export const submitBooking = (payload) =>
  requestJson('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const submitContact = (payload) =>
  requestJson('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const checkApiHealth = () => requestJson('/api/health', { method: 'GET' });
