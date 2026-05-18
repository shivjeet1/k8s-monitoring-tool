import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell
} from 'recharts';
import {
  Activity, Cpu, HardDrive, AlertTriangle, CheckCircle, Zap, Brain, Network,
  Search, Bell, Settings, User, LayoutDashboard, Box, AlertCircle, Database, 
  TerminalSquare, ArrowRight, ArrowUpRight, ArrowDownRight, MoreVertical, Send,
  Cpu as CpuIcon, MemoryStick, ArrowDown, ArrowUp, RefreshCw, Layers
} from 'lucide-react';

// Enterprise UI Theme Configuration
const THEME = {
  bgBase: '#050608', // Deepest black/graphite
  bgPanel: '#11151C', // Matte charcoal panels
  bgPanelHover: '#1A212B',
  border: '#232B38',
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#475569',
  colors: {
    abbRed: '#FF000F',
    cyan: '#00F0FF',
    amber: '#F5A623',
    green: '#00E676',
    purple: '#B142FF',
    blue: '#2979FF',
  }
};

// Mock Data Generation
const MOCK_DATA = {
  kpis: {
    activePods: 142,
    cpu: 78.4,
    mem: 64.2,
    network: 1.8, // GB/s
    pvc: 45.1,
    restarts: 12,
    alerts: 3,
    aiScore: 94
  },
  timeseries: Array.from({ length: 24 }).map((_, i) => ({
    time: `${i}:00`,
    cpu: 40 + Math.random() * 40,
    mem: 50 + Math.random() * 30,
    netIn: 100 + Math.random() * 500,
    netOut: 80 + Math.random() * 400,
    iops: 500 + Math.random() * 2000,
  })),
  namespaces: [
    { name: 'production', value: 85, color: THEME.colors.cyan },
    { name: 'staging', value: 35, color: THEME.colors.purple },
    { name: 'kube-system', value: 22, color: THEME.colors.amber },
  ],
  alerts: [
    { id: 1, severity: 'critical', service: 'auth-service', metric: 'CPU Saturation', time: '2m ago' },
    { id: 2, severity: 'warning', service: 'redis-cache', metric: 'Memory Limits', time: '15m ago' },
    { id: 3, severity: 'warning', service: 'payment-gateway', metric: 'High Latency', time: '1h ago' },
  ],
  insights: [
    { id: 1, text: "Auth-service CPU anomaly detected (+83% vs baseline)", type: "anomaly", severity: "high" },
    { id: 2, text: "Redis latency spike affecting recommendation-engine", type: "dependency", severity: "medium" },
    { id: 3, text: "PVC 'pg-data' saturation may cause pod restart cascade", type: "storage", severity: "high" },
  ],
  recommendations: [
    { id: 1, title: "Increase memory limit for auth-service", confidence: 98, impact: "High", reason: "OOMKilled events detected in last 24h" },
    { id: 2, title: "Scale out analytics-worker deployments", confidence: 85, impact: "Medium", reason: "Queue depth exceeding SLA thresholds" },
    { id: 3, title: "Optimize Redis connection pool", confidence: 91, impact: "High", reason: "Connection timeouts saturating backend" },
  ],
  topology: {
    nodes: [
      { id: 'api-gateway', label: 'API Gateway', type: 'ingress', status: 'healthy', x: 400, y: 50 },
      { id: 'frontend', label: 'Frontend UI', type: 'service', status: 'healthy', x: 200, y: 150 },
      { id: 'auth-service', label: 'Auth Service', type: 'service', status: 'critical', x: 600, y: 150 },
      { id: 'recommendation', label: 'Rec Engine', type: 'service', status: 'warning', x: 400, y: 250 },
      { id: 'redis', label: 'Redis Cache', type: 'datastore', status: 'warning', x: 200, y: 350 },
      { id: 'postgres', label: 'PostgreSQL', type: 'datastore', status: 'healthy', x: 600, y: 350 },
      { id: 'analytics', label: 'Analytics Worker', type: 'worker', status: 'healthy', x: 400, y: 450 },
    ],
    edges: [
      { source: 'api-gateway', target: 'frontend' },
      { source: 'api-gateway', target: 'auth-service' },
      { source: 'frontend', target: 'recommendation' },
      { source: 'auth-service', target: 'postgres' },
      { source: 'recommendation', target: 'redis' },
      { source: 'recommendation', target: 'postgres' },
      { source: 'analytics', target: 'postgres' },
      { source: 'analytics', target: 'redis' },
    ]
  },
  logs: [
    "[10:45:01 UTC] INFO [auth-service] Processing authentication request for user-id: 9912",
    "[10:45:02 UTC] WARN [auth-service] Latency spike detected in token validation (850ms)",
    "[10:45:03 UTC] ERROR [auth-service] Connection to PostgreSQL timed out. Retrying 1/3...",
    "[10:45:05 UTC] FATAL [auth-service] Max retries exceeded. Exiting process.",
    "[10:45:06 UTC] INFO [kubelet] Pod auth-service-7f8d9b-x2qp failed, restarting container.",
  ]
};

// Global Styles for animations and scrollbars
const GlobalStyles = () => (
  <style dangerouslySetInnerHTML={{__html: `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
    
    body {
      font-family: 'Inter', sans-serif;
      background-color: ${THEME.bgBase};
      color: ${THEME.textPrimary};
      margin: 0;
      padding: 0;
      overflow: hidden;
    }

    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }

    /* Custom Scrollbar */
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: ${THEME.border}; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: ${THEME.textMuted}; }

    /* Topology Animations */
    .edge-line {
      stroke-dasharray: 6 6;
      animation: dash 30s linear infinite;
    }
    .edge-line.critical { animation-duration: 10s; }
    @keyframes dash { to { stroke-dashoffset: -1000; } }

    /* Glow Effects */
    .glow-cyan { box-shadow: 0 0 10px rgba(0, 240, 255, 0.15); }
    .glow-red { box-shadow: 0 0 10px rgba(255, 0, 15, 0.15); }
    .glow-purple { box-shadow: 0 0 15px rgba(177, 66, 255, 0.2); }
  `}} />
);

// Reusable UI Components
const Card = ({ children, className = '', title, rightElement, noPadding = false }: any) => (
  <div className={`bg-[#11151C] border border-[#232B38] rounded-lg flex flex-col ${className}`}>
    {(title || rightElement) && (
      <div className="flex justify-between items-center px-4 py-3 border-b border-[#232B38]">
        {title && <h3 className="text-sm font-semibold tracking-wide text-[#F1F5F9]">{title}</h3>}
        {rightElement && <div>{rightElement}</div>}
      </div>
    )}
    <div className={`flex-1 ${noPadding ? '' : 'p-4'} overflow-hidden`}>
      {children}
    </div>
  </div>
);

const Badge = ({ children, variant = 'default', className = '' }: any) => {
  const variants: any = {
    default: 'bg-[#232B38] text-[#94A3B8]',
    success: 'bg-[rgba(0,230,118,0.1)] text-[#00E676] border border-[rgba(0,230,118,0.2)]',
    warning: 'bg-[rgba(245,166,35,0.1)] text-[#F5A623] border border-[rgba(245,166,35,0.2)]',
    critical: 'bg-[rgba(255,0,15,0.1)] text-[#FF000F] border border-[rgba(255,0,15,0.2)]',
    ai: 'bg-[rgba(177,66,255,0.1)] text-[#B142FF] border border-[rgba(177,66,255,0.2)]',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

// Layout Components
const TopNav = () => (
  <header className="h-14 border-b border-[#232B38] bg-[#050608] flex items-center justify-between px-6 shrink-0 z-10">
    <div className="flex items-center gap-6">
      <div className="flex items-center gap-2 text-[#00F0FF]">
        <Brain className="w-6 h-6" />
        <span className="font-bold text-lg tracking-tight text-white">PodSense<span className="text-[#00F0FF]">AI</span></span>
      </div>
      <div className="h-6 w-px bg-[#232B38]" />
      <select className="bg-[#11151C] border border-[#232B38] text-sm text-[#F1F5F9] rounded px-3 py-1.5 focus:outline-none focus:border-[#00F0FF]">
        <option>prod-cluster-k3s-01</option>
        <option>staging-cluster-02</option>
      </select>
      <select className="bg-[#11151C] border border-[#232B38] text-sm text-[#F1F5F9] rounded px-3 py-1.5 focus:outline-none focus:border-[#00F0FF]">
        <option>All Namespaces</option>
        <option>production</option>
        <option>kube-system</option>
      </select>
    </div>
    
    <div className="flex items-center gap-4">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-[#475569]" />
        <input 
          type="text" 
          placeholder="Search resources, metrics..." 
          className="bg-[#11151C] border border-[#232B38] text-sm text-white rounded-full pl-9 pr-4 py-1.5 w-64 focus:outline-none focus:border-[#B142FF] transition-colors"
        />
      </div>
      <select className="bg-transparent text-sm text-[#94A3B8] focus:outline-none">
        <option>Last 1 Hour</option>
        <option>Last 24 Hours</option>
        <option>Last 7 Days</option>
      </select>
      <button className="relative p-2 text-[#94A3B8] hover:text-white transition-colors">
        <Bell className="w-5 h-5" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF000F] shadow-[0_0_8px_#FF000F]"></span>
      </button>
      <button className="p-2 text-[#94A3B8] hover:text-white transition-colors">
        <Settings className="w-5 h-5" />
      </button>
      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#00F0FF] to-[#B142FF] flex items-center justify-center border-2 border-[#11151C] cursor-pointer">
        <User className="w-4 h-4 text-white" />
      </div>
    </div>
  </header>
);

const Sidebar = ({ currentView, setCurrentView }: any) => {
  const menuItems = [
    { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
    { id: 'pods', icon: Box, label: 'Pods' },
    { id: 'dependencies', icon: Network, label: 'Dependencies' },
    { id: 'ai', icon: Brain, label: 'AI Insights', badge: '3' },
    { id: 'storage', icon: Database, label: 'Storage/PVC' },
    { id: 'logs', icon: TerminalSquare, label: 'Logs' },
    { id: 'alerts', icon: AlertCircle, label: 'Alerts', badge: '12', badgeColor: 'bg-[#FF000F]' },
  ];

  return (
    <aside className="w-60 border-r border-[#232B38] bg-[#050608] flex flex-col shrink-0">
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="space-y-1">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md transition-colors text-sm font-medium ${
                  isActive 
                    ? 'bg-[#1A212B] text-[#00F0FF] border-l-2 border-[#00F0FF]' 
                    : 'text-[#94A3B8] hover:bg-[#11151C] hover:text-[#F1F5F9] border-l-2 border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#00F0FF]' : 'text-[#475569]'}`} />
                  {item.label}
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full text-white font-bold ${item.badgeColor || 'bg-[#B142FF]'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="p-4 border-t border-[#232B38]">
        <div className="bg-[#11151C] border border-[#232B38] rounded p-3 flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs text-[#94A3B8]">
            <span>Cluster Health</span>
            <span className="text-[#00E676] font-semibold">98.9%</span>
          </div>
          <div className="w-full bg-[#232B38] h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#00E676] h-full" style={{ width: '98.9%' }}></div>
          </div>
        </div>
      </div>
    </aside>
  );
};

// Pages
const OverviewDashboard = () => {
  const KpiCard = ({ title, value, unit, icon: Icon, trend, trendVal, color }: any) => (
    <Card className="hover:bg-[#1A212B] transition-colors cursor-pointer group">
      <div className="flex justify-between items-start mb-2">
        <span className="text-[#94A3B8] text-xs font-medium uppercase tracking-wider">{title}</span>
        <div className="p-1.5 rounded-md" style={{ backgroundColor: `${color}15` }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
      </div>
      <div className="flex items-baseline gap-1 mb-3">
        <span className="text-2xl font-bold text-white font-mono">{value}</span>
        {unit && <span className="text-[#94A3B8] text-sm font-medium">{unit}</span>}
      </div>
      <div className="h-10 w-full opacity-60 group-hover:opacity-100 transition-opacity">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={MOCK_DATA.timeseries}>
            <Line type="monotone" dataKey="cpu" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className={`text-xs mt-2 flex items-center gap-1 ${trend === 'up' ? 'text-[#00E676]' : trend === 'down' ? 'text-[#FF000F]' : 'text-[#F5A623]'}`}>
        {trend === 'up' ? <ArrowUp className="w-3 h-3" /> : trend === 'down' ? <ArrowDown className="w-3 h-3" /> : null}
        <span>{trendVal} vs last hour</span>
      </div>
    </Card>
  );

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Active Pods" value={MOCK_DATA.kpis.activePods} icon={Box} color={THEME.colors.cyan} trend="up" trendVal="+12" />
        <KpiCard title="Cluster CPU Usage" value={MOCK_DATA.kpis.cpu} unit="%" icon={Cpu} color={THEME.colors.amber} trend="up" trendVal="+5.2%" />
        <KpiCard title="Memory Utilization" value={MOCK_DATA.kpis.mem} unit="%" icon={MemoryStick} color={THEME.colors.blue} trend="down" trendVal="-1.4%" />
        <KpiCard title="AI Confidence Score" value={MOCK_DATA.kpis.aiScore} unit="/100" icon={Brain} color={THEME.colors.purple} trend="up" trendVal="+2" />
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Resource Usage Over Time">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_DATA.timeseries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={THEME.colors.cyan} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={THEME.colors.cyan} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={THEME.colors.purple} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={THEME.colors.purple} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#232B38" vertical={false} />
                <XAxis dataKey="time" stroke="#475569" tick={{ fill: '#475569', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" tick={{ fill: '#475569', fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#11151C', borderColor: '#232B38', color: '#F1F5F9', borderRadius: '8px' }}
                  itemStyle={{ fontFamily: 'JetBrains Mono' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }} />
                <Area type="monotone" dataKey="cpu" name="CPU (%)" stroke={THEME.colors.cyan} fillOpacity={1} fill="url(#colorCpu)" />
                <Area type="monotone" dataKey="mem" name="Memory (%)" stroke={THEME.colors.purple} fillOpacity={1} fill="url(#colorMem)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Network Throughput">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_DATA.timeseries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#232B38" vertical={false} />
                <XAxis dataKey="time" stroke="#475569" tick={{ fill: '#475569', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" tick={{ fill: '#475569', fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#11151C', borderColor: '#232B38' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="netIn" name="Ingress (MB/s)" stroke={THEME.colors.green} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="netOut" name="Egress (MB/s)" stroke={THEME.colors.amber} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Alerts */}
        <Card title="Active Incidents" rightElement={<Badge variant="critical">3 Critical</Badge>}>
          <div className="space-y-3">
            {MOCK_DATA.alerts.map(alert => (
              <div key={alert.id} className="flex gap-3 items-start p-3 bg-[#050608] rounded-md border border-[#232B38]">
                <AlertTriangle className={`w-5 h-5 shrink-0 ${alert.severity === 'critical' ? 'text-[#FF000F]' : 'text-[#F5A623]'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-sm text-[#F1F5F9] truncate">{alert.service}</span>
                    <span className="text-xs text-[#475569] shrink-0">{alert.time}</span>
                  </div>
                  <p className="text-xs text-[#94A3B8] truncate">{alert.metric}</p>
                </div>
              </div>
            ))}
            <button className="w-full py-2 text-sm text-[#00F0FF] hover:bg-[#1A212B] rounded transition-colors mt-2">
              View All Alerts
            </button>
          </div>
        </Card>

        {/* AI Insights */}
        <Card title="AI Intelligence Feed" rightElement={<Brain className="w-4 h-4 text-[#B142FF]" />} className="glow-purple border-[#B142FF]/30">
          <div className="space-y-3">
            {MOCK_DATA.insights.map(insight => (
              <div key={insight.id} className="flex gap-3 items-start p-3 bg-[#11151C] hover:bg-[#1A212B] transition-colors rounded-md border border-[#B142FF]/20 cursor-pointer group">
                <div className="bg-[#B142FF]/10 p-1.5 rounded text-[#B142FF] shrink-0 group-hover:scale-110 transition-transform">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm text-[#F1F5F9] leading-snug mb-1.5">{insight.text}</p>
                  <div className="flex gap-2">
                    <Badge variant="ai">{insight.type}</Badge>
                    <Badge variant={insight.severity === 'high' ? 'critical' : 'warning'}>{insight.severity}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Namespaces */}
        <Card title="Resource Distribution">
          <div className="h-[220px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MOCK_DATA.namespaces}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {MOCK_DATA.namespaces.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#11151C', borderColor: '#232B38' }} />
                <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Custom SVG Topology Graph mimicking React Flow
const DependencyGraph = () => {
  const [hoveredNode, setHoveredNode] = useState(null);

  const handleNodeHover = (id: any) => setHoveredNode(id);
  const handleNodeLeave = () => setHoveredNode(null);

  return (
    <div className="h-full w-full bg-[#050608] relative overflow-hidden flex flex-col">
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <Badge variant="default">7 Services</Badge>
        <Badge variant="success">4 Healthy</Badge>
        <Badge variant="warning">2 Degraded</Badge>
        <Badge variant="critical">1 Critical</Badge>
      </div>
      
      <div className="flex-1 relative">
        <svg width="100%" height="100%" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid meet">
          <defs>
            <filter id="glowHealthy" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="glowCritical" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <marker id="arrowHead" markerWidth="10" markerHeight="7" refX="25" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
            </marker>
            <marker id="arrowHeadActive" markerWidth="10" markerHeight="7" refX="25" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#00F0FF" />
            </marker>
            <marker id="arrowHeadCritical" markerWidth="10" markerHeight="7" refX="25" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#FF000F" />
            </marker>
          </defs>

          {/* Edges */}
          {MOCK_DATA.topology.edges.map((edge, i) => {
            const source = MOCK_DATA.topology.nodes.find(n => n.id === edge.source);
            const target = MOCK_DATA.topology.nodes.find(n => n.id === edge.target);
            if(!source || !target) return null;
            
            const isHovered = hoveredNode === source.id || hoveredNode === target.id;
            const isCritical = target.status === 'critical' || source.status === 'critical';
            
            let stroke = '#232B38';
            let marker = 'url(#arrowHead)';
            let dashClass = '';

            if (isHovered) {
              stroke = isCritical ? '#FF000F' : '#00F0FF';
              marker = isCritical ? 'url(#arrowHeadCritical)' : 'url(#arrowHeadActive)';
              dashClass = isCritical ? 'edge-line critical' : 'edge-line';
            } else if (isCritical) {
              stroke = '#FF000F50';
              dashClass = 'edge-line critical';
            }

            return (
              <path
                key={i}
                d={`M ${source.x} ${source.y} C ${source.x} ${(source.y + target.y)/2}, ${target.x} ${(source.y + target.y)/2}, ${target.x} ${target.y}`}
                fill="none"
                stroke={stroke}
                strokeWidth={isHovered ? 3 : 2}
                markerEnd={marker}
                className={dashClass}
                style={{ transition: 'all 0.3s ease' }}
              />
            );
          })}

          {/* Nodes */}
          {MOCK_DATA.topology.nodes.map((node) => {
            const isHovered = hoveredNode === node.id;
            const isCritical = node.status === 'critical';
            const isWarning = node.status === 'warning';
            
            let strokeColor = '#232B38';
            let bgColor = '#11151C';
            let glow = '';

            if (isCritical) { strokeColor = '#FF000F'; glow = 'url(#glowCritical)'; }
            else if (isWarning) { strokeColor = '#F5A623'; }
            else { strokeColor = '#00E676'; }

            if (isHovered) bgColor = '#1A212B';

            return (
              <g 
                key={node.id} 
                transform={`translate(${node.x}, ${node.y})`}
                onMouseEnter={() => handleNodeHover(node.id)}
                onMouseLeave={handleNodeLeave}
                style={{ cursor: 'pointer' }}
              >
                <rect 
                  x="-60" y="-25" width="120" height="50" rx="8"
                  fill={bgColor}
                  stroke={strokeColor}
                  strokeWidth="2"
                  filter={glow}
                  style={{ transition: 'all 0.3s ease' }}
                />
                <circle cx="-40" cy="0" r="6" fill={strokeColor} />
                <text x="-25" y="4" fill="#F1F5F9" fontSize="12" fontFamily="Inter" fontWeight="500">
                  {node.label}
                </text>
                {node.type && (
                  <text x="0" y="16" fill="#94A3B8" fontSize="9" fontFamily="Inter" textAnchor="middle">
                    {node.type.toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

// Pod Details View
const PodDetailsPage = () => (
  <div className="h-full overflow-y-auto p-6 space-y-6">
    <div className="flex justify-between items-start">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h2 className="text-2xl font-bold text-white">auth-service-7f8d9b-x2qp</h2>
          <Badge variant="critical">CrashLoopBackOff</Badge>
        </div>
        <p className="text-[#94A3B8] text-sm">Namespace: production • Node: ip-10-0-1-45.ec2.internal • Age: 2d 4h</p>
      </div>
      <div className="flex gap-2">
        <button className="px-4 py-2 bg-[#11151C] border border-[#232B38] text-white rounded hover:bg-[#1A212B] transition-colors flex items-center gap-2 text-sm">
          <TerminalSquare className="w-4 h-4" /> Exec
        </button>
        <button className="px-4 py-2 bg-[#FF000F] text-white rounded hover:bg-[#CC000C] transition-colors flex items-center gap-2 text-sm font-medium">
          <RefreshCw className="w-4 h-4" /> Restart Pod
        </button>
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Metric Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card title="CPU Request vs Limit">
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MOCK_DATA.timeseries.slice(0,10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#232B38" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#475569" tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#11151C', borderColor: '#232B38' }} />
                  <Line type="step" dataKey="cpu" stroke="#00F0FF" strokeWidth={2} dot={false} />
                  {/* Mock limit line */}
                  <Line type="step" dataKey={() => 80} stroke="#FF000F" strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card title="Memory Request vs Limit">
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MOCK_DATA.timeseries.slice(0,10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#232B38" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" tick={{ fontSize: 10 }} />
                  <YAxis stroke="#475569" tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#11151C', borderColor: '#232B38' }} />
                  <Line type="monotone" dataKey="mem" stroke="#B142FF" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey={() => 90} stroke="#FF000F" strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Live Logs */}
        <Card title="Live Logs (Tail)" noPadding className="h-[400px]">
          <div className="bg-[#050608] h-full p-4 overflow-y-auto font-mono text-xs leading-relaxed">
            {MOCK_DATA.logs.map((log, i) => {
              let color = 'text-[#94A3B8]';
              if(log.includes('ERROR') || log.includes('FATAL')) color = 'text-[#FF000F]';
              if(log.includes('WARN')) color = 'text-[#F5A623]';
              if(log.includes('INFO')) color = 'text-[#00F0FF]';
              
              return (
                <div key={i} className={`mb-1 hover:bg-[#11151C] px-1 rounded ${color}`}>
                  {log}
                </div>
              );
            })}
            <div className="text-[#475569] mt-2 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse" />
              Waiting for new logs...
            </div>
          </div>
        </Card>
      </div>

      {/* AI Assistant Sidebar */}
      <div className="space-y-6">
        <Card title="AI Root Cause Analysis" className="border-[#B142FF] shadow-[0_0_15px_rgba(177,66,255,0.1)]">
          <div className="flex flex-col items-center text-center p-4 mb-4 bg-gradient-to-b from-[#B142FF]/10 to-transparent rounded-lg">
            <Brain className="w-12 h-12 text-[#B142FF] mb-3" />
            <h4 className="text-[#F1F5F9] font-semibold mb-1">OOMKilled Event Detected</h4>
            <p className="text-sm text-[#94A3B8]">Confidence Score: <span className="text-[#00F0FF] font-bold">98%</span></p>
          </div>
          
          <div className="space-y-4">
            <div>
              <h5 className="text-xs font-semibold text-[#F1F5F9] uppercase tracking-wider mb-2">Diagnosis</h5>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                The pod exceeded its memory limit of <span className="font-mono text-[#F1F5F9]">512Mi</span>. 
                Analyzing the heap dumps suggests a memory leak in the token validation caching layer introduced in deployment <span className="font-mono text-[#F1F5F9]">v2.4.1</span>.
              </p>
            </div>
            
            <div className="pt-4 border-t border-[#232B38]">
              <h5 className="text-xs font-semibold text-[#F1F5F9] uppercase tracking-wider mb-2">Recommended Action</h5>
              <ul className="space-y-2">
                <li className="flex items-start gap-2 text-sm text-[#94A3B8]">
                  <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0 mt-0.5" />
                  Increase memory limits temporarily to 1Gi to restore service.
                </li>
                <li className="flex items-start gap-2 text-sm text-[#94A3B8]">
                  <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0 mt-0.5" />
                  Rollback deployment to v2.4.0.
                </li>
              </ul>
            </div>

            <button className="w-full mt-4 py-2.5 bg-[#B142FF] hover:bg-[#9B2EE0] text-white rounded font-medium transition-colors text-sm shadow-[0_0_10px_rgba(177,66,255,0.3)]">
              Apply AI Recommendations
            </button>
          </div>
        </Card>

        <Card title="Container Details">
          <div className="space-y-3">
            <div className="flex justify-between border-b border-[#232B38] pb-2">
              <span className="text-[#94A3B8] text-sm">Image</span>
              <span className="text-[#F1F5F9] text-sm font-mono text-right w-32 truncate" title="registry.internal/auth:v2.4.1">auth:v2.4.1</span>
            </div>
            <div className="flex justify-between border-b border-[#232B38] pb-2">
              <span className="text-[#94A3B8] text-sm">Ports</span>
              <span className="text-[#F1F5F9] text-sm font-mono">8080/TCP</span>
            </div>
            <div className="flex justify-between border-b border-[#232B38] pb-2">
              <span className="text-[#94A3B8] text-sm">QoS Class</span>
              <span className="text-[#F1F5F9] text-sm">Burstable</span>
            </div>
            <div className="flex justify-between pb-1">
              <span className="text-[#94A3B8] text-sm">Restarts</span>
              <span className="text-[#FF000F] text-sm font-bold font-mono">12</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  </div>
);

const AIRecommendationsPage = () => (
  <div className="h-full flex overflow-hidden">
    {/* Left: Recommendations List */}
    <div className="w-2/3 p-6 overflow-y-auto border-r border-[#232B38]">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
            <Brain className="w-6 h-6 text-[#B142FF]" /> AI Copilot Insights
          </h2>
          <p className="text-[#94A3B8] text-sm">Automated analysis and actionable optimizations for your cluster.</p>
        </div>
        <Badge variant="ai" className="text-sm px-3 py-1">3 New Recommendations</Badge>
      </div>

      <div className="space-y-4">
        {MOCK_DATA.recommendations.map((rec) => (
          <div key={rec.id} className="bg-[#11151C] border border-[#232B38] hover:border-[#B142FF]/50 rounded-lg p-5 transition-all">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-[#B142FF]/10 flex items-center justify-center text-[#B142FF]">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#F1F5F9]">{rec.title}</h3>
                  <p className="text-sm text-[#94A3B8]">Reason: {rec.reason}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[#00F0FF] font-bold text-lg">{rec.confidence}%</div>
                <div className="text-xs text-[#475569] uppercase tracking-wide">Confidence</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#232B38]">
              <div className="flex gap-4">
                <span className="text-sm text-[#94A3B8]">Impact: <span className="text-white font-medium">{rec.impact}</span></span>
                <span className="text-sm text-[#94A3B8]">Effort: <span className="text-white font-medium">Low</span></span>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-1.5 border border-[#232B38] text-white text-sm rounded hover:bg-[#1A212B] transition-colors">
                  Ignore
                </button>
                <button className="px-4 py-1.5 bg-[#00F0FF] text-[#050608] text-sm font-semibold rounded hover:bg-[#00D0E0] transition-colors">
                  Apply Fix
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Right: Chatbot Interface */}
    <div className="w-1/3 bg-[#0B0C10] flex flex-col h-full">
      <div className="p-4 border-b border-[#232B38] flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-[#B142FF]/20 flex items-center justify-center border border-[#B142FF]/50">
          <Brain className="w-4 h-4 text-[#B142FF]" />
        </div>
        <span className="font-semibold text-white">PodSense Assistant</span>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {/* Chat bubbles */}
        <div className="bg-[#11151C] border border-[#232B38] p-3 rounded-lg rounded-tl-none max-w-[85%] text-sm text-[#F1F5F9]">
          Hello! I'm constantly analyzing your cluster. I noticed a latency spike in <span className="text-[#00F0FF] font-mono">auth-service</span>. How can I help you today?
        </div>
        
        <div className="flex flex-col items-end w-full">
          <div className="bg-[#B142FF] text-white p-3 rounded-lg rounded-tr-none max-w-[85%] text-sm">
            Show me pods with the highest restart count in the last 24h.
          </div>
        </div>

        <div className="bg-[#11151C] border border-[#232B38] p-3 rounded-lg rounded-tl-none max-w-[85%] text-sm text-[#F1F5F9] space-y-2">
          <p>Here are the top restarting pods:</p>
          <ul className="space-y-1 font-mono text-xs bg-[#050608] p-2 rounded border border-[#232B38]">
            <li className="flex justify-between"><span className="text-[#FF000F]">auth-service-7f8d...</span> <span>12</span></li>
            <li className="flex justify-between"><span className="text-[#F5A623]">payment-worker-2x...</span> <span>5</span></li>
            <li className="flex justify-between"><span className="text-[#00E676]">redis-cache-master...</span> <span>1</span></li>
          </ul>
        </div>
      </div>

      <div className="p-4 border-t border-[#232B38]">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Ask AI anything about your cluster..." 
            className="w-full bg-[#11151C] border border-[#232B38] text-sm text-white rounded-lg pl-4 pr-10 py-3 focus:outline-none focus:border-[#B142FF] transition-colors"
          />
          <button className="absolute right-2 top-1/2 transform -translate-y-1/2 text-[#B142FF] hover:text-[#D182FF] p-1">
            <Send className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button className="text-xs bg-[#11151C] border border-[#232B38] text-[#94A3B8] hover:text-white px-2 py-1 rounded-full whitespace-nowrap">Why is frontend slow?</button>
          <button className="text-xs bg-[#11151C] border border-[#232B38] text-[#94A3B8] hover:text-white px-2 py-1 rounded-full whitespace-nowrap">Analyze PVC usage</button>
        </div>
      </div>
    </div>
  </div>
);

const StoragePage = () => (
  <div className="h-full overflow-y-auto p-6 space-y-6">
    <div className="flex justify-between items-end mb-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Storage & PVC Analytics</h2>
        <p className="text-[#94A3B8] text-sm">Cluster-wide volume utilization and I/O performance.</p>
      </div>
      <button className="flex items-center gap-2 bg-[#11151C] border border-[#232B38] px-4 py-2 rounded text-sm text-white hover:bg-[#1A212B]">
        <Layers className="w-4 h-4" /> Provision New PVC
      </button>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card title="Total Capacity" className="col-span-1" rightElement={<HardDrive className="w-4 h-4 text-[#00F0FF]" />}>
        <div className="flex flex-col items-center justify-center h-48 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[{ name: 'Used', value: 8.4 }, { name: 'Free', value: 1.6 }]}
                cx="50%" cy="50%" innerRadius={60} outerRadius={80} startAngle={180} endAngle={0}
                dataKey="value" stroke="none"
              >
                <Cell fill={THEME.colors.cyan} />
                <Cell fill="#232B38" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center mt-8">
            <span className="text-3xl font-bold text-white font-mono">84%</span>
            <span className="text-xs text-[#94A3B8]">8.4TB / 10TB</span>
          </div>
        </div>
      </Card>

      <Card title="Aggregate IOPS (Read/Write)" className="col-span-1 lg:col-span-2">
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_DATA.timeseries.slice(10, 24)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#232B38" vertical={false} />
              <XAxis dataKey="time" stroke="#475569" tick={{ fontSize: 10 }} />
              <YAxis stroke="#475569" tick={{ fontSize: 10 }} />
              <Tooltip cursor={{ fill: '#1A212B' }} contentStyle={{ backgroundColor: '#11151C', borderColor: '#232B38' }} />
              <Bar dataKey="iops" fill={THEME.colors.purple} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>

    <Card title="Persistent Volume Claims (PVCs)">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#11151C] text-[#94A3B8] border-b border-[#232B38]">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Namespace</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Capacity</th>
              <th className="px-4 py-3 font-medium">Usage</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#232B38]">
            {[
              { name: 'pg-data', ns: 'production', status: 'Bound', cap: '500Gi', usage: 92, color: 'bg-[#FF000F]' },
              { name: 'redis-data', ns: 'production', status: 'Bound', cap: '50Gi', usage: 45, color: 'bg-[#00E676]' },
              { name: 'es-storage-0', ns: 'logging', status: 'Bound', cap: '1Ti', usage: 78, color: 'bg-[#F5A623]' },
              { name: 'prom-data', ns: 'monitoring', status: 'Bound', cap: '200Gi', usage: 60, color: 'bg-[#00E676]' },
            ].map((pvc, i) => (
              <tr key={i} className="hover:bg-[#1A212B] transition-colors">
                <td className="px-4 py-3 font-mono text-[#F1F5F9]">{pvc.name}</td>
                <td className="px-4 py-3 text-[#94A3B8]">{pvc.ns}</td>
                <td className="px-4 py-3"><Badge variant="success">{pvc.status}</Badge></td>
                <td className="px-4 py-3 font-mono text-[#F1F5F9]">{pvc.cap}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-full bg-[#232B38] h-2 rounded-full max-w-[100px]">
                      <div className={`h-full rounded-full ${pvc.usage > 85 ? 'bg-[#FF000F]' : pvc.usage > 70 ? 'bg-[#F5A623]' : 'bg-[#00E676]'}`} style={{ width: `${pvc.usage}%` }}></div>
                    </div>
                    <span className="text-xs text-[#94A3B8] w-8">{pvc.usage}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-[#475569] hover:text-white cursor-pointer"><MoreVertical className="w-4 h-4" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
);

// Main App Component
export default function App() {
  const [currentView, setCurrentView] = useState('overview');

  const renderContent = () => {
    switch (currentView) {
      case 'overview': return <OverviewDashboard />;
      case 'pods': return <PodDetailsPage />;
      case 'dependencies': return <DependencyGraph />;
      case 'ai': return <AIRecommendationsPage />;
      case 'storage': return <StoragePage />;
      default: return (
        <div className="flex flex-col items-center justify-center h-full text-[#94A3B8]">
          <TerminalSquare className="w-12 h-12 mb-4 opacity-20" />
          <p>Module '{currentView}' is currently under maintenance or construction.</p>
        </div>
      );
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-[#050608] text-white font-sans overflow-hidden">
      <GlobalStyles />
      <TopNav />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
        <main className="flex-1 bg-[#050608] overflow-hidden relative">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
