import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 1. Create instance with no hardcoded baseURL
const api = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, 
});

// 2. REQUEST INTERCEPTOR
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('access');
    const tenantUrl = await AsyncStorage.getItem('tenant_api_url'); 

    // Inject dynamic tenant URL
    if (tenantUrl) {
      config.baseURL = tenantUrl;
    } else if (!config.baseURL) {
      return Promise.reject(new Error("No Company Workspace URL configured."));
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    console.log(`\n🚀 [API REQUEST] ${config.method.toUpperCase()} ${config.baseURL}${config.url}`);
    if (config.data) {
      console.log(`📦 [REQUEST DATA]`, JSON.stringify(config.data, null, 2));
    }
    
    return config;
  },
  (error) => {
    console.log(`❌ [API REQUEST ERROR]`, error);
    return Promise.reject(error);
  }
);

// 3. RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => {
    console.log(`✅ [API SUCCESS] ${response.status} from ${response.config.url}`);

    if (response.data && Array.isArray(response.data.results)) {
      console.log(`[API Fix] Unwrapping pagination for: ${response.config.url}`);
      response.data = response.data.results; 
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // --- 🛠 DEEP DEBUGGER BLOCK START ---
    console.log("\n--- 🛠 NETWORK DEBUGGER 🛠 ---");
    if (error.response) {
      console.log(`❌ SERVER ERROR STATUS: ${error.response.status}`);
      console.log(`🛑 ERROR DATA:`, JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.log("❌ NO RESPONSE RECEIVED (Network Error)");
      console.log("POSSIBLE CAUSES:");
      console.log("1. SSL Certificate Name Mismatch (Wildcard does not cover sub-subdomain)");
      console.log("2. CORS policy on Django is blocking the mobile origin");
      console.log("3. The server at " + originalRequest.baseURL + " is unreachable.");
      console.log(`🔍 MESSAGE: ${error.message}`);
    } else {
      console.log("❌ REQUEST SETUP ERROR:", error.message);
    }
    console.log("-----------------------------\n");
    // --- 🛠 DEEP DEBUGGER BLOCK END ---

    // 401 Unauthorized - Token Refresh Logic
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      console.log(`🔄 [API REFRESH] Attempting to refresh token...`);
      
      const refreshToken = await AsyncStorage.getItem('refresh');
      const tenantUrl = await AsyncStorage.getItem('tenant_api_url');

      if (refreshToken && tenantUrl) {
        try {
          const res = await axios.post(`${tenantUrl}users/token/refresh/`, { 
            refresh: refreshToken 
          });
          
          await AsyncStorage.setItem('access', res.data.access);
          originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
          
          console.log(`✅ [API REFRESH SUCCESS] Retrying original request.`);
          return api(originalRequest);
        } catch (err) {
          console.log(`❌ [API REFRESH FAILED] Clearing storage.`);
          await AsyncStorage.multiRemove(['access', 'refresh', 'tenant_api_url']);
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;