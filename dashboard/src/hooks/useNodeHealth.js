
import { useState, useEffect, useCallback } from "react";

const API_NODES = [
  { id: "edge", name: "EDGE NODE", endpoint: "/api/edge/health", port: 8001 },
  { id: "fog", name: "FOG GATEWAY", endpoint: "/api/fog/health", port: 8002 },
  { id: "cloud", name: "CLOUD NODE", endpoint: "/api/cloud/health", port: 8003 },
];

export function useNodeHealth() {
  const [nodes, setNodes] = useState(
    API_NODES.map((node) => ({ ...node, status: "checking" }))
  );

  const [lastUpdated, setLastUpdated] = useState(null);

  const checkNodes = useCallback(async () => {
    const results = await Promise.all(
      API_NODES.map(async (node) => {
        try {
          const response = await fetch(node.endpoint, {
            signal: AbortSignal.timeout(4000),
          });

          if (!response.ok) throw new Error("Health check failed");

          const data = await response.json();

          return {
            ...node,
            status: data.status === "online" ? "online" : "offline",
          };
        } catch {
          return { ...node, status: "offline" };
        }
      })
    );

    setNodes(results);
    setLastUpdated(new Date());
  }, []);

  useEffect(() => {
    checkNodes();

    const interval = setInterval(checkNodes, 5000);

    return () => clearInterval(interval);
  }, [checkNodes]);

  return { nodes, lastUpdated, refreshNodes: checkNodes };
}
