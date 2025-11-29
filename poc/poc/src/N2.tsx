import React, { useState, useRef, useEffect } from "react";

interface Point {
  x: number;
  y: number;
}

interface Port {
  type: "left" | "right";
  position: Point;
}

interface Node {
  id: string;
  position: Point;
  content: string;
  ports: {
    left: Port;
    right: Port;
  };
}

interface Connection {
  from: string;
  to: string;
}

interface DiagramProps {
  initialNodes?: Node[];
  initialConnections?: Connection[];
  onNodeMove?: (id: string, position: Point) => void;
  onConnect?: (from: string, to: string) => void;
}

const PORT_OFFSET = 30; // Distance of ports from node center

const calculatePortPositions = (
  nodePosition: Point
): { left: Port; right: Port } => ({
  left: {
    type: "left",
    position: {
      x: nodePosition.x - PORT_OFFSET,
      y: nodePosition.y,
    },
  },
  right: {
    type: "right",
    position: {
      x: nodePosition.x + PORT_OFFSET,
      y: nodePosition.y,
    },
  },
});

const Diagram: React.FC<DiagramProps> = ({
  initialNodes = [],
  initialConnections = [],
  onNodeMove,
  onConnect,
}) => {
  const [nodes, setNodes] = useState<Node[]>(
    initialNodes.map((node) => ({
      ...node,
      ports: calculatePortPositions(node.position),
    }))
  );
  const [connections, setConnections] =
    useState<Connection[]>(initialConnections);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<Point>({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const handleMouseDown = (e: React.MouseEvent, nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;

    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    setDraggingNode(nodeId);
    setDragOffset({
      x: e.clientX - (node.position.x + rect.left),
      y: e.clientY - (node.position.y + rect.top),
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingNode) return;

    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    const newPosition = {
      x: e.clientX - rect.left - dragOffset.x,
      y: e.clientY - rect.top - dragOffset.y,
    };

    setNodes((prev) =>
      prev.map((node) =>
        node.id === draggingNode
          ? {
              ...node,
              position: newPosition,
              ports: calculatePortPositions(newPosition),
            }
          : node
      )
    );

    onNodeMove?.(draggingNode, newPosition);
  };

  const handleMouseUp = () => {
    setDraggingNode(null);
  };

  const getConnectionPoints = (fromNode: Node, toNode: Node) => {
    // Determine which ports to use based on relative positions
    if (fromNode.position.x <= toNode.position.x) {
      // fromNode is to the left of toNode
      return {
        start: fromNode.ports.right.position,
        end: toNode.ports.left.position,
      };
    } else {
      // fromNode is to the right of toNode
      return {
        start: fromNode.ports.left.position,
        end: toNode.ports.right.position,
      };
    }
  };

  useEffect(() => {
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      onMouseMove={handleMouseMove}
      style={{
        minHeight: "400px",
        height: "100vh",
        width: "100vw",
        border: "1px solid black",
        backgroundImage: "repeating-linear-gradient(0deg, #eee 0 1px, transparent 2px 20px), repeating-linear-gradient(90deg, #eee 0 1px, transparent 2px 20px)",
      }}
    >
      {/* Render connections */}
      {connections.map(({ from, to }) => {
        const fromNode = nodes.find((n) => n.id === from);
        const toNode = nodes.find((n) => n.id === to);
        if (!fromNode || !toNode) return null;

        const { start, end } = getConnectionPoints(fromNode, toNode);

        return (
          <line
            key={`${from}-${to}`}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke="black"
            strokeWidth="2"
          />
        );
      })}

      {/* Render nodes */}
      {nodes.map((node) => (
        <g
          key={node.id}
          transform={`translate(${node.position.x},${node.position.y})`}
          onMouseDown={(e) => handleMouseDown(e, node.id)}
          style={{ cursor: "move" }}
        >
          {/* Node body */}
          <circle r="30" fill="white" stroke="black" strokeWidth="2" />

          {/* Left port */}
          <circle
            cx={-PORT_OFFSET}
            cy="0"
            r="5"
            fill="blue"
            stroke="black"
            strokeWidth="1"
          />

          {/* Right port */}
          <circle
            cx={PORT_OFFSET}
            cy="0"
            r="5"
            fill="blue"
            stroke="black"
            strokeWidth="1"
          />

          {/* Node content */}
          <text textAnchor="middle" dominantBaseline="middle" fontSize="12">
            {node.content}
          </text>
        </g>
      ))}
    </svg>
  );
};

export default Diagram;
