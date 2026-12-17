
import { useCallback, useEffect, useState } from "react";

const NODE_CONFIG = [
  {
    id: "edge",
    name: "EDGE NODE",
    description: "Local Intersection",
    port: 8001,
    url: import.meta.env.VITE_EDGE_API_URL,
  },
  {
    id: "fog",
    name: "FOG GATEWAY",
    description: "Regional Processing",
    port: 8002,
    url: import.meta.env.VITE_FOG_API_URL,
  },
  {
    id: "cloud",
    name: "CLOUD NODE",
    description: "Central Processing",
    port: 8003,
    url: import.meta.env.VITE_CLOUD_API_URL,
  },
];

const POLLING_INTERVAL = 15000;
const REQUEST_TIMEOUT = 10000;

const initialNodes = NODE_CONFIG.map((node) => ({
  ...node,
  status: "checking",
  health: "Checking...",
  lastChecked: null,
  error: null,
}));

async function checkNode(node) {
  if (!node.url) {
    return {
      ...node,
      status: "offline",
      health: "URL not configured",
      error: "Missing environment variable",
      lastChecked: new Date().toISOString(),
    };
  }

  const baseUrl = node.url.replace(/\/+$/, "");

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT
    );

    try {
      const response = await fetch(`${baseUrl}/health`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      return {
        ...node,
        status: "online",
        health:
          data.status ||
          data.health ||
          "Healthy",
        details: data,
        error: null,
        lastChecked: new Date().toISOString(),
      };
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    return {
      ...node,
      status: "offline",
      health: "Unavailable",
      error:
        error.name === "AbortError"
          ? "Request timed out"
          : error.message || "Connection failed",
      lastChecked: new Date().toISOString(),
    };
  }
}

export default function useNodeHealth() {
  const [nodes, setNodes] = useState(initialNodes);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshNodes = useCallback(async () => {
    setIsRefreshing(true);

    try {
      const results = await Promise.all(
        NODE_CONFIG.map((node) => checkNode(node))
      );

      setNodes(results);
      setLastUpdated(new Date());
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refreshNodes();

    const intervalId = setInterval(() => {
      refreshNodes();
    }, POLLING_INTERVAL);

    return () => clearInterval(intervalId);
  }, [refreshNodes]);

  const activeNodes = nodes.filter(
    (node) => node.status === "online"
  ).length;

  return {
    nodes,
    lastUpdated,
    isRefreshing,
    activeNodes,
    totalNodes: NODE_CONFIG.length,
    refreshNodes,
  };
}
