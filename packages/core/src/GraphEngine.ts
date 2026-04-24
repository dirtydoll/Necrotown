import { emptyResources, type GameEdge, type GameGraph, type GameNode, type GameState, type ResourceType } from '@necrotown/types';

const isAcyclic = (orderedNodes: GameNode[], allNodes: GameNode[]) => orderedNodes.length === allNodes.length;

const createAdjacency = (nodes: GameNode[], edges: GameEdge[]) => {
  const indegree = new Map<string, number>();
  const outgoing = new Map<string, string[]>();

  for (const node of nodes) {
    indegree.set(node.id, 0);
    outgoing.set(node.id, []);
  }

  for (const edge of edges) {
    if (!indegree.has(edge.source) || !indegree.has(edge.target)) continue;
    indegree.set(edge.target, (indegree.get(edge.target) ?? 0) + 1);
    outgoing.get(edge.source)?.push(edge.target);
  }

  return { indegree, outgoing };
};

export const topologicalSort = (graph: GameGraph): GameNode[] => {
  const { indegree, outgoing } = createAdjacency(graph.nodes, graph.edges);

  const queue = [...graph.nodes]
    .filter((node) => (indegree.get(node.id) ?? 0) === 0)
    .sort((a, b) => a.id.localeCompare(b.id));

  const ordered: GameNode[] = [];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;

    ordered.push(current);
    const nextIds = [...(outgoing.get(current.id) ?? [])].sort();

    for (const nextId of nextIds) {
      indegree.set(nextId, (indegree.get(nextId) ?? 0) - 1);
      if ((indegree.get(nextId) ?? 0) === 0) {
        const found = graph.nodes.find((node) => node.id === nextId);
        if (found) queue.push(found);
      }
    }

    queue.sort((a, b) => a.id.localeCompare(b.id));
  }

  return isAcyclic(ordered, graph.nodes) ? ordered : [...graph.nodes].sort((a, b) => a.id.localeCompare(b.id));
};

const collectUpgradeMultiplier = (graph: GameGraph, buildingId: string) => {
  const incoming = graph.edges.filter((edge) => edge.target === buildingId);
  return incoming.reduce((total, edge) => {
    const sourceNode = graph.nodes.find((node) => node.id === edge.source);
    if (sourceNode?.data.type === 'upgrade') {
      return total * sourceNode.data.multiplier;
    }
    return total;
  }, 1);
};

const applyBuildingProduction = (resource: ResourceType, amount: number, state: GameState): GameState => ({
  ...state,
  resources: {
    ...state.resources,
    [resource]: state.resources[resource] + amount,
  },
});

export class GraphEngine {
  private readonly graph: GameGraph;

  constructor(graph: GameGraph) {
    this.graph = graph;
  }

  tick(currentState: GameState): GameState {
    const orderedNodes = topologicalSort(this.graph);
    let nextState: GameState = {
      tick: currentState.tick + 1,
      resources: { ...currentState.resources },
    };

    for (const node of orderedNodes) {
      if (node.data.type !== 'building') continue;
      const multiplier = collectUpgradeMultiplier(this.graph, node.id);
      const production = node.data.baseProduction * multiplier;
      nextState = applyBuildingProduction(node.data.resource, production, nextState);
    }

    return nextState;
  }

  static initialState(): GameState {
    return {
      tick: 0,
      resources: emptyResources(),
    };
  }
}
