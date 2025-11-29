import React, { useEffect, useState, useRef } from "react";
import dagre from "dagre";

interface Field {
  id: string;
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

interface FieldConnection {
  fromTable: string;
  fromField: string;
  toTable: string;
  toField: string;
}

interface SchemaDiagramProps {
  tables: Omit<TableNode, "position" | "width" | "height">[];
  connections: FieldConnection[];
}

interface DragState {
  nodeId: string | null;
  offset: { x: number; y: number };
}

const FIELD_HEIGHT = 24;
const HEADER_HEIGHT = 40;
const MIN_WIDTH = 200;

const calculateNodeDimensions = (
  node: Omit<TableNode, "position" | "width" | "height">
): { width: number; height: number } => {
  const width = Math.max(MIN_WIDTH, node.tableName.length * 10);
  const height = HEADER_HEIGHT + node.fields.length * FIELD_HEIGHT;
  return { width, height };
};

const getFieldPosition = (
  node: TableNode,
  fieldId: string,
  isSource: boolean,
  sourceIsLeft: boolean
): { x: number; y: number } | null => {
  const fieldIndex = node.fields.findIndex((f) => f.id === fieldId);
  if (fieldIndex === -1) return null;

  const y =
    node.position.y +
    HEADER_HEIGHT +
    fieldIndex * FIELD_HEIGHT +
    FIELD_HEIGHT / 2;
  let x;

  if (isSource) {
    x = sourceIsLeft ? node.position.x + node.width : node.position.x;
  } else {
    x = sourceIsLeft ? node.position.x : node.position.x + node.width;
  }

  return { x, y };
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
      }}
      onMouseDown={(e) => onDragStart(node.id, e)}
    >
      <div className="bg-gray-100 px-4 py-2 border-b-2 border-gray-300">
        <h3 className="font-bold text-gray-800">{node.tableName}</h3>
      </div>
      <div className="p-2">
        {node.fields.map((field) => (
          <div
            key={field.id}
            className="relative py-1 px-2 text-sm flex justify-between items-center hover:bg-gray-50"
            style={{ height: `${FIELD_HEIGHT}px` }}
          >
            {/* Left port */}
            <div className="absolute left-0 top-1/2 w-2 h-2 bg-blue-500 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
            <span className="text-gray-700">{field.name}</span>
            <span className="text-gray-500 ml-2">{field.type}</span>
            {/* Right port */}
            <div className="absolute right-0 top-1/2 w-2 h-2 bg-blue-500 rounded-full transform translate-x-1/2 -translate-y-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
};

const ConnectionLine: React.FC<{
  start: { x: number; y: number };
  end: { x: number; y: number };
  isSelfLoop?: boolean;
}> = ({ start, end, isSelfLoop }) => {
  if (isSelfLoop) {
    // Create a wider curve for self-loops
    const controlPointOffset = 150;
    const controlPoint1X = start.x + controlPointOffset;
    const controlPoint2X = end.x + controlPointOffset;

    const path = `
      M ${start.x} ${start.y}
      C ${controlPoint1X} ${start.y},
        ${controlPoint2X} ${end.y},
        ${end.x} ${end.y}
    `;

    return (
      <g>
        <path d={path} fill="none" stroke="#666" strokeWidth="2" />
        <circle cx={end.x} cy={end.y} r="4" fill="#666" />
      </g>
    );
  }

  const midX = (start.x + end.x) / 2;

  const path = `
    M ${start.x} ${start.y}
    C ${midX} ${start.y},
      ${midX} ${end.y},
      ${end.x} ${end.y}
  `;

  return (
    <g>
      <path d={path} fill="none" stroke="#666" strokeWidth="2" />
      <circle cx={end.x} cy={end.y} r="4" fill="#666" />
    </g>
  );
};

const SchemaDiagram: React.FC<SchemaDiagramProps> = ({
  tables,
  connections,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<TableNode[]>([]);
  const [dragState, setDragState] = useState<DragState>({
    nodeId: null,
    offset: { x: 0, y: 0 },
  });

  useEffect(() => {
    const g = new dagre.graphlib.Graph();
    g.setGraph({
      rankdir: "LR",
      nodesep: 100,
      ranksep: 200,
      marginx: 40,
      marginy: 40,
    });
    g.setDefaultEdgeLabel(() => ({}));

    const nodesWithDimensions = tables.map((table) => ({
      ...table,
      ...calculateNodeDimensions(table),
    }));

    nodesWithDimensions.forEach((node) => {
      g.setNode(node.id, {
        width: node.width,
        height: node.height,
        label: node.tableName,
      });
    });

    const uniqueTableConnections = new Set(
      connections.map((c) => `${c.fromTable}-${c.toTable}`)
    );
    uniqueTableConnections.forEach((conn) => {
      const [from, to] = conn.split("-");
      if (from !== to) {
        g.setEdge(from, to);
      }
    });

    dagre.layout(g);

    const positionedNodes = nodesWithDimensions.map((table) => {
      const node = g.node(table.id);
      return {
        ...table,
        position: {
          x: node.x - node.width / 2,
          y: node.y - node.height / 2,
        },
      };
    });

    setLayout(positionedNodes);
  }, [tables, connections]);

  const handleDragStart = (nodeId: string, e: React.MouseEvent) => {
    const node = layout.find((n) => n.id === nodeId);
    if (!node) return;

    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return;

    setDragState({
      nodeId,
      offset: {
        x: e.clientX - (node.position.x + containerRect.left),
        y: e.clientY - (node.position.y + containerRect.top),
      },
    });
  };

  const handleDragMove = (e: React.MouseEvent) => {
    if (!dragState.nodeId) return;

    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return;

    const newX = e.clientX - containerRect.left - dragState.offset.x;
    const newY = e.clientY - containerRect.top - dragState.offset.y;

    setLayout((prev) =>
      prev.map((node) =>
        node.id === dragState.nodeId
          ? { ...node, position: { x: newX, y: newY } }
          : node
      )
    );
  };

  const handleDragEnd = () => {
    setDragState({ nodeId: null, offset: { x: 0, y: 0 } });
  };

  const dimensions = layout.reduce(
    (dims, node) => ({
      width: Math.max(dims.width, node.position.x + node.width + 100),
      height: Math.max(dims.height, node.position.y + node.height + 100),
    }),
    { width: 800, height: 600 }
  );

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ width: dimensions.width, height: dimensions.height }}
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
    >
      <svg
        className="absolute top-0 left-0"
        width="100%"
        height="100%"
        style={{ zIndex: 1 }}
      >
        {connections.map(
          ({ fromTable, fromField, toTable, toField }, index) => {
            const fromNode = layout.find((n) => n.id === fromTable);
            const toNode = layout.find((n) => n.id === toTable);

            if (!fromNode || !toNode) return null;

            const isSelfLoop = fromTable === toTable;
            const sourceIsLeft = fromNode.position.x > toNode.position.x;

            const startPos = getFieldPosition(
              fromNode,
              fromField,
              true,
              sourceIsLeft
            );
            const endPos = getFieldPosition(
              toNode,
              toField,
              false,
              sourceIsLeft
            );

            if (!startPos || !endPos) return null;

            return (
              <ConnectionLine
                key={index}
                start={startPos}
                end={endPos}
                isSelfLoop={isSelfLoop}
              />
            );
          }
        )}
      </svg>

      <div className="absolute top-0 left-0" style={{ zIndex: 2 }}>
        {layout.map((node) => (
          <SchemaNode key={node.id} node={node} onDragStart={handleDragStart} />
        ))}
      </div>
    </div>
  );
};

export default () => {
  const tables = [
    {
      id: "users",
      tableName: "Users",
      fields: [
        { id: "id", name: "id", type: "uuid PRIMARY KEY" },
        { id: "email", name: "email", type: "VARCHAR(255)" },
        { id: "manager_id", name: "manager_id", type: "uuid" },
      ],
    },
    {
      id: "posts",
      tableName: "Posts",
      fields: [
        { id: "id", name: "id", type: "uuid PRIMARY KEY" },
        { id: "author_id", name: "author_id", type: "uuid" },
        { id: "title", name: "title", type: "VARCHAR(255)" },
      ],
    },
  ];

  const connections = [
    // Regular foreign key relationship
    {
      fromTable: "users",
      fromField: "id",
      toTable: "posts",
      toField: "author_id",
    },
    // Self-referential relationship
    {
      fromTable: "users",
      fromField: "id",
      toTable: "users",
      toField: "manager_id",
    },
  ];

  return (
    <div className="overflow-auto border border-gray-200 rounded-lg">
      <SchemaDiagram tables={tables} connections={connections} />
    </div>
  );
};
