# Enterprise Network Route Optimizer & ITSM Provisioner

> An interactive WAN topology builder, Dijkstra link-state route calculator, and automated ServiceNow Change Management provisioner.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38BDF8?logo=tailwindcss)
![ReactFlow](https://img.shields.io/badge/ReactFlow-11.11-FF007A)
![Course](https://img.shields.io/badge/Course-IT304P_Project_Internship-emerald)

---

## 📌 Executive Summary

**Enterprise Network Route Optimizer & ITSM Provisioner** bridges network topology design with enterprise IT Service Management (ITSM) workflows. It allows network engineers to construct interactive router topologies, assign custom link metrics (simulating OSPF/IS-IS cost or latency), compute optimal paths using a pure Dijkstra algorithm engine, and automatically issue Change Requests to **ServiceNow** for automated network provisioning.

---

## ✨ Key Features

### 🌐 Interactive Topology Canvas
- **Visual Node & Edge Drag-and-Drop**: Add, move, edit, and connect router nodes (`R1`, `R2`, `R3`...) on a node graph powered by **ReactFlow**.
- **Real-Time Path Highlighting**: Dynamically visualizes the optimal computed route and active edge traversal sequence with glowing cyberpunk animations.
- **Custom Link Metrics**: Assign integer costs/weights to edges, representing network latency, link bandwidth, or OSPF metric costs.
- **Preset Topologies & Canvas Controls**: Load default multi-path topologies or reset the canvas with a single click.

### ⚡ Dijkstra Shortest Path Engine
- **Pure JavaScript Engine**: Framework-agnostic implementation (`dijkstraEngine.js`) operating on undirected weighted graphs.
- **Adjacency Matrix Construction**: Dynamically converts canvas link states into adjacency maps.
- **Path Reconstruction & Metric Aggregation**: Returns complete node sequences, edge IDs, distance metrics, and unreachable detection.

### 🔄 ServiceNow ITSM Integration
- **Dual-Mode Transport Layer**:
  - **Demo Mode**: Simulates ServiceNow Table API responses (`201 Created`) with mock `CHG00xxxxx` ticket generation and latency simulation. Works completely offline.
  - **Live Mode**: Issues authenticated REST POST requests directly to ServiceNow's `/api/now/table/change_request` endpoint using Basic Authentication.
- **Payload Automation**: Formats computed path metrics into standard ITSM change request fields (`short_description`, `routing_path`, `total_metric`, `links_used`, `risk`, `priority`).
- **Response Inspector Modal**: Interactive dialog to inspect raw JSON payloads, response headers, and ticket details.

---

## 🛠️ System Architecture

```
enterprise-network-route-optimizer/
├── public/
├── src/
│   ├── components/
│   │   ├── edges/
│   │   │   ├── CostEdge.jsx         # Custom ReactFlow edge with metric badge
│   │   │   └── EdgeEditorPanel.jsx  # Floating editor to adjust edge weight / delete edge
│   │   ├── nodes/
│   │   │   └── RouterNode.jsx       # Custom router node with status styling
│   │   ├── ControlSidebar.jsx       # Routing controls & ServiceNow config sidebar
│   │   ├── NetworkCanvas.jsx        # ReactFlow workspace & canvas toolbar
│   │   └── ServiceNowModal.jsx      # Response inspector modal for submitted tickets
│   ├── data/
│   │   └── defaultTopology.js       # Default sample network topology data
│   ├── hooks/
│   │   ├── useNetworkTopology.js    # State management for nodes and edges
│   │   ├── useServiceNowRequest.js  # ServiceNow submission state handler
│   │   └── useShortestPath.js       # Dijkstra computation trigger hook
│   ├── services/
│   │   └── servicenowApi.js         # REST transport layer (Live & Mock modes)
│   ├── utils/
│   │   └── dijkstraEngine.js        # Pure Dijkstra shortest path calculation engine
│   ├── App.jsx                      # Main application layout and component composer
│   ├── index.css                    # Tailwind CSS imports and global styles
│   └── main.jsx                     # Application entry point
├── index.html                       # HTML shell
├── package.json                     # Dependencies and scripts
├── postcss.config.js                # PostCSS configuration
├── tailwind.config.js               # Tailwind CSS theme configuration
└── vite.config.js                   # Vite bundle configuration
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/enterprise-network-route-optimizer.git
   cd enterprise-network-route-optimizer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

### Production Build

To build the static bundle for production:
```bash
npm run build
```

To preview the built app locally:
```bash
npm run preview
```

---

## 📡 ServiceNow Configuration

### Demo Mode (Offline)
By default, the application runs in **Demo Mode**. Clicking **"Trigger ServiceNow CR"** generates a simulated `CHG00xxxxx` ticket and displays the complete payload in a modal without needing an active ServiceNow instance.

### Live Mode Setup
To integrate with an actual ServiceNow Developer Instance:
1. Open the **ServiceNow Settings** drawer in the sidebar.
2. Switch mode to **Live Mode**.
3. Provide your instance details:
   - **Instance URL**: `https://devXXXXX.service-now.com`
   - **Username**: e.g., `admin`
   - **Password / API Key**: Instance password or API key.
4. **CORS Requirement**: Ensure CORS is enabled on your ServiceNow instance for the origin running this web app (e.g. `http://localhost:5173`).

---

## 🧮 Algorithm & Data Flow

```mermaid
graph TD
    Canvas[ReactFlow Topology Canvas] -->|Nodes & Links| TopologyHook[useNetworkTopology]
    TopologyHook -->|Graph Data| DijkstraEngine[dijkstraEngine.js]
    Sidebar[Control Sidebar] -->|Source & Target Selection| DijkstraEngine
    DijkstraEngine -->|Optimal Path & Distance| Canvas
    DijkstraEngine -->|Payload Builder| App[App.jsx]
    App -->|Trigger CR| ServiceNowService[servicenowApi.js]
    ServiceNowService -->|Mock / Live REST| ServiceNowAPI[ServiceNow Table API]
    ServiceNowAPI -->|Ticket Response| ServiceNowModal[ServiceNowModal UI]
```

1. **Topology Input**: Nodes and weighted links are manipulated directly on the canvas.
2. **Dijkstra Calculation**: `computeShortestPath(links, sourceId, targetId)` constructs an adjacency list and determines the minimum total metric path.
3. **Canvas Feedback**: Nodes and edges contained in `result.path` and `result.pathEdgeIds` are styled with active accent colors.
4. **Provisioning**: Clicking "Trigger ServiceNow CR" maps the calculated route and metric data into an ITSM Change Request payload.

---

## 🎓 Project Context

- **Course**: IT304P — Project Internship
- **Author**: Ojasv Singh
- **Tech Stack**: React 18, Vite, Tailwind CSS, ReactFlow, Lucide React icons.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
