import React, { useState, useRef, useEffect } from 'react';

interface Point {
  x: number;
  y: number;
}

interface Node {
  id: string;
  position: Point;
  content: string;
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

const Diagram: React.FC<DiagramProps> = ({
  initialNodes = [],
  initialConnections = [],
  onNodeMove,
  onConnect,
}) => {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [connections, setConnections] = useState<Connection[]>(initialConnections);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<Point>({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const handleMouseDown = (e: React.MouseEvent, nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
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

    setNodes(prev =>
      prev.map(node =>
        node.id === draggingNode
          ? { ...node, position: newPosition }
          : node
      )
    );

    onNodeMove?.(draggingNode, newPosition);
  };

  const handleMouseUp = () => {
    setDraggingNode(null);
  };

  useEffect(() => {
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      style={{
        width: "100vw",
        height: "100vh",
        minHeight: '400px',
        border: "1px solid black",
        backgroundColor: "grey",
      }}
      onMouseMove={handleMouseMove}
    >
      {/* Render connections */}
      {connections.map(({ from, to }) => {
        const fromNode = nodes.find(n => n.id === from);
        const toNode = nodes.find(n => n.id === to);
        if (!fromNode || !toNode) return null;

        return (
          <line
            key={`${from}-${to}`}
            x1={fromNode.position.x}
            y1={fromNode.position.y}
            x2={toNode.position.x}
            y2={toNode.position.y}
            stroke="black"
            strokeWidth="2"
          />
        );
      })}

      {/* Render nodes */}
      {nodes.map(node => (
        <g
          key={node.id}
          transform={`translate(${node.position.x},${node.position.y})`}
          onMouseDown={e => handleMouseDown(e, node.id)}
          style={{ cursor: 'move' }}
        >
          <circle
            r="30"
            fill="white"
            stroke="black"
            strokeWidth="2"
          />
          <text
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="12"
          >
            {node.content}
          </text>
        </g>
      ))}
    </svg>
  );
};

export default Diagram;