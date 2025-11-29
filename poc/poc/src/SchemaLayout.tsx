import React, { useEffect, useState } from 'react';
import dagre from 'dagre';

interface Field {
  name: string;
  type: string;
}

interface TableNode {
  id: string;
  tableName: string;
  fields: Field[];
  position?: { x: number; y: number };
  width?: number;
  height?: number;
}

interface Connection {
  from: string;
  to: string;
}

interface SchemaDiagramProps {
  tables: TableNode[];
  connections: Connection[];
}

const calculateNodeDimensions = (node: TableNode): { width: number; height: number } => {
  // Approximate dimensions based on content
  const width = Math.max(200, node.tableName.length * 10);
  const height = 40 + (node.fields.length * 24); // Header + fields
  return { width, height };
};

const SchemaNode: React.FC<{ node: TableNode }> = ({ node }) => {
  return (
    <foreignObject
      x={node.position?.x || 0}
      y={node.position?.y || 0}
      width={node.width || 200}
      height={node.height || 100}
    >
      <div className="bg-white border-2 border-gray-300 rounded-lg overflow-hidden shadow-sm">
        {/* Table Header */}
        <div className="bg-gray-100 px-4 py-2 border-b-2 border-gray-300">
          <h3 className="font-bold text-gray-800">{node.tableName}</h3>
        </div>
        {/* Fields */}
        <div className="p-2">
          {node.fields.map((field, index) => (
            <div key={index} className="py-1 px-2 text-sm">
              <span className="text-gray-700">{field.name}</span>
              <span className="text-gray-500 ml-2">{field.type}</span>
            </div>
          ))}
        </div>
      </div>
    </foreignObject>
  );
};

const SchemaDiagram: React.FC<SchemaDiagramProps> = ({ tables, connections }) => {
  const [layout, setLayout] = useState<TableNode[]>(tables);

  useEffect(() => {
    // Create a new directed graph
    const g = new dagre.graphlib.Graph();

    // Set graph settings
    g.setGraph({
      rankdir: 'LR',
      nodesep: 70,
      ranksep: 100,
      marginx: 40,
      marginy: 40
    });

    // Default edge settings
    g.setDefaultEdgeLabel(() => ({}));

    // Add nodes to the graph
    tables.forEach(table => {
      const dimensions = calculateNodeDimensions(table);
      g.setNode(table.id, {
        ...table,
        ...dimensions,
        label: table.tableName
      });
    });

    // Add edges to the graph
    connections.forEach(({ from, to }) => {
      g.setEdge(from, to);
    });

    // Layout the graph
    dagre.layout(g);

    // Get the positioned nodes
    const positionedNodes = tables.map(table => {
      const node = g.node(table.id);
      return {
        ...table,
        position: { x: node.x - node.width / 2, y: node.y - node.height / 2 },
        width: node.width,
        height: node.height
      };
    });

    setLayout(positionedNodes);
  }, [tables, connections]);

  // Calculate SVG dimensions based on graph
  const svgDimensions = layout.reduce(
    (dims, node) => ({
      width: Math.max(dims.width, (node.position?.x || 0) + (node.width || 0) + 100),
      height: Math.max(dims.height, (node.position?.y || 0) + (node.height || 0) + 100)
    }),
    { width: 800, height: 600 }
  );

  const getPortPoints = (node: TableNode, isFrom: boolean): { x: number; y: number } => {
    const x = isFrom
      ? (node.position?.x || 0) + (node.width || 0)
      : (node.position?.x || 0);
    const y = (node.position?.y || 0) + ((node.height || 0) / 2);
    return { x, y };
  };

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
      style={{ maxHeight: '80vh' }}
    >
      {/* Render connections */}
      {connections.map(({ from, to }) => {
        const fromNode = layout.find(n => n.id === from);
        const toNode = layout.find(n => n.id === to);
        
        if (!fromNode || !toNode) return null;

        const start = getPortPoints(fromNode, true);
        const end = getPortPoints(toNode, false);

        // Create curved path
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
            {/* Arrow head */}
            <circle
              cx={end.x}
              cy={end.y}
              r="4"
              fill="#666"
            />
          </g>
        );
      })}

      {/* Render nodes */}
      {layout.map(node => (
        <SchemaNode key={node.id} node={node} />
      ))}
    </svg>
  );
};

export default SchemaDiagram;