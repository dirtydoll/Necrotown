export type ResourceType = 'wood' | 'stone' | 'metal';

export type ResourcePool = Record<ResourceType, number>;

export type BaseNodeData = {
  label: string;
};

export type ResourceNodeData = BaseNodeData & {
  type: 'resource';
  resource: ResourceType;
};

export type BuildingNodeData = BaseNodeData & {
  type: 'building';
  resource: ResourceType;
  baseProduction: number;
};

export type UpgradeNodeData = BaseNodeData & {
  type: 'upgrade';
  multiplier: number;
};

export type GameNodeData = ResourceNodeData | BuildingNodeData | UpgradeNodeData;

export type GameNode = {
  id: string;
  data: GameNodeData;
  position: { x: number; y: number };
};

export type GameEdge = {
  id: string;
  source: string;
  target: string;
};

export type GameGraph = {
  nodes: GameNode[];
  edges: GameEdge[];
};

export type GameState = {
  tick: number;
  resources: ResourcePool;
};

export type SerializedSave = {
  graph: GameGraph;
  state: GameState;
};

export const emptyResources = (): ResourcePool => ({
  wood: 0,
  stone: 0,
  metal: 0,
});
