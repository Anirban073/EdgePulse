
import { useCallback, useEffect, useState } from "react";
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
  Bell,
  RefreshCw,
  Play,
  Timer,
  Radio,
  MapPin,
  Gauge,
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
} from "recharts";

import { useNodeHealth } from "./hooks/useNodeHealth";

// Previous comparative benchmark results
const benchmarkData = [
  { node: "EDGE", latency: 15.615 },
  { node: "FOG", latency: 18.316 },
  { node: "CLOUD", latency: 20.143 },
];

const NODE_CONFIG = [
  { id: "edge", name: "EDGE", endpoint: "/api/edge/process" },
  { id: "fog", name: "FOG", endpoint: "/api/fog/process" },
  { id: "cloud", name: "CLOUD", endpoint: "/api/cloud/process" },
];

// Generate traffic data for five regional junctions
function generateRegionalJunctions() {
  return Array.from({ length: 5 }, (_, index) => ({
    intersection_id: `JUNCTION_${String(index + 1).padStart(2, "0")}`,
    vehicle_count: Math.floor(Math.random() * 61),
    queue_length: Math.floor(Math.random() * 31),
    avg_speed_kmph: Number((Math.random() * 55 + 5).toFixed(2)),
    emergency_vehicle: Math.random() < 0.08,
  }));
}

// Reusable statistic card
function StatCard({ title, value, subtitle, icon: Icon, color }) {
  const colorClasses = {
    cyan: "text-cyan-400",
    blue: "text-blue-400",
    violet: "text-violet-400",
    emerald: "text-emerald-400",
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon size={20} className={colorClasses[color]} />
      </div>
      <h2 className="mt-3 text-2xl font-bold text-white">{value}</h2>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

// Individual node processing result
function ResultCard({ result }) {
  const successful = result.status === "success";
  const trafficResult = result.data?.result;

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
          <p className="mt-4 text-sm text-slate-400">Traffic Status</p>
          <p className="mt-1 font-semibold text-cyan-400">
            {trafficResult?.traffic_status ?? "N/A"}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-slate-500">Signal</p>
              <p
                className={`mt-1 font-bold ${
                  trafficResult?.recommended_signal === "GREEN"
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {trafficResult?.recommended_signal ?? "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Backend Time</p>
              <p className="mt-1 font-semibold text-white">
                {result.data.processing_time_ms} ms
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-800 pt-3">
            <p className="text-xs text-slate-500">
              HTTP Round-trip Latency
            </p>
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

// Individual junction analysis card
function JunctionCard({ junction }) {
  const result = junction.result;
  const emergency = result.emergency_priority;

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
          <h4 className="font-bold text-white">
            {junction.intersection_id}
          </h4>
        </div>

        <span
          className={`rounded-full bg-slate-800 px-2 py-1 text-xs ${statusColor}`}
        >
          {result.traffic_status}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-500">Vehicles</p>
          <p className="mt-1 font-bold text-white">
            {result.vehicle_count}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Queue Length</p>
          <p className="mt-1 font-bold text-white">
            {result.queue_length}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Average Speed</p>
          <p className="mt-1 font-bold text-white">
            {result.average_speed} km/h
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Signal</p>
          <p
            className={`mt-1 font-bold ${
              result.recommended_signal === "GREEN"
                ? "text-emerald-400"
                : "text-red-400"
            }`}
          >
            {result.recommended_signal}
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

function App() {
  const [activeTab, setActiveTab] = useState("Overview");

  const [emergency, setEmergency] = useState(false);
  const [simulating, setSimulating] = useState(false);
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

  // Fetch persistent regional history from PostgreSQL through FOG API
  const fetchRegionalHistory = useCallback(async () => {
    setHistoryLoading(true);

    try {
      const response = await fetch(
        "/api/fog/regional/history?region_id=REGION_01&limit=10"
      );

      if (!response.ok) {
        throw new Error(`History API failed: HTTP ${response.status}`);
      }

      const data = await response.json();

      // API returns newest first. Reverse for chronological chart display.
      setRegionalHistory(
        data.history
          .slice()
          .reverse()
          .map((item) => ({
            run: item.id,
            id: item.id,
            vehicles: item.total_vehicles,
            queue: item.total_queue_length,
            latency: item.processing_time_ms,
            emergency: item.emergency_junctions,
            createdAt: item.created_at,
          }))
      );

      setRegionalError("");
    } catch (error) {
      setRegionalError(error.message || "Unable to load regional history");
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // Load database history automatically when dashboard opens
  useEffect(() => {
    fetchRegionalHistory();
  }, [fetchRegionalHistory]);

  const activeNodes = nodes.filter(
    (node) => node.status === "online"
  ).length;

  const successfulResults = trafficResults.filter(
    (item) => item.status === "success"
  );

  const averageLatency =
    successfulResults.length > 0
      ? successfulResults.reduce(
          (sum, item) => sum + item.latency,
          0
        ) / successfulResults.length
      : null;

  // Generate traffic and send identical data to EDGE, FOG and CLOUD
  async function generateAndProcessTraffic(forceEmergency = false) {
    if (simulating) return;

    setSimulating(true);
    setSimulationError("");
    setTrafficResults([]);
    setEmergency(forceEmergency);

    try {
      const simulatorResponse = await fetch("/api/edge/simulate", {
        method: "POST",
      });

      if (!simulatorResponse.ok) {
        throw new Error(
          `Traffic simulator failed: HTTP ${simulatorResponse.status}`
        );
      }

      const simulatorData = await simulatorResponse.json();

      const traffic = {
        ...simulatorData.input,
        emergency_vehicle: forceEmergency
          ? true
          : simulatorData.input.emergency_vehicle,
      };

      setTrafficInput(traffic);

      const requests = NODE_CONFIG.map(async (node) => {
        const startTime = performance.now();

        try {
          const response = await fetch(node.endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(traffic),
          });

          const latency = performance.now() - startTime;

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const data = await response.json();

          return {
            node: node.name,
            status: "success",
            latency,
            data,
          };
        } catch (error) {
          return {
            node: node.name,
            status: "failed",
            latency: null,
            error: error.message || "Connection failed",
          };
        }
      });

      const results = await Promise.all(requests);
      setTrafficResults(results);

      const successful = results.filter(
        (item) => item.status === "success"
      );

      if (successful.length > 0) {
        const historyEntry = {
          time: new Date().toLocaleTimeString(),
          edge:
            successful.find((item) => item.node === "EDGE")?.latency ??
            null,
          fog:
            successful.find((item) => item.node === "FOG")?.latency ??
            null,
          cloud:
            successful.find((item) => item.node === "CLOUD")?.latency ??
            null,
        };

        setLatencyHistory((previous) =>
          [...previous, historyEntry].slice(-10)
        );
      }
    } catch (error) {
      setSimulationError(
        error.message || "Unable to generate traffic"
      );
    } finally {
      setSimulating(false);
      refreshNodes();
    }
  }

  // Run regional simulation and refresh database history
  async function runRegionalSimulation() {
    if (regionalLoading) return;

    setRegionalLoading(true);
    setRegionalError("");

    try {
      const junctions = generateRegionalJunctions();

      const response = await fetch("/api/fog/process/regional", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          region_id: "REGION_01",
          junctions,
        }),
      });

      if (!response.ok) {
        throw new Error(`Regional API failed: HTTP ${response.status}`);
      }

      const data = await response.json();

      setRegionalResult(data);

      // Fetch saved records from PostgreSQL instead of local state
      await fetchRegionalHistory();
    } catch (error) {
      setRegionalError(
        error.message || "Regional simulation failed"
      );
    } finally {
      setRegionalLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-200">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-800 bg-[#0b1220] p-6 lg:block">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-cyan-500/15 p-2 text-cyan-400">
            <Activity size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">EdgePulse</h1>
            <p className="text-xs text-slate-500">
              SMART TRAFFIC SYSTEM
            </p>
          </div>
        </div>

        <p className="mb-3 mt-10 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Main Menu
        </p>

        {[
          "Overview",
          "Live Traffic",
          "Node Monitoring",
          "Benchmarks",
        ].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
              activeTab === tab
                ? "bg-cyan-500/10 text-cyan-400"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            <Activity size={17} />
            {tab}
          </button>
        ))}

        <div className="absolute bottom-6 left-6 right-6 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck size={18} />
            <span className="text-sm font-semibold">
              System Monitoring
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            EdgePulse monitoring interface
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#080d18]/95 px-5 py-4 backdrop-blur md:px-8">
          <div>
            <p className="text-xs text-slate-500">
              TRAFFIC MANAGEMENT / DASHBOARD
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              {activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 text-xs text-emerald-400 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              SYSTEM ACTIVE
            </div>

            <button
              title="Notifications"
              className="rounded-lg border border-slate-700 p-2 text-slate-400"
            >
              <Bell size={19} />
            </button>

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
          {/* Hero */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-cyan-900/50 bg-gradient-to-r from-cyan-950/50 to-slate-900 p-6 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-medium text-cyan-400">
                EDGE COMPUTING INTELLIGENCE
              </p>
              <h1 className="mt-2 text-2xl font-bold text-white md:text-3xl">
                Smart Traffic Control Center
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                Distributed Edge • Fog • Cloud Architecture
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
              <Activity size={18} />
              Live Node Monitoring
            </div>
          </section>

          {/* KPI cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Active Nodes"
              value={`${activeNodes} / 3`}
              subtitle="Live API health status"
              icon={Network}
              color="cyan"
            />

            <StatCard
              title="Total Vehicles"
              value={trafficInput ? trafficInput.vehicle_count : "--"}
              subtitle="Latest simulated junction"
              icon={Car}
              color="blue"
            />

            <StatCard
              title="Average Latency"
              value={
                averageLatency !== null
                  ? `${averageLatency.toFixed(2)} ms`
                  : "--"
              }
              subtitle="Successful API round-trip average"
              icon={Clock3}
              color="violet"
            />

            <StatCard
              title="Successful Nodes"
              value={
                trafficResults.length > 0
                  ? `${successfulResults.length} / 3`
                  : "--"
              }
              subtitle="Latest traffic processing run"
              icon={ShieldCheck}
              color="emerald"
            />
          </section>

          {/* Live traffic simulation */}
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
                  Generate one traffic input and process identical data
                  through EDGE, FOG and CLOUD.
                </p>
              </div>

              <button
                onClick={() => generateAndProcessTraffic(false)}
                disabled={simulating}
                className="flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {simulating ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Play size={17} />
                    Generate & Process Traffic
                  </>
                )}
              </button>
            </div>

            {simulationError && (
              <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                <AlertTriangle size={18} className="mr-2 inline" />
                {simulationError}
              </div>
            )}

            {trafficInput && (
              <div className="mt-6">
                <h4 className="mb-3 text-sm font-semibold text-white">
                  Generated Traffic Input
                </h4>

                <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                  {[
                    {
                      label: "Intersection",
                      value: trafficInput.intersection_id,
                    },
                    {
                      label: "Vehicles",
                      value: trafficInput.vehicle_count,
                    },
                    {
                      label: "Queue Length",
                      value: trafficInput.queue_length,
                    },
                    {
                      label: "Avg Speed",
                      value: `${trafficInput.avg_speed_kmph} km/h`,
                    },
                    {
                      label: "Emergency",
                      value: trafficInput.emergency_vehicle ? "YES" : "NO",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-slate-800 bg-slate-950 p-3"
                    >
                      <p className="text-xs text-slate-500">
                        {item.label}
                      </p>
                      <p className="mt-2 break-words text-sm font-bold text-white">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-3 break-all text-xs text-slate-500">
                  Timestamp: {trafficInput.timestamp}
                </p>
              </div>
            )}
          </section>

          {/* Processing results */}
          {trafficResults.length > 0 && (
            <section>
              <div className="mb-4">
                <h3 className="text-lg font-bold text-white">
                  Node Processing Results
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Results from the same generated traffic input
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                {trafficResults.map((result) => (
                  <ResultCard key={result.node} result={result} />
                ))}
              </div>
            </section>
          )}

          {/* Node monitoring */}
          <section>
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Live Node Monitoring
                </h3>
                <p className="text-xs text-slate-500">
                  Automatic health check every 5 seconds
                </p>

                {lastUpdated && (
                  <p className="mt-1 text-xs text-slate-500">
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
              {nodes.map((node) => {
                const Icon =
                  node.id === "edge"
                    ? Cpu
                    : node.id === "fog"
                      ? Server
                      : Cloud;

                const online = node.status === "online";
                const checking = node.status === "checking";

                return (
                  <div
                    key={node.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="rounded-lg bg-slate-800 p-3 text-cyan-400">
                        <Icon size={23} />
                      </div>

                      <span
                        className={`flex items-center gap-2 text-xs ${
                          online
                            ? "text-emerald-400"
                            : checking
                              ? "text-yellow-400"
                              : "text-red-400"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            online
                              ? "bg-emerald-400"
                              : checking
                                ? "bg-yellow-400"
                                : "bg-red-400"
                          }`}
                        />
                        {node.status.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="mt-4 font-bold text-white">
                      {node.name}
                    </h4>

                    <p className="mt-1 text-xs text-slate-500">
                      {node.id === "edge"
                        ? "Local Intersection"
                        : node.id === "fog"
                          ? "Regional Processing"
                          : "Central Processing"}
                    </p>

                    <div className="mt-5 flex justify-between border-t border-slate-800 pt-4 text-sm">
                      <span className="text-slate-500">Health</span>
                      <span
                        className={
                          online
                            ? "text-emerald-400"
                            : checking
                              ? "text-yellow-400"
                              : "text-red-400"
                        }
                      >
                        {online
                          ? "Operational"
                          : checking
                            ? "Checking..."
                            : "Unavailable"}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-600">
                      Port: {node.port}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Latency charts */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h3 className="font-bold text-white">
                Live Latency Performance
              </h3>
              <p className="mb-5 mt-1 text-xs text-slate-500">
                Actual browser-to-API round-trip measurements • ms
              </p>

              <div className="h-64">
                {latencyHistory.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={latencyHistory}>
                      <CartesianGrid
                        stroke="#263244"
                        strokeDasharray="3 3"
                      />
                      <XAxis
                        dataKey="time"
                        stroke="#64748b"
                        fontSize={10}
                      />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          background: "#111827",
                          border: "1px solid #334155",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="edge"
                        name="EDGE"
                        stroke="#22d3ee"
                        strokeWidth={2}
                        connectNulls
                      />
                      <Line
                        type="monotone"
                        dataKey="fog"
                        name="FOG"
                        stroke="#a78bfa"
                        strokeWidth={2}
                        connectNulls
                      />
                      <Line
                        type="monotone"
                        dataKey="cloud"
                        name="CLOUD"
                        stroke="#60a5fa"
                        strokeWidth={2}
                        connectNulls
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <Timer size={30} className="text-slate-600" />
                    <p className="mt-3 text-sm text-slate-400">
                      No live measurements yet
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Run a traffic simulation to populate this chart
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3 flex gap-5 text-xs">
                <span className="text-cyan-400">● EDGE</span>
                <span className="text-violet-400">● FOG</span>
                <span className="text-blue-400">● CLOUD</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h3 className="font-bold text-white">
                Average Latency Comparison
              </h3>
              <p className="mb-5 mt-1 text-xs text-slate-500">
                Previous comparative benchmark • milliseconds
              </p>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={benchmarkData}>
                    <CartesianGrid
                      stroke="#263244"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="node"
                      stroke="#64748b"
                      fontSize={11}
                    />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: "#111827",
                        border: "1px solid #334155",
                      }}
                    />
                    <Bar
                      dataKey="latency"
                      fill="#22d3ee"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Emergency priority */}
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
                className="flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Zap size={17} />
                {simulating
                  ? "Processing Emergency..."
                  : "Run Emergency Test"}
              </button>
            </div>

            {emergency && (
              <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
                <div className="flex items-center gap-3">
                  <AlertTriangle size={22} />
                  <div>
                    <p className="font-bold">
                      Emergency vehicle detected
                    </p>
                    <p className="text-xs">
                      Emergency traffic sent to EDGE, FOG and CLOUD.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Regional traffic management */}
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
                  Generate fresh traffic for five junctions and analyze
                  regional traffic conditions through the FOG Gateway.
                </p>
              </div>

              <button
                onClick={runRegionalSimulation}
                disabled={regionalLoading}
                className="flex items-center justify-center gap-2 rounded-lg bg-violet-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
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

            {regionalError && (
              <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                <AlertTriangle size={18} className="mr-2 inline" />
                {regionalError}
              </div>
            )}

            {/* Latest regional result */}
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
                      {
                        label: "Total Junctions",
                        value: regionalResult.total_junctions,
                        icon: MapPin,
                      },
                      {
                        label: "Total Vehicles",
                        value: regionalResult.total_vehicles,
                        icon: Car,
                      },
                      {
                        label: "Total Queue",
                        value: regionalResult.total_queue_length,
                        icon: Activity,
                      },
                      {
                        label: "Average Speed",
                        value: `${regionalResult.average_speed_kmph} km/h`,
                        icon: Gauge,
                      },
                      {
                        label: "Emergency Junctions",
                        value: regionalResult.emergency_junctions,
                        icon: AlertTriangle,
                      },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.label}
                          className="rounded-lg border border-slate-800 bg-slate-950 p-3"
                        >
                          <Icon size={18} className="text-violet-400" />
                          <p className="mt-3 text-xs text-slate-500">
                            {item.label}
                          </p>
                          <p className="mt-1 text-lg font-bold text-white">
                            {item.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 border-t border-violet-500/20 pt-4">
                    <p className="text-xs text-slate-400">
                      FOG Backend Processing Time
                    </p>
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
                    {regionalResult.junction_details.map((junction) => (
                      <JunctionCard
                        key={junction.intersection_id}
                        junction={junction}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PostgreSQL-backed history */}
            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-5">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h4 className="font-bold text-white">
                    Regional Traffic History
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    Last 10 saved simulation records • PostgreSQL
                  </p>
                </div>

                <button
                  onClick={fetchRegionalHistory}
                  disabled={historyLoading}
                  className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-violet-300 hover:bg-slate-800 disabled:opacity-50"
                >
                  <RefreshCw
                    size={14}
                    className={historyLoading ? "animate-spin" : ""}
                  />
                  Refresh History
                </button>
              </div>

              {historyLoading && regionalHistory.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">
                  Loading saved history from database...
                </p>
              ) : regionalHistory.length > 0 ? (
                <>
                  <div className="mb-4 flex flex-wrap gap-3 text-xs">
                    <span className="rounded-lg bg-slate-900 px-3 py-2 text-slate-400">
                      Records loaded:{" "}
                      <strong className="text-white">
                        {regionalHistory.length}
                      </strong>
                    </span>
                    <span className="rounded-lg bg-slate-900 px-3 py-2 text-emerald-400">
                      <ShieldCheck size={13} className="mr-1 inline" />
                      Database connected
                    </span>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={regionalHistory}>
                        <CartesianGrid
                          stroke="#263244"
                          strokeDasharray="3 3"
                        />
                        <XAxis
                          dataKey="run"
                          stroke="#64748b"
                          label={{
                            value: "Database Record ID",
                            position: "insideBottom",
                            offset: -5,
                            fill: "#64748b",
                          }}
                        />
                        <YAxis stroke="#64748b" />
                        <Tooltip
                          contentStyle={{
                            background: "#111827",
                            border: "1px solid #334155",
                          }}
                          labelFormatter={(value) => `Record #${value}`}
                        />
                        <Line
                          type="monotone"
                          dataKey="vehicles"
                          name="Vehicles"
                          stroke="#22d3ee"
                          strokeWidth={2}
                          dot={{ r: 4 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="queue"
                          name="Queue Length"
                          stroke="#a78bfa"
                          strokeWidth={2}
                          dot={{ r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-5 text-xs">
                    <span className="text-cyan-400">● Vehicles</span>
                    <span className="text-violet-400">● Queue Length</span>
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
                        {regionalHistory
                          .slice()
                          .reverse()
                          .map((item) => (
                            <tr
                              key={item.id}
                              className="border-b border-slate-800/70"
                            >
                              <td className="p-3 text-white">
                                #{item.id}
                              </td>
                              <td className="p-3 text-cyan-400">
                                {item.vehicles}
                              </td>
                              <td className="p-3 text-violet-400">
                                {item.queue}
                              </td>
                              <td className="p-3 text-white">
                                {Number(item.latency).toFixed(4)} ms
                              </td>
                              <td className="p-3 text-white">
                                {item.emergency}
                              </td>
                              <td className="whitespace-nowrap p-3 text-xs text-slate-400">
                                {item.createdAt
                                  ? new Date(item.createdAt).toLocaleString()
                                  : "N/A"}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-slate-800 p-5 text-center">
                  <DatabasePlaceholder />
                  <p className="mt-3 text-sm text-slate-400">
                    No regional simulation records found.
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Run a regional simulation to save the first record.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-slate-800 pt-5 text-center text-xs text-slate-600">
            EdgePulse • Edge Computing Based Intelligent Smart Traffic
            Management & Performance Benchmarking System
          </footer>
        </div>
      </main>
    </div>
  );
}

// Small placeholder icon for empty database history
function DatabasePlaceholder() {
  return (
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 text-violet-400">
      <Server size={22} />
    </div>
  );
}

export default App;
