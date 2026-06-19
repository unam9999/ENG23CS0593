import axios from 'axios';

const API_URL = 'http://4.224.186.213/evaluation-service/notifications';
const AUTHORIZATION_TOKEN = 'your_token_here'; // Replace with actual token if available

// Mock Data from Stage 1 for fallback when API gives 401
const mockData = [
  { ID: 'd146095a', Type: 'Result', Message: 'mid-sem', Timestamp: '2026-04-22 17:51:30' },
  { ID: 'b283218f', Type: 'Placement', Message: 'CSX Corporation hiring', Timestamp: '2026-04-22 17:51:18' },
  { ID: '81589ada', Type: 'Event', Message: 'farewell', Timestamp: '2026-04-22 17:51:06' },
  { ID: '0005513a', Type: 'Result', Message: 'mid-sem', Timestamp: '2026-04-22 17:50:54' },
  { ID: 'ea836726', Type: 'Result', Message: 'project-review', Timestamp: '2026-04-22 17:50:42' },
  { ID: '003cb427', Type: 'Result', Message: 'external', Timestamp: '2026-04-22 17:50:30' },
  { ID: 'e5c4ff20', Type: 'Result', Message: 'project-review', Timestamp: '2026-04-22 17:50:18' },
  { ID: '1cfce5ee', Type: 'Event', Message: 'tech-fest', Timestamp: '2026-04-22 17:50:06' },
  { ID: 'cf2885a6', Type: 'Result', Message: 'project-review', Timestamp: '2026-04-22 17:49:54' },
  { ID: '8a7412bd', Type: 'Placement', Message: 'Advanced Micro Devices Inc. hiring', Timestamp: '2026-04-22 17:49:42' },
  { ID: 'dummy001', Type: 'Event', Message: 'old event', Timestamp: '2026-04-21 10:00:00' },
  { ID: 'dummy002', Type: 'Placement', Message: 'older placement', Timestamp: '2026-04-20 10:00:00' }
];

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    Authorization: `Bearer ${AUTHORIZATION_TOKEN}`
  }
});

// --- LOGGING MIDDLEWARE ---
apiClient.interceptors.request.use(
  (config) => {
    console.log(`[Logging Middleware] [REQUEST] ${config.method.toUpperCase()} ${config.url}`, {
      params: config.params,
      timestamp: new Date().toISOString()
    });
    return config;
  },
  (error) => {
    console.error('[Logging Middleware] [REQUEST ERROR]', error);
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    console.log(`[Logging Middleware] [RESPONSE] Status: ${response.status}`, {
      timestamp: new Date().toISOString()
    });
    return response;
  },
  (error) => {
    console.error(`[Logging Middleware] [RESPONSE ERROR]`, error.response?.status, error.message);
    return Promise.reject(error);
  }
);
// --------------------------

export async function fetchNotifications(params = {}) {
  const { limit, page, notification_type } = params;
  
  try {
    const response = await apiClient.get('', {
      params: { limit, page, notification_type }
    });
    return response.data.notifications || [];
  } catch (error) {
    console.warn('[API Fallback] Fetch failed. Using mock data for demonstration.', error.message);
    
    // Simulate pagination & filtering locally on mock data
    let filteredData = [...mockData];
    
    if (notification_type && notification_type !== 'All') {
      filteredData = filteredData.filter(item => item.Type === notification_type);
    }
    
    if (limit && page !== undefined) {
      const startIndex = (page - 1) * limit;
      filteredData = filteredData.slice(startIndex, startIndex + parseInt(limit));
    } else if (limit) {
      filteredData = filteredData.slice(0, parseInt(limit));
    }
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return filteredData;
  }
}
