import React, { useCallback, useState } from 'react';
import {
  Activity, Server, Database, BrainCircuit, Network, Zap,
  Cpu, MemoryStick as Memory, HardDrive, Share2, Lightbulb, MessageSquareText,
  X, AlertTriangle, Clock, ActivitySquare,
  Box, Terminal, LayoutDashboard, Fingerprint, RefreshCw, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
// Using the standard and supported generic reactflow package name usually available, 
// or falling back to simple mock if strictly unavailable, but let's assume reactflow works 
// if we import it correctly or use a simpler visual representation if needed.
// Given the error, I will use a robust custom SVG/Div based flow visualizer to guarantee it works 
// perfectly in this environment without depending on external complex diagramming libraries that might fail to resolve.
import { create } from 'zustand';

// --- Zustand Store ---
interface AppState {
  selectedNode: any | null;
  setSelectedNode: (node: any | null) => void;
  activeTab: 'hero' | 'agents' | 'scalability';
  setActiveTab: (tab: 'hero' | 'agents' | 'scalability') => void;
}

const useStore = create<AppState>((set) => ({
  selectedNode: null,
  setSelectedNode: (node) => set({ selectedNode: node }),
  activeTab: 'hero',
  setActiveTab: (tab) => set({ activeTab: tab }),
}));

// --- Theme Constants ---
const THEME = {
  bg: 'bg-[#0a0a0c]',
  panel: 'bg-[#121216]',
  border: 'border-white/10',
  text: 'text-slate-300',
  textMuted: 'text-slate-500',
  colors: {
    abbRed: '#FF000F',
    cyan: '#06b6d4',
    green: '#10b981',
    amber: '#f59e0b',
    purple: '#8b5cf6',
    blue: '#3b82f6',
    magenta: '#d946ef',
    gray: '#64748b'
  }
};

// --- Mock Data Models ---
const heroNodes = [
  { id: 'k8s', label: 'Kubernetes Cluster', desc: 'K3s / Minikube infra', icon: Box, color: THEME.colors.blue, col: 1, row: 1, type: 'Infrastructure', inputs: ['External Traffic'], outputs: ['Raw Telemetry'], api: 'k8s API server' },
  { id: 'prom', label: 'Prometheus', desc: 'Metrics collection layer', icon: Activity, color: THEME.colors.cyan, col: 2, row: 1, type: 'Telemetry', inputs: ['K8s API', 'Node Exporters'], outputs: ['Time-series DB'], api: '/api/v1/query' },
  { id: 'ksm', label: 'kube-state-metrics', desc: 'Cluster state telemetry', icon: Server, color: THEME.colors.cyan, col: 2, row: 2, type: 'Telemetry', inputs: ['K8s API'], outputs: ['State Metrics'], api: '/metrics' },
  { id: 'fastapi', label: 'Correlation Engine', desc: 'FastAPI normalizer & aggregator', icon: Zap, color: THEME.colors.abbRed, col: 3, row: 1, spanRow: 2, status: 'active', type: 'Processing', inputs: ['PromQL', 'State Metrics'], outputs: ['Normalized JSON'], api: '/api/v1/correlate' },
  { id: 'redis', label: 'Redis Cache', desc: 'High-speed state memory', icon: Database, color: THEME.colors.abbRed, col: 4, row: 1, type: 'Processing', inputs: ['Engine State'], outputs: ['Cached State'], api: 'Redis Protocol' },
  { id: 'ai-layer', label: 'Multi-Agent AI Layer', desc: 'Reasoning & inference core', icon: BrainCircuit, color: THEME.colors.purple, col: 5, row: 1, spanRow: 2, status: 'active', type: 'AI', inputs: ['Normalized Data', 'Historical Context'], outputs: ['Insights', 'Anomalies'], api: '/api/v1/inference' },
  { id: 'dashboard', label: 'Operator Dashboard', desc: 'React + Grafana Interface', icon: LayoutDashboard, color: THEME.colors.green, col: 6, row: 1, spanRow: 2, type: 'Presentation', inputs: ['AI Insights', 'Metrics'], outputs: ['Human Action'], api: 'WebSockets / REST' },
];

const agentNodes = [
  { id: 'compute', label: 'Compute Agent', desc: 'CPU & Workload analysis', icon: Cpu, color: THEME.colors.cyan, col: 1, row: 1, status: 'active' },
  { id: 'memory', label: 'Memory Agent', desc: 'OOM risk & leak detection', icon: Memory, color: THEME.colors.green, col: 1, row: 2, status: 'active' },
  { id: 'storage', label: 'Storage Agent', desc: 'PVC saturation monitoring', icon: HardDrive, color: THEME.colors.amber, col: 1, row: 3, status: 'active' },
  { id: 'coordinator', label: 'Chief Coordinator', desc: 'Orchestrates agent communication', icon: Network, color: THEME.colors.abbRed, col: 2, row: 1, spanRow: 3, status: 'active' },
  { id: 'dependency', label: 'Dependency Agent', desc: 'Topology inference mapping', icon: Share2, color: THEME.colors.blue, col: 3, row: 1, status: 'active' },
  { id: 'recommender', label: 'Recommendation Agent', desc: 'Optimization & remediation', icon: Lightbulb, color: THEME.colors.purple, col: 3, row: 2, status: 'active' },
  { id: 'nlp', label: 'NLP Summarizer', desc: 'Human-readable insights', icon: MessageSquareText, color: THEME.colors.magenta, col: 3, row: 3 }
];

// --- Custom Flow Visualizer (Fallback for robust rendering) ---
const FlowVisualizer = ({ nodes, title }: { nodes: any[], title: string }) => {
  const setSelectedNode = useStore(state => state.setSelectedNode);

  // Group nodes by columns to build a grid layout
  const maxCols = Math.max(...nodes.map(n => n.col));
  const columns = Array.from({ length: maxCols }, (_, i) => i + 1);

  return (
    <div className="w-full h-full min-h-[500px] border border-white/5 rounded-xl overflow-hidden relative bg-[#0d0d11] p-8 flex flex-col">
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-[#FF000F] shadow-[0_0_8px_#FF000F]"></div>
        <span className="text-sm font-medium text-slate-300 font-mono tracking-widest uppercase">{title}</span>
      </div>

      <div className="flex-1 flex items-center justify-between gap-4 lg:gap-8 mt-8 overflow-x-auto custom-scrollbar pb-4">
        {columns.map(colIndex => {
          const colNodes = nodes.filter(n => n.col === colIndex);
          return (
            <div key={colIndex} className="flex flex-col gap-6 relative min-w-[220px]">
              {colNodes.map((node, i) => {
                const Icon = node.icon;
                return (
                  <motion.div
                    key={node.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: (colIndex + i) * 0.1 }}
                    onClick={() => setSelectedNode({ data: node })} // Wrap in data object to match expected structure
                    className={`relative group rounded-xl border border-white/10 bg-[#121216] p-5 shadow-lg transition-all duration-300 cursor-pointer
                                hover:border-[${node.color}]/50 hover:shadow-[0_0_20px_rgba(0,0,0,0.2)]`}
                    style={{
                      boxShadow: `0 4px 6px -1px rgba(0, 0, 0, 0.5), inset 2px 0 0 0 ${node.color}`
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 rounded-lg bg-white/5" style={{ color: node.color }}>
                        <Icon size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-slate-200 tracking-wide truncate">{node.label}</h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">{node.desc}</p>
                      </div>
                    </div>
                    {node.status && (
                      <div className="absolute top-3 right-3 flex items-center">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: node.color }}></span>
                          <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: node.color }}></span>
                        </span>
                      </div>
                    )}
                    {/* Visual Connection Dots */}
                    {colIndex < maxCols && (
                       <div className="absolute top-1/2 -right-3 w-3 h-3 rounded-full bg-slate-800 border-2 border-[#121216] transform -translate-y-1/2 z-10 hidden lg:block"></div>
                    )}
                    {colIndex > 1 && (
                       <div className="absolute top-1/2 -left-3 w-3 h-3 rounded-full bg-slate-800 border-2 border-[#121216] transform -translate-y-1/2 z-10 hidden lg:block"></div>
                    )}
                  </motion.div>
                );
              })}
              {/* Fake connecting lines between columns */}
              {colIndex < maxCols && (
                <div className="hidden lg:block absolute top-1/2 -right-8 w-8 h-px bg-gradient-to-r from-white/20 to-white/5 transform -translate-y-1/2 -z-10">
                  <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- Horizontal Timeline Section ---
const TimelineSection = () => {
  const steps = [
    { icon: Activity, label: 'Telemetry Collection', color: THEME.colors.cyan },
    { icon: RefreshCw, label: 'Signal Normalization', color: THEME.colors.blue },
    { icon: ActivitySquare, label: 'Time-Series Analysis', color: THEME.colors.gray },
    { icon: AlertTriangle, label: 'Anomaly Detection', color: THEME.colors.amber },
    { icon: Share2, label: 'Dependency Correlation', color: THEME.colors.magenta },
    { icon: BrainCircuit, label: 'Root Cause Inference', color: THEME.colors.purple },
    { icon: Lightbulb, label: 'Recommendation', color: THEME.colors.abbRed },
    { icon: LayoutDashboard, label: 'Human Insight', color: THEME.colors.green },
  ];

  return (
    <div className="py-12 border-t border-white/5 overflow-x-auto custom-scrollbar">
      <div className="max-w-7xl mx-auto px-6">
        <h3 className="text-xl font-semibold text-white mb-8 flex items-center gap-2">
          <Clock className="text-[#FF000F]" /> AI Decision Pipeline
        </h3>
        <div className="flex items-center min-w-max pb-4">
          {steps.map((step, i) => (
            <React.Fragment key={i}>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="flex flex-col items-center group cursor-pointer"
              >
                <div 
                  className={`w-14 h-14 rounded-xl flex items-center justify-center bg-[#121216] border border-white/10 relative
                              group-hover:-translate-y-1 transition-transform duration-300 shadow-lg`}
                  style={{ color: step.color }}
                >
                  <step.icon size={24} />
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity" style={{ backgroundColor: step.color, filter: 'blur(10px)' }}></div>
                </div>
                <span className="text-xs font-medium text-slate-400 mt-3 max-w-[90px] text-center leading-tight">
                  {step.label}
                </span>
              </motion.div>
              {i < steps.length - 1 && (
                <div className="flex-1 min-w-[40px] px-2 flex items-center justify-center opacity-30">
                  <ArrowRight size={16} className="text-slate-500" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Reasoning Panel (Explainability) ---
const ReasoningPanel = () => {
  const chain = [
    { text: "Frontend CPU spike detected (99th percentile anomaly)", time: "-2m", icon: Cpu, color: THEME.colors.amber },
    { text: "Auth-service latency increased by 400ms concurrently", time: "-1m 45s", icon: Clock, color: THEME.colors.abbRed },
    { text: "Redis response degradation observed in dependency graph", time: "-1m", icon: Database, color: THEME.colors.cyan },
    { text: "Memory saturation (OOM risk) confirmed on Redis pods", time: "-30s", icon: Memory, color: THEME.colors.amber },
    { text: "PVC write queue increased, identifying storage bottleneck", time: "Now", icon: HardDrive, color: THEME.colors.purple },
  ];

  return (
    <div className="bg-[#121216] border border-white/5 rounded-2xl p-6 lg:p-8 flex flex-col h-full">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <Fingerprint className="text-purple-400" /> Causal Trace Analysis
          </h3>
          <p className="text-sm text-slate-500 mt-1">Example Scenario: Frontend Slowdown Incident</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-light text-emerald-400">92%</div>
          <div className="text-xs text-slate-500 uppercase tracking-wider">Confidence Score</div>
        </div>
      </div>

      <div className="relative flex-1">
        <div className="absolute left-6 top-4 bottom-4 w-px bg-white/10"></div>
        <div className="space-y-6">
          {chain.map((item, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.15 }}
              viewport={{ once: true }}
              key={i} 
              className="flex items-start gap-4 relative z-10"
            >
              <div className="w-12 h-12 rounded-full bg-[#0a0a0c] border border-white/10 flex items-center justify-center shrink-0" style={{ color: item.color }}>
                <item.icon size={20} />
              </div>
              <div className="pt-2">
                <p className="text-slate-300 font-medium text-sm lg:text-base">{item.text}</p>
                <span className="text-xs font-mono text-slate-600 mt-1 block">{item.time}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-white/5 bg-purple-500/5 -mx-6 px-6 pb-2 rounded-b-2xl mt-auto">
        <h4 className="text-sm font-semibold text-purple-400 mb-2 flex items-center gap-2">
          <Lightbulb size={16} /> AI Recommendation Generated
        </h4>
        <p className="text-sm text-slate-300 leading-relaxed">
          Scale <code className="bg-black/50 px-1 py-0.5 rounded text-cyan-300">auth-service</code> replicas from 2 to 4 to handle queuing, and temporarily increase Redis memory limit by 512MB to prevent immediate OOM kill while resolving frontend burst.
        </p>
      </div>
    </div>
  );
};

// --- Live Agent Activity Monitor ---
const ActivityMonitor = () => {
  const agents = [
    { name: 'Compute Agent', status: 'Active', message: 'Monitoring workload spikes', icon: Cpu, color: THEME.colors.cyan, state: 'normal' },
    { name: 'Memory Agent', status: 'Risk detected', message: 'auth-service heap growing', icon: Memory, color: THEME.colors.amber, state: 'warning' },
    { name: 'Storage Agent', status: 'Alert', message: 'PVC redis-data saturation', icon: HardDrive, color: THEME.colors.abbRed, state: 'alert' },
    { name: 'Dependency Agent', status: 'Updating', message: 'Recalculating topology graph', icon: Share2, color: THEME.colors.blue, state: 'processing' },
    { name: 'Recommendation Agent', status: 'Idle', message: 'Waiting for coordinator signal', icon: Lightbulb, color: THEME.colors.gray, state: 'normal' },
    { name: 'NLP Agent', status: 'Summarizing', message: 'Generating incident report', icon: MessageSquareText, color: THEME.colors.magenta, state: 'processing' },
  ];

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2 shrink-0">
        <Activity className="text-[#06b6d4]" /> Live Agent Operations
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
        {agents.map((agent, i) => (
          <div key={i} className="bg-[#121216] border border-white/5 rounded-xl p-4 flex flex-col justify-between hover:border-white/10 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-white/5`} style={{ color: agent.color }}>
                  <agent.icon size={20} />
                </div>
                <h4 className="text-sm font-semibold text-slate-200">{agent.name}</h4>
              </div>
              <div className="relative flex h-2.5 w-2.5 shrink-0">
                {agent.state === 'processing' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: agent.color }}></span>}
                {agent.state === 'alert' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-red-500"></span>}
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5`} style={{ backgroundColor: agent.state === 'alert' ? THEME.colors.abbRed : agent.state === 'warning' ? THEME.colors.amber : agent.state === 'processing' ? agent.color : THEME.colors.green }}></span>
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">{agent.status}</div>
              <p className="text-sm text-slate-300 font-mono line-clamp-1">{agent.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Contextual Detail Drawer ---
const NodeSidePanel = () => {
  const { selectedNode, setSelectedNode } = useStore();

  return (
    <AnimatePresence>
      {selectedNode && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedNode(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0a0a0c] border-l border-white/10 z-50 shadow-2xl flex flex-col overflow-y-auto"
          >
            <div className="p-6 border-b border-white/5 flex items-start justify-between bg-[#121216]">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-white/5" style={{ color: selectedNode.data.color || THEME.colors.blue }}>
                  {selectedNode.data.icon ? <selectedNode.data.icon size={28} /> : <Box size={28} />}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">{selectedNode.data.label}</h2>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400 mt-1 inline-block">
                    {selectedNode.data.type || 'Component'}
                  </span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedNode(null)}
                className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-8 flex-1">
              <div>
                <h4 className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-2">Description</h4>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {selectedNode.data.desc || selectedNode.data.description || 'Detailed component description not available.'}
                </p>
              </div>

              {selectedNode.data.inputs && (
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-3">Input Sources</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedNode.data.inputs.map((input: string, idx: number) => (
                      <span key={idx} className="text-xs px-2.5 py-1 rounded-md border border-white/10 bg-white/5 text-slate-300 flex items-center gap-1.5">
                        <ArrowRight size={12} className="text-slate-500" /> {input}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedNode.data.outputs && (
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-3">Output Artifacts</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedNode.data.outputs.map((output: string, idx: number) => (
                      <span key={idx} className="text-xs px-2.5 py-1 rounded-md border border-white/10 bg-emerald-500/10 text-emerald-400 flex items-center gap-1.5">
                         {output} <ArrowRight size={12} className="text-emerald-600" />
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedNode.data.api && (
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-2">Primary Interface</h4>
                  <div className="bg-black/50 border border-white/5 rounded-lg p-3 font-mono text-xs text-cyan-300 overflow-x-auto">
                    {selectedNode.data.api}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-white/5">
                <h4 className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-3 flex items-center gap-2">
                  <Terminal size={14} /> Example Data Payload
                </h4>
                <pre className="bg-[#050505] border border-white/10 rounded-lg p-4 text-[10px] md:text-xs text-emerald-300 font-mono overflow-x-auto">
{`{
  "timestamp": "${new Date().toISOString()}",
  "source": "${selectedNode.data.label.toLowerCase().replace(/\s+/g, '-')}",
  "status": "operational",
  "metrics": {
    "latency_ms": ${Math.floor(Math.random() * 50) + 10},
    "throughput": ${Math.floor(Math.random() * 1000) + 500}
  }
}`}
                </pre>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default function App() {
  const { activeTab, setActiveTab } = useStore();

  return (
    <div className={`min-h-screen ${THEME.bg} text-slate-200 font-sans selection:bg-cyan-500/30`}>
      <nav className="sticky top-0 z-30 border-b border-white/5 bg-[#0a0a0c]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF000F] to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(255,0,15,0.3)]">
              <BrainCircuit size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">PodSense<span className="text-[#FF000F]">AI</span></h1>
            </div>
          </div>
          
          <div className="hidden md:flex bg-white/5 p-1 rounded-lg border border-white/5">
            {[
              { id: 'hero', label: 'End-to-End Architecture' },
              { id: 'agents', label: 'Multi-Agent Core' },
              { id: 'scalability', label: 'Deployment Topology' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  activeTab === tab.id 
                    ? 'bg-white/10 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
               <span className="relative flex h-2 w-2">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400"></span>
                 <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
               </span>
               System Nominal
             </div>
          </div>
        </div>
      </nav>

      <main className="pb-24">
        <header className="max-w-7xl mx-auto px-6 py-12 md:py-20 text-center md:text-left">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF000F]/10 text-[#FF000F] text-xs font-semibold tracking-widest uppercase border border-[#FF000F]/20 mb-6"
          >
            <Zap size={14} /> Systems Engineering
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-6 leading-tight"
          >
            AI Intelligence <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-200 to-slate-500">Architecture</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-400 max-w-2xl leading-relaxed"
          >
            A multi-agent reasoning engine designed for Kubernetes observability. 
            PodSense correlates telemetry, infers dependencies, and generates actionable intelligence in real-time.
          </motion.p>
        </header>

        <section className="max-w-[1400px] mx-auto px-4 md:px-6 mb-16">
          <AnimatePresence mode="wait">
            {activeTab === 'hero' && (
              <motion.div
                key="hero"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl p-1 bg-gradient-to-b from-white/10 to-transparent shadow-[0_0_40px_rgba(0,0,0,0.5)]"
              >
                <FlowVisualizer nodes={heroNodes} title="End-to-End Data Flow Pipeline" />
              </motion.div>
            )}
            {activeTab === 'agents' && (
              <motion.div
                key="agents"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl p-1 bg-gradient-to-b from-white/10 to-transparent shadow-[0_0_40px_rgba(0,0,0,0.5)]"
              >
                <FlowVisualizer nodes={agentNodes} title="Internal AI Agent Topology" />
              </motion.div>
            )}
            {activeTab === 'scalability' && (
               <motion.div
               key="scalability"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="h-[500px] rounded-xl border border-white/5 bg-[#0d0d11] flex items-center justify-center flex-col text-slate-400"
             >
               <Server size={48} className="mb-4 text-slate-600 opacity-50" />
               <p>Deployment Topology view active.</p>
               <p className="text-sm">Switch to Hero or Agent view for interactive graph.</p>
             </motion.div>
            )}
          </AnimatePresence>
          <NodeSidePanel />
          
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500 font-mono">
             <Activity size={14} /> Interactive nodes: Click on any component to inspect details.
          </div>
        </section>

        <TimelineSection />

        <section className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <ReasoningPanel />
          <ActivityMonitor />
        </section>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { height: 6px; width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.2); }
      `}} />
    </div>
  );
}

