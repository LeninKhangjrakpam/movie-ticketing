import React, { useEffect, useState, useRef } from 'react';
import dagre from 'dagre';

interface Field {
  name: string;
  type: string;
}

interface TableNode {
  id: string;
  tableName: string;
  fields: Field[];
  position: { x: number; y: number };
  width: number;
  height: number;
}

interface Connection {
  from: string;
  to: string;
}

interface SchemaDiagramProps {
  tables: Omit<TableNode, 'position' | 'width' | 'height'>[];
  connections: Connection[];
}

interface DragState {
  nodeId: string | null;
  offset: { x: number; y: number };
}

const calculateNodeDimensions = (node: TableNode): { width: number; height: number } => {
  const width = Math.max(200, node.tableName.length * 10);
  const height = 40 + (node.fields.length * 24);
  return { width, height };
};

const SchemaNode: React.FC<{
  node: TableNode;
  onDragStart: (nodeId: string, e: React.MouseEvent) => void;
}> = ({ node, onDragStart }) => {
  return (
    <div
      className="absolute bg-white border-2 border-gray-300 rounded-lg overflow-hidden shadow-sm cursor-move"
      style={{
        left: node.position.x,
        top: node.position.y,
        width: node.width,
        height: node.height,
        position: "absolute",
      }}
      onMouseDown={(e) => onDragStart(node.id, e)}
    >
      <div className="bg-gray-100 px-4 py-2 border-b-2 border-gray-300">
        <h3 className="font-bold text-gray-800">{node.tableName}</h3>
      </div>
      <div className="p-2">
        {node.fields.map((field, index) => (
          <div key={index} className="py-1 px-2 text-sm">
            <span className="text-gray-700">{field.name}</span>
            <span className="text-gray-500 ml-2">{field.type}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const SchemaDiagram: React.FC<SchemaDiagramProps> = ({ tables, connections }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<TableNode[]>([]);
  const [dragState, setDragState] = useState<DragState>({
    nodeId: null,
    offset: { x: 0, y: 0 },
  });

  // Initialize layout with dagre
  useEffect(() => {
    const g = new dagre.graphlib.Graph();
    g.setGraph({
      rankdir: 'LR',
      nodesep: 70,
      ranksep: 100,
      marginx: 40,
      marginy: 40
    });
    g.setDefaultEdgeLabel(() => ({}));

    // Add nodes with dimensions
    const nodesWithDimensions = tables.map(table => ({
      ...table,
      ...calculateNodeDimensions(table as TableNode),
    }));

    nodesWithDimensions.forEach(node => {
      g.setNode(node.id, {
        width: node.width,
        height: node.height,
        label: node.tableName
      });
    });

    // Add edges
    connections.forEach(({ from, to }) => {
      g.setEdge(from, to);
    });

    dagre.layout(g);

    // Convert to our layout format
    const positionedNodes = nodesWithDimensions.map(table => {
      const node = g.node(table.id);
      return {
        ...table,
        position: {
          x: node.x - node.width / 2,
          y: node.y - node.height / 2
        }
      };
    });

    setLayout(positionedNodes);
  }, [tables, connections]);

  const handleDragStart = (nodeId: string, e: React.MouseEvent) => {
    const node = layout.find(n => n.id === nodeId);
    if (!node) return;

    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return;

    setDragState({
      nodeId,
      offset: {
        x: e.clientX - (node.position.x + containerRect.left),
        y: e.clientY - (node.position.y + containerRect.top),
      }
    });
  };

  const handleDragMove = (e: React.MouseEvent) => {
    if (!dragState.nodeId) return;

    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return;

    const newX = e.clientX - containerRect.left - dragState.offset.x;
    const newY = e.clientY - containerRect.top - dragState.offset.y;

    setLayout(prev =>
      prev.map(node =>
        node.id === dragState.nodeId
          ? { ...node, position: { x: newX, y: newY } }
          : node
      )
    );
  };

  const handleDragEnd = () => {
    setDragState({ nodeId: null, offset: { x: 0, y: 0 } });
  };

  const getPortPoints = (node: TableNode, isFrom: boolean): { x: number; y: number } => {
    const x = isFrom
      ? node.position.x + node.width
      : node.position.x;
    const y = node.position.y + (node.height / 2);
    return { x, y };
  };

  // Calculate container dimensions
  const dimensions = layout.reduce(
    (dims, node) => ({
      width: Math.max(dims.width, node.position.x + node.width + 100),
      height: Math.max(dims.height, node.position.y + node.height + 100)
    }),
    { width: 800, height: 600 }
  );

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ 
        // width: dimensions.width, height: dimensions.height, 
        position: "relative", 
        border: "2px solid black",
        width: "100vw",
        height: "100vh"
       }}
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
    >
      {/* SVG layer for connections */}
      <svg
        className="absolute top-0 left-0"
        width="100%"
        height="100%"
        style={{ zIndex: 1, position: "absolute", border: "2px solid salmon", top: 0, left: 0, width: "100%", height: "100%" }}
      >
        {connections.map(({ from, to }) => {
          const fromNode = layout.find(n => n.id === from);
          const toNode = layout.find(n => n.id === to);
          
          if (!fromNode || !toNode) return null;

          const start = getPortPoints(fromNode, true);
          const end = getPortPoints(toNode, false);

          const path = `
            M ${start.x} ${start.y}
            C ${start.x + 50} ${start.y},
              ${end.x - 50} ${end.y},
              ${end.x} ${end.y}
          `;

          return (
            <g key={`${from}-${to}`}>
              <path
                d={path}
                fill="none"
                stroke="#666"
                strokeWidth="2"
              />
              <circle
                cx={end.x}
                cy={end.y}
                r="4"
                fill="#666"
              />
            </g>
          );
        })}
      </svg>

      {/* Node layer */}
      <div className="absolute top-0 left-0" style={{ zIndex: 2, position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}>
        {layout.map(node => (
          <SchemaNode
            key={node.id}
            node={node}
            onDragStart={handleDragStart}
          />
        ))}
      </div>
    </div>
  );
};

export default SchemaDiagram;