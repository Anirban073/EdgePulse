
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Server,
  Cloud,
  Cpu,
  Car,
  Clock3,
  AlertTriangle,
  ShieldCheck,
  Zap,
  Network,
  RefreshCw,
  Play,
  Timer,
  Radio,
  MapPin,
  Gauge,
  BarChart3,
  LayoutDashboard,
  RadioTower,
  Map,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  AreaChart,
  Area,
} from "recharts";

import { useNodeHealth } from "./hooks/useNodeHealth";

// Render service URLs from Vercel Environment Variables
const API = {
  edge: import.meta.env.VITE_EDGE_API_URL?.replace(/\/+$/, ""),
  fog: import.meta.env.VITE_FOG_API_URL?.replace(/\/+$/, ""),
  cloud: import.meta.env.VITE_CLOUD_API_URL?.replace(/\/+$/, ""),
};

const NODES = [
  { id: "edge", name: "EDGE NODE", shortName: "EDGE", port: 8001, url: API.edge },
  { id: "fog", name: "FOG GATEWAY", shortName: "FOG", port: 8002, url: API.fog },
  { id: "cloud", name: "CLOUD NODE", shortName: "CLOUD", port: 8003, url: API.cloud },
];

const benchmarkData = [
  { node: "EDGE", latency: 15.615 },
  { node: "FOG", latency: 18.316 },
  { node: "CLOUD", latency: 20.143 },
];

const NAV_ITEMS = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Live Traffic", icon: RadioTower },
  { name: "Traffic Heatmap", icon: Map },
  { name: "Analytics", icon: BarChart3 },
  { name: "Node Monitoring", icon: Server },
  { name: "Benchmarks", icon: Activity },
];

function generateRegionalJunctions() {
  return Array.from({ length: 5 }, (_, index) => ({
    intersection_id: `JUNCTION_${String(index + 1).padStart(2, "0")}`,
    vehicle_count: Math.floor(Math.random() * 61),
    queue_length: Math.floor(Math.random() * 31),
    avg_speed_kmph: Number((Math.random() * 55 + 5).toFixed(2)),
    emergency_vehicle: Math.random() < 0.08,
  }));
}

async function readResponse(response) {
  if (!response.ok) {
    let detail = "";
    try {
      const body = await response.json();
      detail = body.detail || body.message || "";
    } catch {
      // Response did not contain JSON.
    }

    throw new Error(
      `HTTP ${response.status}${detail ? `: ${detail}` : ""}`
    );
  }

  return response.json();
}

function StatCard({ title, value, subtitle, icon: Icon, color = "cyan" }) {
  const colors = {
    cyan: "text-cyan-400",
    blue: "text-blue-400",
    violet: "text-violet-400",
    emerald: "text-emerald-400",
    red: "text-red-400",
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon size={20} className={colors[color]} />
      </div>
      <h2 className="mt-3 text-2xl font-bold text-white">{value}</h2>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}

function ErrorMessage({ message }) {
  if (!message) return null;

  return (
    <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
      <AlertTriangle size={17} className="mr-2 inline" />
      {message}
    </div>
  );
}

function ResultCard({ result }) {
  const successful = result.status === "success";
  const traffic = result.data?.result || {};

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-white">{result.node}</h4>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            successful
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-red-500/10 text-red-400"
          }`}
        >
          {successful ? "SUCCESS" : "FAILED"}
        </span>
      </div>

      {successful ? (
        <>
          <p className="mt-4 text-xs text-slate-500">Traffic Status</p>
          <p className="mt-1 font-semibold text-cyan-400">
            {traffic.traffic_status || "N/A"}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-slate-500">Recommended Signal</p>
              <p className="mt-1 font-bold text-white">
                {traffic.recommended_signal || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Backend Time</p>
              <p className="mt-1 font-bold text-white">
                {result.data.processing_time_ms ?? "N/A"} ms
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-800 pt-3">
            <p className="text-xs text-slate-500">Browser Round-trip Latency</p>
            <p className="mt-1 text-lg font-bold text-violet-400">
              {result.latency.toFixed(2)} ms
            </p>
          </div>
        </>
      ) : (
        <p className="mt-4 break-words text-sm text-red-400">
          {result.error}
        </p>
      )}
    </div>
  );
}

function JunctionCard({ junction }) {
  const result = junction.result || {};
  const emergency = Boolean(result.emergency_priority);

  const statusColor = emergency
    ? "text-red-400"
    : result.traffic_status === "HIGH CONGESTION"
      ? "text-orange-400"
      : result.traffic_status === "MODERATE CONGESTION"
        ? "text-yellow-400"
        : "text-emerald-400";

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin size={17} className="text-cyan-400" />
          <h4 className="font-bold text-white">{junction.intersection_id}</h4>
        </div>
        <span className={`rounded-full bg-slate-800 px-2 py-1 text-xs ${statusColor}`}>
          {result.traffic_status || "UNKNOWN"}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-500">Vehicles</p>
          <p className="mt-1 font-bold text-white">{result.vehicle_count ?? "N/A"}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Queue Length</p>
          <p className="mt-1 font-bold text-white">{result.queue_length ?? "N/A"}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Average Speed</p>
          <p className="mt-1 font-bold text-white">
            {result.average_speed ?? "N/A"} km/h
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Signal</p>
          <p className="mt-1 font-bold text-white">
            {result.recommended_signal || "N/A"}
          </p>
        </div>
      </div>

      {emergency && (
        <p className="mt-3 text-xs font-semibold text-red-400">
          Emergency priority active
        </p>
      )}
    </div>
  );
}

function NodeCard({ node }) {
  const Icon =
    node.id === "edge" ? Cpu : node.id === "fog" ? Server : Cloud;

  const online = node.status === "online";
  const checking = node.status === "checking";

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-5">
      <div className="flex items-center justify-between">
        <div className="rounded-lg bg-slate-800 p-3 text-cyan-400">
          <Icon size={23} />
        </div>

        <span
          className={`flex items-center gap-2 text-xs font-semibold ${
            online ? "text-emerald-400" : checking ? "text-yellow-400" : "text-red-400"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              online ? "bg-emerald-400" : checking ? "bg-yellow-400" : "bg-red-400"
            }`}
          />
          {node.status.toUpperCase()}
        </span>
      </div>

      <h4 className="mt-4 font-bold text-white">{node.name}</h4>
      <p className="mt-1 text-xs text-slate-500">{node.description}</p>

      <div className="mt-5 flex justify-between border-t border-slate-800 pt-4 text-sm">
        <span className="text-slate-500">Health</span>
        <span className={online ? "text-emerald-400" : "text-red-400"}>
          {online ? "Operational" : checking ? "Checking..." : "Unavailable"}
        </span>
      </div>

      <p className="mt-2 text-xs text-slate-600">Port: {node.port}</p>

      {node.error && (
        <p className="mt-2 break-words text-xs text-red-400">{node.error}</p>
      )}
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState("Overview");

  const [simulating, setSimulating] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [trafficInput, setTrafficInput] = useState(null);
  const [trafficResults, setTrafficResults] = useState([]);
  const [simulationError, setSimulationError] = useState("");

  const [latencyHistory, setLatencyHistory] = useState([]);

  const [regionalResult, setRegionalResult] = useState(null);
  const [regionalLoading, setRegionalLoading] = useState(false);
  const [regionalError, setRegionalError] = useState("");
  const [regionalHistory, setRegionalHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const { nodes, lastUpdated, refreshNodes } = useNodeHealth();

  const activeNodes = nodes.filter((node) => node.status === "online").length;

  const successfulResults = trafficResults.filter(
    (item) => item.status === "success"
  );

  const averageLatency = successfulResults.length
    ? successfulResults.reduce((sum, item) => sum + item.latency, 0) /
      successfulResults.length
    : null;

  const regionalChartData = useMemo(
    () => regionalHistory,
    [regionalHistory]
  );

  // Load saved regional records from the FOG service.
  const fetchRegionalHistory = useCallback(async () => {
    if (!API.fog) {
      setRegionalError("FOG API URL is not configured in Vercel.");
      return;
    }

    setHistoryLoading(true);

    try {
      const response = await fetch(
        `${API.fog}/regional/history?region_id=REGION_01&limit=10`
      );

      const data = await readResponse(response);

      setRegionalHistory(
        (data.history || [])
          .slice()
          .reverse()
          .map((item) => ({
            id: item.id,
            run: item.id,
            vehicles: item.total_vehicles,
            queue: item.total_queue_length,
            latency: item.processing_time_ms,
            emergency: item.emergency_junctions,
            createdAt: item.created_at,
          }))
      );

      setRegionalError("");
    } catch (error) {
      setRegionalError(
        `Unable to load regional history: ${error.message}`
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRegionalHistory();
  }, [fetchRegionalHistory]);

  // Generate traffic using the EDGE simulator and send the same input
  // to EDGE, FOG and CLOUD processing endpoints.
  async function generateAndProcessTraffic(forceEmergency = false) {
    if (simulating) return;

    if (!API.edge || !API.fog || !API.cloud) {
      setSimulationError(
        "One or more API URLs are missing. Check Vercel Environment Variables."
      );
      return;
    }

    setSimulating(true);
    setSimulationError("");
    setTrafficResults([]);
    setEmergency(forceEmergency);

    try {
      const simulatorResponse = await fetch(`${API.edge}/simulate`, {
        method: "POST",
      });

      const simulatorData = await readResponse(simulatorResponse);

      if (!simulatorData.input) {
        throw new Error("EDGE simulator did not return traffic input.");
      }

      const traffic = {
        ...simulatorData.input,
        emergency_vehicle: forceEmergency
          ? true
          : Boolean(simulatorData.input.emergency_vehicle),
      };

      setTrafficInput(traffic);

      const requests = NODES.map(async (node) => {
        const startTime = performance.now();

        try {
          const response = await fetch(`${node.url}/process`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(traffic),
          });

          const data = await readResponse(response);
          const latency = performance.now() - startTime;

          return {
            node: node.shortName,
            status: "success",
            latency,
            data,
          };
        } catch (error) {
          return {
            node: node.shortName,
            status: "failed",
            latency: 0,
            error: error.message || "Connection failed",
          };
        }
      });

      const results = await Promise.all(requests);
      setTrafficResults(results);

      const successful = results.filter(
        (item) => item.status === "success"
      );

      if (successful.length) {
        setLatencyHistory((previous) =>
          [
            ...previous,
            {
              time: new Date().toLocaleTimeString(),
              edge: successful.find((item) => item.node === "EDGE")?.latency ?? null,
              fog: successful.find((item) => item.node === "FOG")?.latency ?? null,
              cloud: successful.find((item) => item.node === "CLOUD")?.latency ?? null,
            },
          ].slice(-10)
        );
      }
    } catch (error) {
      setSimulationError(error.message || "Unable to generate traffic.");
    } finally {
      setSimulating(false);
      refreshNodes();
    }
  }

  // Send five junctions to the FOG regional processing endpoint.
  async function runRegionalSimulation() {
    if (regionalLoading) return;

    if (!API.fog) {
      setRegionalError("FOG API URL is not configured in Vercel.");
      return;
    }

    setRegionalLoading(true);
    setRegionalError("");

    try {
      const response = await fetch(`${API.fog}/process/regional`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          region_id: "REGION_01",
          junctions: generateRegionalJunctions(),
        }),
      });

      const data = await readResponse(response);
      setRegionalResult(data);

      await fetchRegionalHistory();
    } catch (error) {
      setRegionalError(
        `Regional simulation failed: ${error.message}`
      );
    } finally {
      setRegionalLoading(false);
    }
  }

  const trafficHeatmap = useMemo(() => {
    if (!regionalResult?.junction_details) return [];

    return regionalResult.junction_details.map((junction) => ({
      name: junction.intersection_id,
      vehicles: junction.result?.vehicle_count ?? 0,
      queue: junction.result?.queue_length ?? 0,
      speed: junction.result?.average_speed ?? 0,
      status: junction.result?.traffic_status ?? "UNKNOWN",
    }));
  }, [regionalResult]);

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-200">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 border-r border-slate-800 bg-[#0b1220] p-6 lg:block">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-cyan-500/15 p-2 text-cyan-400">
            <Activity size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">EdgePulse</h1>
            <p className="text-xs text-slate-500">INTELLIGENT TRAFFIC SYSTEM</p>
          </div>
        </div>

        <p className="mb-3 mt-10 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Command Center
        </p>

        {NAV_ITEMS.map(({ name, icon: Icon }) => (
          <button
            key={name}
            onClick={() => setActiveTab(name)}
            className={`mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
              activeTab === name
                ? "bg-cyan-500/10 text-cyan-400"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}

        <div className="absolute bottom-6 left-6 right-6 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck size={18} />
            <span className="text-sm font-semibold">System Monitoring</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            EDGE • FOG • CLOUD architecture
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:ml-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#080d18]/95 px-5 py-4 backdrop-blur md:px-8">
          <div>
            <p className="text-xs text-slate-500">EDGEPULSE / COMMAND CENTER</p>
            <h2 className="mt-1 text-xl font-bold text-white">{activeTab}</h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 text-xs text-emerald-400 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              MONITORING ACTIVE
            </div>
            <button
              onClick={refreshNodes}
              title="Refresh node status"
              className="rounded-lg border border-slate-700 p-2 text-cyan-400 hover:bg-slate-800"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-8">
          {/* Overview */}
          {activeTab === "Overview" && (
            <>
              <section className="rounded-2xl border border-cyan-900/50 bg-gradient-to-r from-cyan-950/50 to-slate-900 p-6">
                <p className="text-sm font-medium text-cyan-400">
                  EDGE COMPUTING INTELLIGENCE
                </p>
                <h1 className="mt-2 text-2xl font-bold text-white md:text-3xl">
                  Smart Traffic Command Center
                </h1>
                <p className="mt-2 text-sm text-slate-400">
                  Distributed Edge • Fog • Cloud Architecture
                </p>
                <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                  <Activity size={18} />
                  {activeNodes} of 3 nodes currently online
                </div>
              </section>

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Active Nodes"
                  value={`${activeNodes} / 3`}
                  subtitle="Live API health status"
                  icon={Network}
                  color="cyan"
                />
                <StatCard
                  title="Latest Vehicles"
                  value={trafficInput?.vehicle_count ?? "--"}
                  subtitle="Latest simulated junction"
                  icon={Car}
                  color="blue"
                />
                <StatCard
                  title="Average Latency"
                  value={averageLatency !== null ? `${averageLatency.toFixed(2)} ms` : "--"}
                  subtitle="Browser-to-API round trip"
                  icon={Clock3}
                  color="violet"
                />
                <StatCard
                  title="Successful Nodes"
                  value={trafficResults.length ? `${successfulResults.length} / 3` : "--"}
                  subtitle="Latest processing run"
                  icon={ShieldCheck}
                  color="emerald"
                />
              </section>

              <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <SectionTitle
                  title="EDGE–FOG–CLOUD Infrastructure"
                  subtitle="Current node health overview"
                />
                <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
                  {nodes.map((node) => (
                    <NodeCard key={node.id} node={node} />
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <SectionTitle
                  title="Regional Traffic Snapshot"
                  subtitle="Latest saved regional simulation"
                />
                {regionalHistory.length ? (
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                      title="Total Vehicles"
                      value={regionalHistory[regionalHistory.length - 1].vehicles}
                      subtitle="Latest regional record"
                      icon={Car}
                      color="cyan"
                    />
                    <StatCard
                      title="Queue Length"
                      value={regionalHistory[regionalHistory.length - 1].queue}
                      subtitle="Total regional queue"
                      icon={Activity}
                      color="violet"
                    />
                    <StatCard
                      title="FOG Processing"
                      value={`${Number(regionalHistory[regionalHistory.length - 1].latency).toFixed(4)} ms`}
                      subtitle="Backend processing time"
                      icon={Timer}
                      color="emerald"
                    />
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-slate-500">
                    No regional history available yet.
                  </p>
                )}
              </section>
            </>
          )}

          {/* Live Traffic */}
          {activeTab === "Live Traffic" && (
            <>
              <section className="rounded-xl border border-cyan-900/40 bg-slate-900/70 p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <Radio size={20} className="text-cyan-400" />
                      <h3 className="text-lg font-bold text-white">
                        Live Traffic Simulation
                      </h3>
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      One EDGE-generated traffic input is sent to all three nodes.
                    </p>
                  </div>

                  <button
                    onClick={() => generateAndProcessTraffic(false)}
                    disabled={simulating}
                    className="flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                  >
                    {simulating ? (
                      <>
                        <RefreshCw size={17} className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Play size={17} />
                        Generate Traffic
                      </>
                    )}
                  </button>
                </div>

                <ErrorMessage message={simulationError} />

                {trafficInput && (
                  <div className="mt-6">
                    <h4 className="mb-3 text-sm font-semibold text-white">
                      Generated Traffic Input
                    </h4>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                      {[
                        { label: "Intersection", value: trafficInput.intersection_id },
                        { label: "Vehicles", value: trafficInput.vehicle_count },
                        { label: "Queue Length", value: trafficInput.queue_length },
                        { label: "Average Speed", value: `${trafficInput.avg_speed_kmph} km/h` },
                        { label: "Emergency", value: trafficInput.emergency_vehicle ? "YES" : "NO" },
                      ].map((item) => (
                        <div key={item.label} className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                          <p className="text-xs text-slate-500">{item.label}</p>
                          <p className="mt-2 break-words text-sm font-bold text-white">{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {trafficResults.length > 0 && (
                <section>
                  <SectionTitle
                    title="Node Processing Results"
                    subtitle="Results from identical traffic input"
                  />
                  <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
                    {trafficResults.map((result) => (
                      <ResultCard key={result.node} result={result} />
                    ))}
                  </div>
                </section>
              )}

              <section className="rounded-xl border border-red-900/40 bg-slate-900/70 p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={20} className="text-red-400" />
                      <h3 className="font-bold text-white">
                        Emergency Vehicle Priority
                      </h3>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Sends emergency_vehicle=true to all three processing nodes.
                    </p>
                  </div>

                  <button
                    onClick={() => generateAndProcessTraffic(true)}
                    disabled={simulating}
                    className="flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-3 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-50"
                  >
                    <Zap size={17} />
                    {simulating ? "Processing..." : "Run Emergency Test"}
                  </button>
                </div>

                {emergency && (
                  <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                    Emergency traffic input has been generated and submitted.
                  </p>
                )}
              </section>

              <section className="rounded-xl border border-violet-900/40 bg-slate-900/70 p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <Network size={21} className="text-violet-400" />
                      <h3 className="text-lg font-bold text-white">
                        Dynamic Regional Traffic Management
                      </h3>
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      Generate five junctions and analyze regional conditions through FOG.
                    </p>
                  </div>

                  <button
                    onClick={runRegionalSimulation}
                    disabled={regionalLoading}
                    className="flex items-center justify-center gap-2 rounded-lg bg-violet-500 px-5 py-3 text-sm font-bold text-white hover:bg-violet-400 disabled:opacity-50"
                  >
                    {regionalLoading ? (
                      <>
                        <RefreshCw size={17} className="animate-spin" />
                        Processing Region...
                      </>
                    ) : (
                      <>
                        <Play size={17} />
                        Run Regional Simulation
                      </>
                    )}
                  </button>
                </div>

                <ErrorMessage message={regionalError} />

                {regionalResult && (
                  <div className="mt-6 space-y-5">
                    <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-5">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                            Regional Analysis Completed
                          </p>
                          <h4 className="mt-2 text-xl font-bold text-white">
                            {regionalResult.region_id}
                          </h4>
                          <p className="mt-1 text-xs text-slate-400">
                            Database record ID: {regionalResult.id ?? "N/A"}
                          </p>
                        </div>
                        <span className="rounded-full bg-orange-500/15 px-4 py-2 text-sm font-bold text-orange-400">
                          {regionalResult.regional_traffic_status}
                        </span>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
                        {[
                          { label: "Junctions", value: regionalResult.total_junctions, icon: MapPin },
                          { label: "Vehicles", value: regionalResult.total_vehicles, icon: Car },
                          { label: "Total Queue", value: regionalResult.total_queue_length, icon: Activity },
                          { label: "Average Speed", value: `${regionalResult.average_speed_kmph} km/h`, icon: Gauge },
                          { label: "Emergency", value: regionalResult.emergency_junctions, icon: AlertTriangle },
                        ].map((item) => {
                          const Icon = item.icon;
                          return (
                            <div key={item.label} className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                              <Icon size={18} className="text-violet-400" />
                              <p className="mt-3 text-xs text-slate-500">{item.label}</p>
                              <p className="mt-1 text-lg font-bold text-white">{item.value}</p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-4 border-t border-violet-500/20 pt-4">
                        <p className="text-xs text-slate-400">FOG Backend Processing Time</p>
                        <p className="mt-1 font-bold text-violet-300">
                          {regionalResult.processing_time_ms} ms
                        </p>
                      </div>
                    </div>

                    <div>
                      <h4 className="mb-3 font-bold text-white">
                        Junction-wise Traffic Analysis
                      </h4>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {(regionalResult.junction_details || []).map((junction) => (
                          <JunctionCard key={junction.intersection_id} junction={junction} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Regional database history */}
                <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-5">
                  <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h4 className="font-bold text-white">Regional Traffic History</h4>
                      <p className="mt-1 text-xs text-slate-500">
                        Last 10 saved simulation records • PostgreSQL
                      </p>
                    </div>
                    <button
                      onClick={fetchRegionalHistory}
                      disabled={historyLoading}
                      className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-violet-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                      <RefreshCw size={14} className={historyLoading ? "animate-spin" : ""} />
                      Refresh History
                    </button>
                  </div>

                  {historyLoading && regionalHistory.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-400">
                      Loading saved history...
                    </p>
                  ) : regionalHistory.length > 0 ? (
                    <>
                      <div className="mb-4 flex flex-wrap gap-3 text-xs">
                        <span className="rounded-lg bg-slate-900 px-3 py-2 text-slate-400">
                          Records loaded: <strong className="text-white">{regionalHistory.length}</strong>
                        </span>
                        <span className="rounded-lg bg-slate-900 px-3 py-2 text-emerald-400">
                          <ShieldCheck size={13} className="mr-1 inline" />
                          Database connected
                        </span>
                      </div>

                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={regionalChartData}>
                            <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                            <XAxis dataKey="run" stroke="#64748b" />
                            <YAxis stroke="#64748b" />
                            <Tooltip contentStyle={{ background: "#111827", border: "1px solid #334155" }} />
                            <Line type="monotone" dataKey="vehicles" name="Vehicles" stroke="#22d3ee" strokeWidth={2} />
                            <Line type="monotone" dataKey="queue" name="Queue Length" stroke="#a78bfa" strokeWidth={2} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="mt-5 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-slate-800 text-xs text-slate-500">
                            <tr>
                              <th className="p-3">DB ID</th>
                              <th className="p-3">Vehicles</th>
                              <th className="p-3">Queue</th>
                              <th className="p-3">FOG Time</th>
                              <th className="p-3">Emergency</th>
                              <th className="p-3">Saved At</th>
                            </tr>
                          </thead>
                          <tbody>
                            {regionalHistory.slice().reverse().map((item) => (
                              <tr key={item.id} className="border-b border-slate-800/70">
                                <td className="p-3 text-white">#{item.id}</td>
                                <td className="p-3 text-cyan-400">{item.vehicles}</td>
                                <td className="p-3 text-violet-400">{item.queue}</td>
                                <td className="p-3 text-white">{Number(item.latency).toFixed(4)} ms</td>
                                <td className="p-3 text-white">{item.emergency}</td>
                                <td className="whitespace-nowrap p-3 text-xs text-slate-400">
                                  {item.createdAt ? new Date(item.createdAt).toLocaleString() : "N/A"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <p className="py-8 text-center text-sm text-slate-400">
                      No regional simulation records found. Run a simulation to save the first record.
                    </p>
                  )}
                </div>
              </section>
            </>
          )}

          {/* Traffic Heatmap */}
          {activeTab === "Traffic Heatmap" && (
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <SectionTitle
                title="Regional Traffic Heatmap"
                subtitle="Junction congestion visualization from the latest regional simulation"
              />

              {trafficHeatmap.length ? (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {trafficHeatmap.map((junction) => {
                    const high = junction.status.includes("HIGH");
                    const moderate = junction.status.includes("MODERATE");
                    const color = high
                      ? "border-red-500/40 bg-red-500/10 text-red-400"
                      : moderate
                        ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-400"
                        : "border-emerald-500/40 bg-emerald-500/10 text-emerald-400";

                    return (
                      <div key={junction.name} className={`rounded-xl border p-5 ${color}`}>
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold">{junction.name}</h4>
                          <MapPin size={20} />
                        </div>
                        <p className="mt-4 text-sm font-semibold">{junction.status}</p>
                        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                          <p>Vehicles: <strong>{junction.vehicles}</strong></p>
                          <p>Queue: <strong>{junction.queue}</strong></p>
                          <p className="col-span-2">Speed: <strong>{junction.speed} km/h</strong></p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-6 rounded-lg border border-slate-800 p-6 text-center text-sm text-slate-400">
                  Run a regional simulation in Live Traffic to populate the heatmap.
                </p>
              )}
            </section>
          )}

          {/* Analytics */}
          {activeTab === "Analytics" && (
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <SectionTitle title="Regional Vehicle Analytics" subtitle="Vehicle and queue trends from saved database records" />
                <div className="mt-5 h-72">
                  {regionalHistory.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={regionalChartData}>
                        <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                        <XAxis dataKey="run" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip contentStyle={{ background: "#111827", border: "1px solid #334155" }} />
                        <Area type="monotone" dataKey="vehicles" name="Vehicles" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.12} />
                        <Area type="monotone" dataKey="queue" name="Queue" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.12} />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="flex h-full items-center justify-center text-sm text-slate-500">
                      No regional data available yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <SectionTitle title="Latest Regional Records" subtitle="Recent FOG processing records" />
                <div className="mt-5 space-y-3">
                  {regionalHistory.slice().reverse().slice(0, 5).map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-3">
                      <div>
                        <p className="font-semibold text-white">Record #{item.id}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.createdAt ? new Date(item.createdAt).toLocaleString() : "N/A"}
                        </p>
                      </div>
                      <div className="text-right text-sm">
                        <p className="text-cyan-400">{item.vehicles} vehicles</p>
                        <p className="text-violet-400">{item.queue} queue</p>
                      </div>
                    </div>
                  ))}
                  {!regionalHistory.length && (
                    <p className="text-sm text-slate-500">No records available.</p>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Node Monitoring */}
          {activeTab === "Node Monitoring" && (
            <section>
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <SectionTitle title="Live Node Monitoring" subtitle="Health status retrieved from the deployed Render services" />
                  {lastUpdated && (
                    <p className="mt-2 text-xs text-slate-500">
                      Last updated: {lastUpdated.toLocaleTimeString()}
                    </p>
                  )}
                </div>
                <button
                  onClick={refreshNodes}
                  className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm text-cyan-400 hover:bg-slate-800"
                >
                  <RefreshCw size={16} />
                  Refresh Nodes
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                {nodes.map((node) => (
                  <NodeCard key={node.id} node={node} />
                ))}
              </div>
            </section>
          )}

          {/* Benchmarks */}
          {activeTab === "Benchmarks" && (
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <SectionTitle title="Live Latency Performance" subtitle="Browser-to-API round-trip measurements • milliseconds" />
                <div className="mt-5 h-64">
                  {latencyHistory.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={latencyHistory}>
                        <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                        <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" />
                        <Tooltip contentStyle={{ background: "#111827", border: "1px solid #334155" }} />
                        <Line type="monotone" dataKey="edge" name="EDGE" stroke="#22d3ee" strokeWidth={2} connectNulls />
                        <Line type="monotone" dataKey="fog" name="FOG" stroke="#a78bfa" strokeWidth={2} connectNulls />
                        <Line type="monotone" dataKey="cloud" name="CLOUD" stroke="#60a5fa" strokeWidth={2} connectNulls />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <Timer size={30} className="text-slate-600" />
                      <p className="mt-3 text-sm text-slate-400">No live measurements yet</p>
                      <p className="mt-1 text-xs text-slate-600">Run a traffic simulation to populate this chart</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <SectionTitle title="Previous Benchmark Comparison" subtitle="Previously recorded comparative benchmark results • milliseconds" />
                <div className="mt-5 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={benchmarkData}>
                      <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                      <XAxis dataKey="node" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <Tooltip contentStyle={{ background: "#111827", border: "1px solid #334155" }} />
                      <Bar dataKey="latency" name="Average Latency" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          )}

          <footer className="border-t border-slate-800 pt-5 text-center text-xs text-slate-600">
            EdgePulse • Edge Computing Based Intelligent Smart Traffic Management & Performance Benchmarking System
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
