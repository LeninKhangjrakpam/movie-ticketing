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
  const height = HEADER_HEIGHT + node.fields.length * FIELD_HEIGHT * 1.2;
  return { width, height };
};

const getFieldPosition = (
  node: TableNode,
  fieldId: string
): { x: number; y: number } | null => {
  const fieldIndex = node.fields.findIndex((f) => f.id === fieldId);
  if (fieldIndex === -1) return null;

  return {
    x: node.position.x,
    y:
      node.position.y +
      HEADER_HEIGHT +
      fieldIndex * FIELD_HEIGHT +
      FIELD_HEIGHT / 2,
  };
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
            className="py-1 px-2 text-sm flex justify-between items-center border-b"
            style={{ height: `${FIELD_HEIGHT}px` }}
          >
            <span className="text-gray-700">{field.name}</span>
            <span className="text-gray-500 ml-2">{field.type}</span>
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
    const controlPoint1X = start.x - 100;
    const controlPoint2X = end.x - 100;

    const path = `
      M ${start.x} ${start.y}
      C ${controlPoint1X} ${start.y},
        ${controlPoint2X} ${end.y},
        ${end.x} ${end.y}
    `;

    return (
      <g transform="translate(0, 10)">
        <path d={path} fill="none" stroke="#666" strokeWidth="2" />
        <circle cx={end.x} cy={end.y} r="4" fill="#666" />
      </g>
    );
  }

  const midX = (start.x + end.x) / 2;

  // Function to generate a cubic Bezier curve with a small curve
  type Point = {
    x: number;
    y: number;
  };
  function getPoints(
    startPoint: Point,
    bendPoint1: Point,
    bendPoint2: Point,
    endPoint: Point
  ) {
    const dx1 = bendPoint1.x - startPoint.x;
    const dy1 = bendPoint1.y - startPoint.y;

    const dx2 = bendPoint2.x - endPoint.x;
    const dy2 = bendPoint2.y - endPoint.y;

    function getControlPoint1() {
      const d = 10;
      return {
        x: bendPoint1.x - d <= startPoint.x ? bendPoint1.x : bendPoint1.x - d,
        y: bendPoint1.y,
      };
    }

    function getControlPoint2() {
      const d = 10;
      if (bendPoint2.y > bendPoint1.y) {
        return {
          x: bendPoint1.x,
          y: bendPoint1.y + d > bendPoint2.y ? bendPoint2.y : bendPoint1.y + d,
        };
      } else if (bendPoint2.y === bendPoint1.y) {
        return {
          x: bendPoint1.x,
          y: bendPoint1.y,
        };
      } else {
        return {
          x: bendPoint1.x,
          y: bendPoint1.y - d < bendPoint2.y ? bendPoint2.y : bendPoint1.y - d,
        };
      }
    }

    function getControlPoint3() {
      const d = 10
      if (bendPoint2.y > bendPoint1.y) {
        return {
          x: bendPoint2.x,
          y: bendPoint2.y - d < bendPoint1.y ? bendPoint1.y : bendPoint2.y - d,
        }
      } else if (bendPoint2.y === bendPoint1.y) {
        return {
          x: bendPoint2.x,
          y: bendPoint2.y,
        }
      } else {
        return {
          x: bendPoint2.x,
          y: bendPoint2.y + d > bendPoint1.y ? bendPoint1.y : bendPoint2.y + d,
        }
      }
    }

    function getControlPoint4() {
      const d = 10
      return {
        x: bendPoint2.x + d >= endPoint.x ? bendPoint2.x : bendPoint2.x + d,
        y: bendPoint2.y
      }
    }

    // Control points (close to the bend points but a bit offset for a small curve)
    const offset = 0.1;
    const control1 = {
      // x: bendPoint1.x - dx1 * offset, // Slightly offset for small curve
      // y: bendPoint1.y - dy1 * offset,
      x: getControlPoint1().x,
      y: getControlPoint1().y,
    };

    const control2 = {
      // x: bendPoint2.x - dx2 * offset, // Slightly offset for small curve
      // y: bendPoint2.y - dy2 * offset,
      x: getControlPoint2().x,
      y: getControlPoint2().y,
    };

    const control3 = {
      x: getControlPoint3().x,
      y: getControlPoint3().y,
    };

    const control4 = {
      // x: bendPoint2.x + dx2 * offset, // Slightly offset for small curve
      // y: bendPoint2.y - dy2 * offset,
      x: getControlPoint4().x,
      y: getControlPoint4().y,
    };

    // Return the cubic Bezier curve path string
    return [
      { x: startPoint.x, y: startPoint.y },
      { x: control1.x, y: control1.y },
      { x: bendPoint1.x, y: bendPoint1.y },
      { x: control2.x, y: control2.y },
      { x: control3.x, y: control3.y },
      { x: bendPoint2.x, y: bendPoint2.y },
      { x: control4.x, y: control4.y },
      { x: endPoint.x, y: endPoint.y },
    ];
  }

  function generateSoftCurve(
    startPoint: Point,
    bendPoint1: Point,
    bendPoint2: Point,
    endPoint: Point
  ) {
    // Calculate the direction vectors between the points
    const dx1 = bendPoint1.x - startPoint.x;
    const dy1 = bendPoint1.y - startPoint.y;

    const dx2 = bendPoint2.x - endPoint.x;
    const dy2 = bendPoint2.y - endPoint.y;

    // Control points (close to the bend points but a bit offset for a small curve)
    const offset = 0.1;
    const control1 = {
      x: bendPoint1.x - dx1 * offset, // Slightly offset for small curve
      y: bendPoint1.y - dy1 * offset,
    };

    const control2 = {
      x: bendPoint2.x - dx2 * offset, // Slightly offset for small curve
      y: bendPoint2.y - dy2 * offset,
    };

    // Return the cubic Bezier curve path string
    // return `M ${startPoint.x} ${startPoint.y} C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${endPoint.x} ${endPoint.y}`;
    return `M ${startPoint.x} ${startPoint.y} L ${control1.x} ${control1.y} L${control2.x} ${control2.y} L${endPoint.x} ${endPoint.y}`;
  }

  // const path = `
  //   M ${start.x} ${start.y}
  //   C ${midX} ${start.y},
  //     ${midX} ${end.y},
  //     ${end.x} ${end.y}
  // `;

  const path = `
    M ${start.x} ${start.y}
    L ${midX} ${start.y}
    L  ${midX} ${end.y}
    L ${end.x} ${end.y}
  `;

  const ps = getPoints(
    { x: start.x, y: start.y },
    { x: midX, y: start.y },
    { x: midX, y: end.y },
    { x: end.x, y: end.y }
  );
  const bPath = `
    M ${ps[0].x} ${ps[0].y}
    L ${ps[1].x} ${ps[1].y}
    C ${ps[2].x} ${ps[2].y},
      ${ps[2].x} ${ps[2].y},
      ${ps[3].x} ${ps[3].y}
    L ${ps[4].x} ${ps[4].y}
    C ${ps[5].x} ${ps[5].y},
      ${ps[5].x} ${ps[5].y},
      ${ps[6].x} ${ps[6].y}
    L ${ps[7].x} ${ps[7].y}
  `;

  return (
    <g transform="translate(0, 10)">
      <path d={bPath} fill="none" stroke="salmon" strokeWidth="2" />
      <circle cx={start.x} cy={start.y} r="4" fill="#666" />
      <circle cx={end.x} cy={end.y} r="4" fill="#666" />
      {/* <circle cx={midX} cy={start.y} r="4" fill="red" />
      <circle cx={midX} cy={end.y} r="4" fill="red" /> */}
      {getPoints(
        { x: start.x, y: start.y },
        { x: midX, y: start.y },
        { x: midX, y: end.y },
        { x: end.x, y: end.y }
      ).map((point, index) => (
        // <circle
        //   cx={point.x}
        //   cy={point.y}
        //   r="4"
        //   fill={index === 3 || index === 4 ? "green" : "blue"}
        //   key={index}
        // />
        <></>
      ))}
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

    // Add one edge per table connection to help with layout
    const uniqueTableConnections = new Set(
      connections.map((c) => `${c.fromTable}-${c.toTable}`)
    );
    uniqueTableConnections.forEach((conn) => {
      const [from, to] = conn.split("-");
      if (from !== to) {
        // Ignore self-loops for layout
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

            const startPos = getFieldPosition(fromNode, fromField);
            const endPos = getFieldPosition(toNode, toField);

            if (!startPos || !endPos) return null;

            const start = {
              x: fromNode.position.x + fromNode.width,
              y: startPos.y,
            };
            const end = { x: toNode.position.x, y: endPos.y };

            const isSelfLoop = fromTable === toTable;

            return (
              <ConnectionLine
                key={index}
                start={start}
                end={end}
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
        { id: "created_at", name: "created_at", type: "TIMESTAMPer" },
      ],
    },
    {
      id: "posts",
      tableName: "Posts",
      fields: [
        { id: "id", name: "id", type: "uuid PRIMARY KEY" },
        { id: "author_id", name: "author_id", type: "uuid" },
        { id: "title", name: "title", type: "VARCHAR(255)" },
        { id: "content", name: "content", type: "TEXT" },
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
    // Self-referential relationship (manager)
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
