
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, Server, Cloud, Cpu, Car, Clock3, AlertTriangle,
  ShieldCheck, Zap, Network, Bell, RefreshCw, Play, Timer,
  Radio, MapPin, Gauge, LayoutDashboard, BarChart3, Map,
  TrendingUp, Database, Wifi, ArrowUpRight, Layers
} from "lucide-react";

import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, BarChart, Bar, AreaChart, Area,
  PieChart, Pie, Cell
} from "recharts";

import { useNodeHealth } from "./hooks/useNodeHealth";

const NODE_CONFIG = [
  { id: "edge", name: "EDGE", endpoint: "/api/edge/process" },
  { id: "fog", name: "FOG", endpoint: "/api/fog/process" },
  { id: "cloud", name: "CLOUD", endpoint: "/api/cloud/process" },
];

const benchmarkData = [
  { node: "EDGE", latency: 15.615 },
  { node: "FOG", latency: 18.316 },
  { node: "CLOUD", latency: 20.143 },
];

const COLORS = ["#22d3ee", "#a78bfa", "#f59e0b", "#34d399"];

const NAVIGATION = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Live Traffic", icon: Radio },
  { name: "Traffic Heatmap", icon: Map },
  { name: "Analytics", icon: BarChart3 },
  { name: "Node Monitoring", icon: Server },
  { name: "Benchmarks", icon: TrendingUp },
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

function getCongestionColor(status, emergency = false) {
  if (emergency || status === "HIGH CONGESTION") return "red";
  if (status === "MODERATE CONGESTION") return "yellow";
  return "green";
}

function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-slate-800 bg-slate-900/70 p-5 ${className}`}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-white">{title}</h3>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, color = "cyan" }) {
  const colors = {
    cyan: "text-cyan-400 bg-cyan-500/10",
    blue: "text-blue-400 bg-blue-500/10",
    violet: "text-violet-400 bg-violet-500/10",
    emerald: "text-emerald-400 bg-emerald-500/10",
    orange: "text-orange-400 bg-orange-500/10",
    red: "text-red-400 bg-red-500/10",
    yellow: "text-yellow-400 bg-yellow-500/10",
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-slate-600">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className={`rounded-xl p-2.5 ${colors[color]}`}>
          <Icon size={20} />
        </div>
      </div>
      <h2 className="mt-4 text-2xl font-bold text-white">{value}</h2>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function ResultCard({ result }) {
  const successful = result.status === "success";
  const traffic = result.data?.result;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-white">{result.node}</h4>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          successful ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
        }`}>
          {successful ? "SUCCESS" : "FAILED"}
        </span>
      </div>

      {successful ? (
        <>
          <p className="mt-4 text-sm text-slate-400">Traffic Status</p>
          <p className="mt-1 font-semibold text-cyan-400">
            {traffic?.traffic_status ?? "N/A"}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-slate-500">Signal</p>
              <p className="mt-1 font-bold text-white">
                {traffic?.recommended_signal ?? "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Backend Time</p>
              <p className="mt-1 font-bold text-white">
                {result.data.processing_time_ms} ms
              </p>
            </div>
          </div>
          <div className="mt-4 border-t border-slate-800 pt-3">
            <p className="text-xs text-slate-500">HTTP Round-trip Latency</p>
            <p className="mt-1 text-lg font-bold text-violet-400">
              {result.latency.toFixed(2)} ms
            </p>
          </div>
        </>
      ) : (
        <p className="mt-4 break-words text-sm text-red-400">{result.error}</p>
      )}
    </div>
  );
}

function JunctionCard({ junction }) {
  const result = junction.result;
  const level = getCongestionColor(result.traffic_status, result.emergency_priority);

  const color = {
    red: "border-red-500/40 text-red-400 bg-red-500/10",
    yellow: "border-yellow-500/40 text-yellow-400 bg-yellow-500/10",
    green: "border-emerald-500/40 text-emerald-400 bg-emerald-500/10",
  }[level];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin size={17} className="text-cyan-400" />
          <h4 className="font-bold text-white">{junction.intersection_id}</h4>
        </div>
        <span className={`rounded-full border px-2 py-1 text-xs ${color}`}>
          {result.traffic_status}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-500">Vehicles</p>
          <p className="mt-1 font-bold text-white">{result.vehicle_count}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Queue Length</p>
          <p className="mt-1 font-bold text-white">{result.queue_length}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Average Speed</p>
          <p className="mt-1 font-bold text-white">{result.average_speed} km/h</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Signal</p>
          <p className={`mt-1 font-bold ${
            result.recommended_signal === "GREEN" ? "text-emerald-400" : "text-red-400"
          }`}>
            {result.recommended_signal}
          </p>
        </div>
      </div>

      {result.emergency_priority && (
        <p className="mt-3 text-xs font-semibold text-red-400">
          Emergency priority active
        </p>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon = Activity, title, subtitle }) {
  return (
    <div className="flex h-56 flex-col items-center justify-center text-center">
      <Icon size={34} className="text-slate-600" />
      <p className="mt-3 text-sm text-slate-400">{title}</p>
      <p className="mt-1 text-xs text-slate-600">{subtitle}</p>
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

  const fetchRegionalHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const response = await fetch(
        "/api/fog/regional/history?region_id=REGION_01&limit=10"
      );
      if (!response.ok) throw new Error(`History API failed: HTTP ${response.status}`);

      const data = await response.json();
      setRegionalHistory(
        (data.history || []).slice().reverse().map((item) => ({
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

  useEffect(() => {
    fetchRegionalHistory();
  }, [fetchRegionalHistory]);

  const activeNodes = nodes.filter((node) => node.status === "online").length;
  const successfulResults = trafficResults.filter((item) => item.status === "success");

  const averageLatency = successfulResults.length
    ? successfulResults.reduce((sum, item) => sum + item.latency, 0) / successfulResults.length
    : null;

  const junctions = regionalResult?.junction_details || [];

  const regionalTotals = useMemo(() => {
    const totalVehicles = junctions.reduce(
      (sum, item) => sum + Number(item.result?.vehicle_count || 0), 0
    );
    const totalQueue = junctions.reduce(
      (sum, item) => sum + Number(item.result?.queue_length || 0), 0
    );
    const averageSpeed = junctions.length
      ? junctions.reduce((sum, item) => sum + Number(item.result?.average_speed || 0), 0) / junctions.length
      : 0;
    const emergencies = junctions.filter(
      (item) => item.result?.emergency_priority
    ).length;

    return { totalVehicles, totalQueue, averageSpeed, emergencies };
  }, [junctions]);

  const congestionDistribution = useMemo(() => {
    const counts = { Low: 0, Moderate: 0, High: 0 };
    junctions.forEach((item) => {
      const status = item.result?.traffic_status || "";
      if (status === "HIGH CONGESTION") counts.High += 1;
      else if (status === "MODERATE CONGESTION") counts.Moderate += 1;
      else counts.Low += 1;
    });
    return [
      { name: "Low", value: counts.Low },
      { name: "Moderate", value: counts.Moderate },
      { name: "High", value: counts.High },
    ];
  }, [junctions]);

  const latencySamples = latencyHistory.flatMap((entry) =>
    [entry.edge, entry.fog, entry.cloud].filter(
      (value) => typeof value === "number" && Number.isFinite(value)
    )
  ).sort((a, b) => a - b);

  const percentile = (values, p) => {
    if (!values.length) return null;
    const index = Math.ceil((p / 100) * values.length) - 1;
    return values[Math.max(0, index)];
  };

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
        throw new Error(`Traffic simulator failed: HTTP ${simulatorResponse.status}`);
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
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(traffic),
          });

          const latency = performance.now() - startTime;
          if (!response.ok) throw new Error(`HTTP ${response.status}`);

          const data = await response.json();
          return { node: node.name, status: "success", latency, data };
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

      const successful = results.filter((item) => item.status === "success");
      if (successful.length) {
        const historyEntry = {
          time: new Date().toLocaleTimeString(),
          edge: successful.find((item) => item.node === "EDGE")?.latency ?? null,
          fog: successful.find((item) => item.node === "FOG")?.latency ?? null,
          cloud: successful.find((item) => item.node === "CLOUD")?.latency ?? null,
        };
        setLatencyHistory((previous) => [...previous, historyEntry].slice(-30));
      }
    } catch (error) {
      setSimulationError(error.message || "Unable to generate traffic");
    } finally {
      setSimulating(false);
      refreshNodes();
    }
  }

  async function runRegionalSimulation() {
    if (regionalLoading) return;

    setRegionalLoading(true);
    setRegionalError("");

    try {
      const response = await fetch("/api/fog/process/regional", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          region_id: "REGION_01",
          junctions: generateRegionalJunctions(),
        }),
      });

      if (!response.ok) throw new Error(`Regional API failed: HTTP ${response.status}`);

      const data = await response.json();
      setRegionalResult(data);
      await fetchRegionalHistory();
    } catch (error) {
      setRegionalError(error.message || "Regional simulation failed");
    } finally {
      setRegionalLoading(false);
    }
  }

  const chartTooltipStyle = {
    background: "#111827",
    border: "1px solid #334155",
    borderRadius: "10px",
  };

  const navButton = (item) => {
    const Icon = item.icon;
    return (
      <button
        key={item.name}
        onClick={() => setActiveTab(item.name)}
        className={`mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
          activeTab === item.name
            ? "bg-cyan-500/10 text-cyan-400"
            : "text-slate-400 hover:bg-slate-800 hover:text-white"
        }`}
      >
        <Icon size={18} />
        {item.name}
        {activeTab === item.name && <ArrowUpRight size={15} className="ml-auto" />}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-200">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 border-r border-slate-800 bg-[#0b1220] p-5 lg:block">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/15 p-3 text-cyan-400">
            <Activity size={25} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">EdgePulse</h1>
            <p className="text-[10px] tracking-widest text-slate-500">INTELLIGENT TRAFFIC SYSTEM</p>
          </div>
        </div>

        <p className="mb-3 mt-10 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Command Center
        </p>
        {NAVIGATION.map(navButton)}

        <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck size={17} />
            <span className="text-sm font-semibold">System Monitoring</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            EDGE • FOG • CLOUD architecture
          </p>
        </div>
      </aside>

      <main className="lg:ml-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#080d18]/95 px-5 py-4 backdrop-blur md:px-8">
          <div>
            <p className="text-[10px] tracking-widest text-slate-500">
              EDGEPULSE / COMMAND CENTER
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">{activeTab}</h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-xs text-emerald-400 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              MONITORING ACTIVE
            </span>
            <button
              title="Refresh node status"
              onClick={refreshNodes}
              className="rounded-lg border border-slate-700 p-2 text-cyan-400 hover:bg-slate-800"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-8">
          {/* Mobile navigation */}
          <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {NAVIGATION.map((item) => (
              <button
                key={item.name}
                onClick={() => setActiveTab(item.name)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs ${
                  activeTab === item.name
                    ? "bg-cyan-500/15 text-cyan-400"
                    : "bg-slate-900 text-slate-400"
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          {/* OVERVIEW */}
          {activeTab === "Overview" && (
            <>
              <section className="relative overflow-hidden rounded-2xl border border-cyan-900/50 bg-gradient-to-r from-cyan-950/60 via-slate-900 to-slate-900 p-7">
                <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
                <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div>
                    <p className="text-xs font-bold tracking-widest text-cyan-400">
                      EDGE COMPUTING INTELLIGENCE
                    </p>
                    <h1 className="mt-3 text-3xl font-bold text-white md:text-4xl">
                      Smart Traffic<br />Command Center
                    </h1>
                    <p className="mt-3 text-sm text-slate-400">
                      Distributed Edge • Fog • Cloud Architecture
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-5">
                    <div className="flex items-center gap-2 text-emerald-400">
                      <Activity size={20} />
                      <span className="font-semibold">Monitoring System</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      {activeNodes} of 3 nodes currently online
                    </p>
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Active Nodes" value={`${activeNodes} / 3`} subtitle="Live API health status" icon={Network} color="cyan" />
                <StatCard title="Latest Vehicles" value={trafficInput?.vehicle_count ?? "--"} subtitle="Latest simulated junction" icon={Car} color="blue" />
                <StatCard title="Average Latency" value={averageLatency !== null ? `${averageLatency.toFixed(2)} ms` : "--"} subtitle="Latest successful node requests" icon={Clock3} color="violet" />
                <StatCard title="Successful Nodes" value={trafficResults.length ? `${successfulResults.length} / 3` : "--"} subtitle="Latest processing run" icon={ShieldCheck} color="emerald" />
                <StatCard title="Regional Junctions" value={regionalResult?.total_junctions ?? "--"} subtitle="Latest regional simulation" icon={MapPin} color="cyan" />
                <StatCard title="Regional Vehicles" value={regionalResult?.total_vehicles ?? "--"} subtitle="Latest regional total" icon={Car} color="blue" />
                <StatCard title="Emergency Junctions" value={regionalResult?.emergency_junctions ?? "--"} subtitle="Latest regional simulation" icon={AlertTriangle} color="red" />
                <StatCard title="Saved Records" value={regionalHistory.length} subtitle="PostgreSQL history loaded" icon={Database} color="violet" />
              </section>

              <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <Panel title="EDGE–FOG–CLOUD Infrastructure" subtitle="Current node health overview">
                  <div className="space-y-3">
                    {nodes.map((node) => {
                      const Icon = node.id === "edge" ? Cpu : node.id === "fog" ? Server : Cloud;
                      const online = node.status === "online";
                      return (
                        <div key={node.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-slate-800 p-3 text-cyan-400"><Icon size={20} /></div>
                            <div>
                              <p className="font-bold text-white">{node.name}</p>
                              <p className="text-xs text-slate-500">Port: {node.port}</p>
                            </div>
                          </div>
                          <span className={online ? "text-xs font-semibold text-emerald-400" : "text-xs font-semibold text-red-400"}>
                            {node.status.toUpperCase()}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </Panel>

                <Panel title="Recent Latency Performance" subtitle="Browser-to-API round-trip measurements">
                  <div className="h-64">
                    {latencyHistory.length ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={latencyHistory}>
                          <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                          <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                          <YAxis stroke="#64748b" fontSize={10} />
                          <Tooltip contentStyle={chartTooltipStyle} />
                          <Line dataKey="edge" name="EDGE" stroke="#22d3ee" strokeWidth={2} connectNulls />
                          <Line dataKey="fog" name="FOG" stroke="#a78bfa" strokeWidth={2} connectNulls />
                          <Line dataKey="cloud" name="CLOUD" stroke="#60a5fa" strokeWidth={2} connectNulls />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyState icon={Timer} title="No live measurements yet" subtitle="Run a traffic simulation to populate this chart" />
                    )}
                  </div>
                </Panel>
              </section>

              <Panel title="Regional Traffic Snapshot" subtitle="Latest regional simulation result">
                {regionalResult ? (
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <div><p className="text-xs text-slate-500">Region</p><p className="mt-2 font-bold text-white">{regionalResult.region_id}</p></div>
                    <div><p className="text-xs text-slate-500">Vehicles</p><p className="mt-2 font-bold text-cyan-400">{regionalResult.total_vehicles}</p></div>
                    <div><p className="text-xs text-slate-500">Queue</p><p className="mt-2 font-bold text-violet-400">{regionalResult.total_queue_length}</p></div>
                    <div><p className="text-xs text-slate-500">Traffic Status</p><p className="mt-2 font-bold text-orange-400">{regionalResult.regional_traffic_status}</p></div>
                  </div>
                ) : (
                  <EmptyState icon={Layers} title="No regional result yet" subtitle="Run a regional simulation from Live Traffic" />
                )}
              </Panel>
            </>
          )}

          {/* LIVE TRAFFIC */}
          {activeTab === "Live Traffic" && (
            <>
              <Panel
                title="Live Traffic Simulation"
                subtitle="One generated traffic input is sent to EDGE, FOG and CLOUD"
                action={
                  <button onClick={() => generateAndProcessTraffic(false)} disabled={simulating}
                    className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50">
                    {simulating ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />}
                    {simulating ? "Processing..." : "Generate Traffic"}
                  </button>
                }
              >
                {simulationError && <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">{simulationError}</p>}
                {trafficInput ? (
                  <>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                      {[
                        ["Intersection", trafficInput.intersection_id],
                        ["Vehicles", trafficInput.vehicle_count],
                        ["Queue", trafficInput.queue_length],
                        ["Average Speed", `${trafficInput.avg_speed_kmph} km/h`],
                        ["Emergency", trafficInput.emergency_vehicle ? "YES" : "NO"],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                          <p className="text-xs text-slate-500">{label}</p>
                          <p className="mt-2 break-words font-bold text-white">{value}</p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 break-all text-xs text-slate-500">Timestamp: {trafficInput.timestamp}</p>
                  </>
                ) : (
                  <EmptyState icon={Car} title="Waiting for traffic input" subtitle="Generate a simulation to begin processing" />
                )}
              </Panel>

              {trafficResults.length > 0 && (
                <Panel title="Node Processing Results" subtitle="Results from the same generated traffic input">
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                    {trafficResults.map((result) => <ResultCard key={result.node} result={result} />)}
                  </div>
                </Panel>
              )}

              <Panel title="Emergency Vehicle Priority" subtitle="Test emergency_vehicle=true across all three processing nodes">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-red-500/10 p-3 text-red-400"><AlertTriangle size={24} /></div>
                    <div>
                      <p className="font-semibold text-white">Emergency processing test</p>
                      <p className="mt-1 text-xs text-slate-500">Generates a new input with emergency priority enabled</p>
                    </div>
                  </div>
                  <button onClick={() => generateAndProcessTraffic(true)} disabled={simulating}
                    className="rounded-lg bg-red-500 px-5 py-3 text-sm font-bold text-white hover:bg-red-400 disabled:opacity-50">
                    {simulating ? "Processing..." : "Run Emergency Test"}
                  </button>
                </div>
                {emergency && (
                  <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                    Emergency input was sent in the latest processing run.
                  </div>
                )}
              </Panel>

              <Panel title="Dynamic Regional Traffic Management" subtitle="Generate five junctions and analyze regional conditions through the FOG Gateway"
                action={
                  <button onClick={runRegionalSimulation} disabled={regionalLoading}
                    className="flex items-center gap-2 rounded-lg bg-violet-500 px-4 py-3 text-sm font-bold text-white hover:bg-violet-400 disabled:opacity-50">
                    {regionalLoading ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />}
                    {regionalLoading ? "Processing..." : "Run Regional Simulation"}
                  </button>
                }>
                {regionalError && <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">{regionalError}</p>}

                {regionalResult && (
                  <div className="space-y-5">
                    <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs text-violet-300">REGIONAL ANALYSIS COMPLETED</p>
                          <h4 className="mt-2 text-xl font-bold text-white">{regionalResult.region_id}</h4>
                          <p className="mt-1 text-xs text-slate-400">Database record ID: {regionalResult.id ?? "N/A"}</p>
                        </div>
                        <span className="rounded-full bg-orange-500/15 px-4 py-2 text-sm font-bold text-orange-400">{regionalResult.regional_traffic_status}</span>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
                        {[
                          ["Junctions", regionalResult.total_junctions],
                          ["Vehicles", regionalResult.total_vehicles],
                          ["Queue", regionalResult.total_queue_length],
                          ["Avg Speed", `${regionalResult.average_speed_kmph} km/h`],
                          ["Emergencies", regionalResult.emergency_junctions],
                        ].map(([label, value]) => (
                          <div key={label} className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                            <p className="text-xs text-slate-500">{label}</p>
                            <p className="mt-2 text-lg font-bold text-white">{value}</p>
                          </div>
                        ))}
                      </div>
                      <p className="mt-4 text-xs text-slate-400">FOG processing time: {regionalResult.processing_time_ms} ms</p>
                    </div>

                    <div>
                      <h4 className="mb-3 font-bold text-white">Junction-wise Traffic Analysis</h4>
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {junctions.map((junction) => <JunctionCard key={junction.intersection_id} junction={junction} />)}
                      </div>
                    </div>
                  </div>
                )}
              </Panel>

              <Panel title="Regional Traffic History" subtitle="Last 10 saved simulation records • PostgreSQL"
                action={
                  <button onClick={fetchRegionalHistory} disabled={historyLoading}
                    className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-violet-300 hover:bg-slate-800">
                    <RefreshCw size={14} className={historyLoading ? "animate-spin" : ""} /> Refresh
                  </button>
                }>
                {regionalHistory.length ? (
                  <>
                    <div className="mb-4 flex flex-wrap gap-3 text-xs">
                      <span className="rounded-lg bg-slate-950 px-3 py-2 text-slate-400">Records loaded: <strong className="text-white">{regionalHistory.length}</strong></span>
                      <span className="rounded-lg bg-emerald-500/10 px-3 py-2 text-emerald-400"><Database size={13} className="mr-1 inline" /> PostgreSQL history loaded</span>
                    </div>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={regionalHistory}>
                          <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                          <XAxis dataKey="run" stroke="#64748b" />
                          <YAxis stroke="#64748b" />
                          <Tooltip contentStyle={chartTooltipStyle} />
                          <Line dataKey="vehicles" name="Vehicles" stroke="#22d3ee" strokeWidth={2} />
                          <Line dataKey="queue" name="Queue" stroke="#a78bfa" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-5 overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-800 text-xs text-slate-500">
                          <tr>{["DB ID", "Vehicles", "Queue", "FOG Time", "Emergency", "Saved At"].map((x) => <th key={x} className="p-3">{x}</th>)}</tr>
                        </thead>
                        <tbody>
                          {regionalHistory.slice().reverse().map((item) => (
                            <tr key={item.id} className="border-b border-slate-800/70">
                              <td className="p-3 text-white">#{item.id}</td>
                              <td className="p-3 text-cyan-400">{item.vehicles}</td>
                              <td className="p-3 text-violet-400">{item.queue}</td>
                              <td className="p-3 text-white">{Number(item.latency).toFixed(4)} ms</td>
                              <td className="p-3 text-white">{item.emergency}</td>
                              <td className="whitespace-nowrap p-3 text-xs text-slate-400">{item.createdAt ? new Date(item.createdAt).toLocaleString() : "N/A"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <EmptyState icon={Database} title="No regional history found" subtitle="Run a regional simulation to save the first record" />
                )}
              </Panel>
            </>
          )}

          {/* TRAFFIC HEATMAP */}
          {activeTab === "Traffic Heatmap" && (
            <>
              <Panel title="Junction Congestion Heatmap" subtitle="Visual congestion classification based on the latest regional simulation"
                action={
                  <button onClick={runRegionalSimulation} disabled={regionalLoading}
                    className="rounded-lg bg-violet-500 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
                    {regionalLoading ? "Generating..." : "Refresh Traffic Data"}
                  </button>
                }>
                <div className="mb-5 flex flex-wrap gap-4 text-xs">
                  <span className="flex items-center gap-2 text-emerald-400"><span className="h-3 w-3 rounded bg-emerald-500" /> Low congestion</span>
                  <span className="flex items-center gap-2 text-yellow-400"><span className="h-3 w-3 rounded bg-yellow-400" /> Moderate congestion</span>
                  <span className="flex items-center gap-2 text-red-400"><span className="h-3 w-3 rounded bg-red-500" /> High / Emergency</span>
                </div>

                {junctions.length ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {junctions.map((item) => {
                      const result = item.result;
                      const level = getCongestionColor(result.traffic_status, result.emergency_priority);
                      const style = {
                        red: "border-red-500/40 bg-red-500/10",
                        yellow: "border-yellow-500/40 bg-yellow-500/10",
                        green: "border-emerald-500/40 bg-emerald-500/10",
                      }[level];
                      const textColor = {
                        red: "text-red-400",
                        yellow: "text-yellow-400",
                        green: "text-emerald-400",
                      }[level];

                      return (
                        <div key={item.intersection_id} className={`rounded-2xl border p-5 ${style}`}>
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-white">{item.intersection_id}</h4>
                            <span className={`text-xs font-bold ${textColor}`}>{level.toUpperCase()}</span>
                          </div>
                          <div className="mt-5 flex items-end justify-between">
                            <div>
                              <p className="text-xs text-slate-400">Vehicle Count</p>
                              <p className="mt-1 text-3xl font-bold text-white">{result.vehicle_count}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-slate-400">Queue Length</p>
                              <p className={`mt-1 text-2xl font-bold ${textColor}`}>{result.queue_length}</p>
                            </div>
                          </div>
                          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-800">
                            <div className={`h-full rounded-full ${
                              level === "red" ? "bg-red-500" : level === "yellow" ? "bg-yellow-400" : "bg-emerald-500"
                            }`} style={{ width: `${Math.min(100, (Number(result.queue_length) / 30) * 100)}%` }} />
                          </div>
                          <div className="mt-3 flex justify-between text-xs text-slate-400">
                            <span>{result.average_speed} km/h</span>
                            <span>{result.recommended_signal} SIGNAL</span>
                          </div>
                          {result.emergency_priority && <p className="mt-3 text-xs font-bold text-red-400">Emergency priority active</p>}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState icon={Map} title="Heatmap data not available" subtitle="Run a regional simulation to generate junction congestion data" />
                )}
              </Panel>

              <Panel title="Congestion Distribution" subtitle="Distribution of junction classifications in the latest regional result">
                {junctions.length ? (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={congestionDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={55} paddingAngle={4}>
                            {congestionDistribution.map((entry, index) => <Cell key={entry.name} fill={COLORS[index]} />)}
                          </Pie>
                          <Tooltip contentStyle={chartTooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex flex-col justify-center gap-4">
                      {congestionDistribution.map((item, index) => (
                        <div key={item.name} className="flex items-center justify-between rounded-lg bg-slate-950 p-4">
                          <span className="flex items-center gap-3 text-sm text-slate-300"><span className="h-3 w-3 rounded-full" style={{ background: COLORS[index] }} />{item.name}</span>
                          <strong className="text-white">{item.value} junctions</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <EmptyState title="No congestion data" subtitle="Run a regional simulation first" />
                )}
              </Panel>
            </>
          )}

          {/* ANALYTICS */}
          {activeTab === "Analytics" && (
            <>
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Total Vehicles" value={junctions.length ? regionalTotals.totalVehicles : "--"} subtitle="Latest regional simulation" icon={Car} color="cyan" />
                <StatCard title="Total Queue" value={junctions.length ? regionalTotals.totalQueue : "--"} subtitle="Combined junction queue" icon={Activity} color="violet" />
                <StatCard title="Average Speed" value={junctions.length ? `${regionalTotals.averageSpeed.toFixed(1)} km/h` : "--"} subtitle="Across latest junctions" icon={Gauge} color="emerald" />
                <StatCard title="Emergency Junctions" value={junctions.length ? regionalTotals.emergencies : "--"} subtitle="Latest regional simulation" icon={AlertTriangle} color="red" />
              </section>

              <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <Panel title="Junction-wise Vehicle Volume" subtitle="Vehicle count for each simulated junction">
                  {junctions.length ? (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={junctions.map((item) => ({ name: item.intersection_id, vehicles: item.result.vehicle_count }))}>
                          <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                          <YAxis stroke="#64748b" />
                          <Tooltip contentStyle={chartTooltipStyle} />
                          <Bar dataKey="vehicles" name="Vehicles" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : <EmptyState title="No vehicle data" subtitle="Run a regional simulation first" />}
                </Panel>

                <Panel title="Queue Length Comparison" subtitle="Queue length across regional junctions">
                  {junctions.length ? (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={junctions.map((item) => ({ name: item.intersection_id, queue: item.result.queue_length }))}>
                          <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                          <YAxis stroke="#64748b" />
                          <Tooltip contentStyle={chartTooltipStyle} />
                          <Bar dataKey="queue" name="Queue" fill="#a78bfa" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : <EmptyState title="No queue data" subtitle="Run a regional simulation first" />}
                </Panel>

                <Panel title="Average Vehicle Speed" subtitle="Average speed by junction • km/h">
                  {junctions.length ? (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={junctions.map((item) => ({ name: item.intersection_id, speed: item.result.average_speed }))}>
                          <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                          <YAxis stroke="#64748b" />
                          <Tooltip contentStyle={chartTooltipStyle} />
                          <Bar dataKey="speed" name="Average Speed" fill="#34d399" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : <EmptyState title="No speed data" subtitle="Run a regional simulation first" />}
                </Panel>

                <Panel title="Regional History Trend" subtitle="Saved PostgreSQL records • vehicle and queue trend">
                  {regionalHistory.length ? (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={regionalHistory}>
                          <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                          <XAxis dataKey="run" stroke="#64748b" />
                          <YAxis stroke="#64748b" />
                          <Tooltip contentStyle={chartTooltipStyle} />
                          <Area dataKey="vehicles" name="Vehicles" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.12} />
                          <Area dataKey="queue" name="Queue" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.12} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : <EmptyState title="No saved history" subtitle="Regional records will appear here" />}
                </Panel>
              </section>
            </>
          )}

          {/* NODE MONITORING */}
          {activeTab === "Node Monitoring" && (
            <>
              <Panel title="Infrastructure Health Monitoring" subtitle="Node health status from the existing health-monitoring hook"
                action={
                  <button onClick={refreshNodes} className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-cyan-400 hover:bg-slate-800">
                    <RefreshCw size={14} /> Refresh Nodes
                  </button>
                }>
                {lastUpdated && <p className="mb-4 text-xs text-slate-500">Last updated: {lastUpdated.toLocaleTimeString()}</p>}
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                  {nodes.map((node) => {
                    const Icon = node.id === "edge" ? Cpu : node.id === "fog" ? Server : Cloud;
                    const online = node.status === "online";
                    const checking = node.status === "checking";
                    return (
                      <div key={node.id} className="rounded-2xl border border-slate-800 bg-slate-950 p-5">
                        <div className="flex items-center justify-between">
                          <div className="rounded-xl bg-slate-800 p-3 text-cyan-400"><Icon size={24} /></div>
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                            online ? "bg-emerald-500/10 text-emerald-400" : checking ? "bg-yellow-500/10 text-yellow-400" : "bg-red-500/10 text-red-400"
                          }`}>{node.status.toUpperCase()}</span>
                        </div>
                        <h4 className="mt-5 text-xl font-bold text-white">{node.name}</h4>
                        <p className="mt-1 text-xs text-slate-500">
                          {node.id === "edge" ? "Local Intersection Processing" : node.id === "fog" ? "Regional Processing Gateway" : "Central Cloud Processing"}
                        </p>
                        <div className="mt-5 space-y-3 border-t border-slate-800 pt-4 text-sm">
                          <div className="flex justify-between"><span className="text-slate-500">Health</span><span className={online ? "text-emerald-400" : "text-red-400"}>{online ? "Operational" : checking ? "Checking..." : "Unavailable"}</span></div>
                          <div className="flex justify-between"><span className="text-slate-500">Port</span><span className="text-white">{node.port}</span></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Panel>

              <Panel title="Node Availability Summary" subtitle="Current online node count">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-4xl font-bold text-white">{activeNodes}<span className="text-xl text-slate-500"> / 3</span></p>
                    <p className="mt-2 text-xs text-slate-500">Nodes currently online</p>
                  </div>
                  <div className="h-3 w-1/2 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${(activeNodes / 3) * 100}%` }} />
                  </div>
                </div>
              </Panel>
            </>
          )}

          {/* BENCHMARKS */}
          {activeTab === "Benchmarks" && (
            <>
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Live Samples" value={latencySamples.length} subtitle="Collected browser measurements" icon={Activity} color="cyan" />
                <StatCard title="Average Latency" value={latencySamples.length ? `${(latencySamples.reduce((a, b) => a + b, 0) / latencySamples.length).toFixed(2)} ms` : "--"} subtitle="Across collected samples" icon={Clock3} color="violet" />
                <StatCard title="P95 Latency" value={percentile(latencySamples, 95) !== null ? `${percentile(latencySamples, 95).toFixed(2)} ms` : "--"} subtitle="Nearest-rank sample estimate" icon={TrendingUp} color="orange" />
                <StatCard title="P99 Latency" value={percentile(latencySamples, 99) !== null ? `${percentile(latencySamples, 99).toFixed(2)} ms` : "--"} subtitle="Nearest-rank sample estimate" icon={Gauge} color="red" />
              </section>

              <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <Panel title="Live Latency Performance" subtitle="Actual browser-to-API round-trip measurements • ms">
                  <div className="h-72">
                    {latencyHistory.length ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={latencyHistory}>
                          <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                          <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                          <YAxis stroke="#64748b" />
                          <Tooltip contentStyle={chartTooltipStyle} />
                          <Line dataKey="edge" name="EDGE" stroke="#22d3ee" strokeWidth={2} connectNulls />
                          <Line dataKey="fog" name="FOG" stroke="#a78bfa" strokeWidth={2} connectNulls />
                          <Line dataKey="cloud" name="CLOUD" stroke="#60a5fa" strokeWidth={2} connectNulls />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : <EmptyState icon={Timer} title="No live measurements yet" subtitle="Run traffic simulations to collect latency samples" />}
                  </div>
                </Panel>

                <Panel title="Previous Average Latency Comparison" subtitle="Existing comparative benchmark dataset • milliseconds">
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={benchmarkData}>
                        <CartesianGrid stroke="#263244" strokeDasharray="3 3" />
                        <XAxis dataKey="node" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip contentStyle={chartTooltipStyle} />
                        <Bar dataKey="latency" name="Average Latency" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Panel>
              </section>

              <Panel title="Latency Percentile Analysis" subtitle="P95 and P99 are calculated from the currently collected live samples">
                {latencySamples.length ? (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {[
                        ["Minimum", latencySamples[0]],
                        ["P95", percentile(latencySamples, 95)],
                        ["P99", percentile(latencySamples, 99)],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                          <p className="text-xs text-slate-500">{label}</p>
                          <p className="mt-2 text-2xl font-bold text-white">{value.toFixed(2)} ms</p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-4 text-xs text-slate-500">Sample count: {latencySamples.length}. These are descriptive statistics from this browser session, not a substitute for the full benchmark report.</p>
                  </>
                ) : (
                  <EmptyState icon={Timer} title="Not enough measurements" subtitle="Run traffic simulations to calculate latency percentiles" />
                )}
              </Panel>
            </>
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
