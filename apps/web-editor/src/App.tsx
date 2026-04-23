import { useMemo, useState } from 'react';
import ReactFlow, { Background, Controls, MiniMap, addEdge, useEdgesState, useNodesState, type Connection } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { GraphEngine } from '@necrotown/core';
import type { GameGraph, GameNode, GameNodeData, GameState, ResourceType, SerializedSave } from '@necrotown/types';

type NodeKind = 'resource' | 'building' | 'upgrade';

const resourceCycle: ResourceType[] = ['wood', 'stone', 'metal'];

const initialNodes: GameNode[] = [
  {
    id: 'resource-1',
    position: { x: 100, y: 120 },
    data: { type: 'resource', label: 'Wood Storage', resource: 'wood' },
  },
  {
    id: 'building-1',
    position: { x: 400, y: 120 },
    data: { type: 'building', label: 'Lumber Mill', resource: 'wood', baseProduction: 2 },
  },
  {
    id: 'upgrade-1',
    position: { x: 250, y: 260 },
    data: { type: 'upgrade', label: 'Steel Tools', multiplier: 1.5 },
  },
];

const initialEdges = [
  { id: 'edge-upgrade-building', source: 'upgrade-1', target: 'building-1' },
  { id: 'edge-building-resource', source: 'building-1', target: 'resource-1' },
];

const nodeLabel = (data: GameNodeData): string => {
  if (data.type === 'building') return `${data.label} (${data.baseProduction}/tick ${data.resource})`;
  if (data.type === 'upgrade') return `${data.label} (x${data.multiplier})`;
  return `${data.label} (${data.resource})`;
};

const asGraph = (nodes: GameNode[], edges: { id: string; source: string; target: string }[]): GameGraph => ({
  nodes,
  edges,
});

const nextResource = (nodes: GameNode[]) => {
  return resourceCycle[nodes.length % resourceCycle.length];
};

const createNodeData = (kind: NodeKind, index: number, nodes: GameNode[]): GameNodeData => {
  const resource = nextResource(nodes);
  if (kind === 'resource') return { type: 'resource', label: `Resource ${index}`, resource };
  if (kind === 'building') return { type: 'building', label: `Building ${index}`, resource, baseProduction: 1 };
  return { type: 'upgrade', label: `Upgrade ${index}`, multiplier: 1.25 };
};

export const App = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [state, setState] = useState<GameState>(GraphEngine.initialState());
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [saveJson, setSaveJson] = useState('');

  const selectedNode = useMemo(() => nodes.find((node) => node.id === selectedNodeId) ?? null, [nodes, selectedNodeId]);

  const connect = (connection: Connection) => {
    setEdges((currentEdges) => addEdge({ ...connection, id: `edge-${Date.now()}` }, currentEdges));
  };

  const addNode = (kind: NodeKind) => {
    const index = nodes.filter((n) => n.data.type === kind).length + 1;
    const newNode: GameNode = {
      id: `${kind}-${Date.now()}`,
      position: { x: 100 + index * 40, y: 80 + index * 60 },
      data: createNodeData(kind, index, nodes),
    };
    setNodes((current) => [...current, newNode]);
  };

  const runTick = () => {
    const graph = asGraph(nodes, edges);
    const engine = new GraphEngine(graph);
    setState((current) => engine.tick(current));
  };

  const saveGraph = () => {
    const payload: SerializedSave = {
      graph: asGraph(nodes, edges),
      state,
    };
    setSaveJson(JSON.stringify(payload, null, 2));
  };

  const loadGraph = () => {
    try {
      const parsed = JSON.parse(saveJson) as SerializedSave;
      setNodes(parsed.graph.nodes);
      setEdges(parsed.graph.edges);
      setState(parsed.state);
      setSelectedNodeId(null);
    } catch {
      alert('Invalid JSON payload.');
    }
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <h2>Necrotown Prototype</h2>
        <div className="button-row">
          <button onClick={() => addNode('resource')}>Add Resource</button>
          <button onClick={() => addNode('building')}>Add Building</button>
          <button onClick={() => addNode('upgrade')}>Add Upgrade</button>
        </div>

        <button onClick={runTick}>Run 1 Tick</button>
        <p>Tick: {state.tick}</p>

        <h3>Resources</h3>
        <ul>
          <li>Wood: {state.resources.wood.toFixed(2)}</li>
          <li>Stone: {state.resources.stone.toFixed(2)}</li>
          <li>Metal: {state.resources.metal.toFixed(2)}</li>
        </ul>

        <h3>Inspector</h3>
        {selectedNode ? <p>{nodeLabel(selectedNode.data)}</p> : <p>Select a node to inspect.</p>}

        <h3>Save / Load JSON</h3>
        <div className="button-row">
          <button onClick={saveGraph}>Save</button>
          <button onClick={loadGraph}>Load</button>
        </div>
        <textarea
          value={saveJson}
          onChange={(event) => setSaveJson(event.target.value)}
          placeholder="Graph + state JSON"
          rows={16}
        />
      </aside>

      <main className="canvas">
        <ReactFlow
          nodes={nodes.map((node) => ({ ...node, data: { ...node.data, label: nodeLabel(node.data) } }))}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={connect}
          onNodeClick={(_, node) => setSelectedNodeId(node.id)}
          fitView
        >
          <Background />
          <MiniMap />
          <Controls />
        </ReactFlow>
      </main>
    </div>
  );
};
