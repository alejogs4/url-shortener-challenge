import axios from "axios";

const getApiUrl = () => {
  // Check if we're on the server (SSR context)
  // In Node.js/SSR, process.env is always available
  if (typeof window === "undefined") {
    // Server-side: use API_URL for container-to-container communication
    const serverApiUrl = process.env.API_URL;
    if (serverApiUrl) {
      return serverApiUrl;
    }

    return process.env.VITE_API_URL || "http://localhost:3001";
  }

  return import.meta.env.VITE_API_URL || "http://localhost:3001";
};

const getApiUrlValue = () => getApiUrl();

export interface ShortenUrlResponse {
  shortenedUrl: string;
  shortCode: string;
}

export interface UrlStatsResponse {
  url: string;
  shortenedURL: string;
  stats: {
    clickCount: number;
  };
}

export interface ListUrlsResponse {
  urls: Array<{
    url: string;
    shortenedURL: string;
    stats: {
      clickCount: number;
    };
  }>;
  total: number;
  page: number;
  limit: number;
}

export async function shortenUrl(url: string): Promise<ShortenUrlResponse> {
  try {
    const API_URL = getApiUrlValue();
    const response = await axios.post<ShortenUrlResponse>(`${API_URL}/shorten`, { url });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
        const API_URL = getApiUrlValue();
        throw new Error(`Cannot connect to backend server at ${API_URL}. Please make sure the backend is running.`);
      }
      if (error.response) {
        const errorMessage = error.response.data?.error || `Failed to shorten URL: ${error.response.status} ${error.response.statusText}`;
        throw new Error(errorMessage);
      }
    }
    throw error instanceof Error ? error : new Error("Failed to shorten URL");
  }
}

export async function getUrlByCode(code: string): Promise<string> {
  try {
    const API_URL = getApiUrlValue();
    const response = await axios.get(`${API_URL}/${code}`, {
      maxRedirects: 0,
      validateStatus: (status) => status === 302 || status === 404,
    });

    if (response.status === 404) {
      throw new Error("URL not found");
    }

    if (response.status === 302) {
      // Axios normalizes headers to lowercase
      const location = response.headers.location || response.headers["location"];
      if (location) {
        return Array.isArray(location) ? location[0] : location;
      }
    }

    throw new Error("Failed to get URL");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error("URL not found");
      }
      if (error.response?.status === 302) {
        const location = error.response.headers.location || error.response.headers["location"];
        if (location) {
          return Array.isArray(location) ? location[0] : location;
        }
      }
      if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
        const API_URL = getApiUrlValue();
        throw new Error(`Cannot connect to backend server at ${API_URL}. Please make sure the backend is running.`);
      }
    }
    throw error instanceof Error ? error : new Error("Failed to get URL");
  }
}

export async function getUrlStats(code: string): Promise<UrlStatsResponse> {
  try {
    const API_URL = getApiUrlValue();
    const response = await axios.get<UrlStatsResponse>(`${API_URL}/stats/${code}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
        const API_URL = getApiUrlValue();
        throw new Error(`Cannot connect to backend server at ${API_URL}. Please make sure the backend is running.`);
      }
      if (error.response) {
        const errorMessage = error.response.data?.error || "Failed to get stats";
        throw new Error(errorMessage);
      }
    }
    throw error instanceof Error ? error : new Error("Failed to get stats");
  }
}

export async function listUrls(
  page: number = 1,
  limit: number = 10
): Promise<ListUrlsResponse> {
  try {
    const API_URL = getApiUrlValue();
    const response = await axios.get<ListUrlsResponse>(`${API_URL}/url`, {
      params: { page, limit },
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
        const API_URL = getApiUrlValue();
        throw new Error(`Cannot connect to backend server at ${API_URL}. Please make sure the backend is running.`);
      }
      if (error.response) {
        const errorMessage = error.response.data?.error || "Failed to list URLs";
        throw new Error(errorMessage);
      }
    }
    throw error instanceof Error ? error : new Error("Failed to list URLs");
  }
}
