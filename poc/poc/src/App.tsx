import "./App.css";
import EdgeVisualization from "./Cnv";
import Cnv2 from "./Cnv2";
import Diag from "./Diag";
import Diag1 from "./Diag1";
import N1 from "./N1";
import N2 from "./N2";
import Schema from "./Schema";
import Schema2 from "./Schema2";
import Schema3 from "./Schema3";
import DraggableComponent from "./Drag";
import { useEffect, useState } from "react";
import { Node, getRandomNode, getPortAlignment } from "./Node";
import { Edges } from "./Edges";
import EdgeLayout from "./EdgeLayout";
import { Point } from "./Point";

function App1() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edges[]>([]);

  const [showGuidePoint, setShowGuidePoint] = useState<boolean>(true);

  const setNodePos = (id: number, position: Point) => {
    // Update Node position
    const newNodes = nodes.map((node) =>
      node.id === id ? { ...node, x: position.x, y: position.y } : node
    );
    // Update Port alignment
    edges.forEach((edge) => {
      const fN = edge.from;
      const tN = edge.to;
      const n1 = newNodes.find((node) => node.id === fN.id);
      const n2 = newNodes.find((node) => node.id === tN.id);
      // Self loop case
      if (edge.from.id === id && edge.to.id === id) {
        const n = newNodes.find((node) => node.id === fN.id);
        if (n) n.portAlignment = "left";
      } else if (edge.from.id === id || edge.to.id === id) {
        const [fPA, tPA] = getPortAlignment(
          { x: n1?.x!, y: n1?.y! },
          fN.width,
          { x: n2?.x!, y: n2?.y! },
          tN.width
        );
        if (n1) n1.portAlignment = fPA;
        if (n2) n2.portAlignment = tPA;
      }
    });
    // Update edges info with new node info
    const newEdges = edges.map(({ from, to }) => {
      const newFromNode = newNodes.find((n) => n.id === from.id) || from;
      const newToNode = newNodes.find((n) => n.id === to.id) || to;
      return { from: newFromNode, to: newToNode };
    });

    setNodes(newNodes);
    setEdges(newEdges);
  };

  useEffect(() => {
    const n1 = getRandomNode(1);
    const n2 = getRandomNode(2);
    const [n1Port, n2Port] = getPortAlignment(
      { x: n1.x, y: n1.y },
      n1.width,
      { x: n2.x, y: n2.y },
      n2.width
    );
    n1.portAlignment = n1Port;
    n2.portAlignment = n2Port;

    setNodes([n1, n2]);

    setEdges([{ from: n1, to: n2 }]);
  }, []);
  return (
    <div
      className="relative bg-repeat"
      style={{
        width: "100vw",
        height: "100vh",
        background:
          "radial-gradient(circle, #aaa 0 1px, transparent 1px 14px), radial-gradient(circle, transparent 20%, #aaa 90%)",
        backgroundSize: "14px 14px, 100% 100%",
        backgroundBlendMode: "normal, overlay",
      }}
    >
      <EdgeLayout edges={edges} showGuidePoint={showGuidePoint} />

      {nodes.map((n, i) => (
        <DraggableComponent key={i} node={n} setNodePos={setNodePos} />
      ))}

      <div className="absolute top-0 left-0">
        <button
          onClick={() => setShowGuidePoint((s) => !s)}
          className="border rounded-md p-1"
        >
          Toggle Control Point
        </button>
      </div>
    </div>
  );
}

function App() {
  const initialNodes = [
    { id: "1", position: { x: 100, y: 100 }, content: "Node 1" },
    { id: "2", position: { x: 200, y: 200 }, content: "Node 2" },
  ];

  const initialConnections = [{ from: "1", to: "2" }];

  return (
    <>
      <Diag />
      <Diag1 />
      <N1
        initialNodes={initialNodes}
        initialConnections={initialConnections}
        onNodeMove={(id, position) => console.log("Node moved:", id, position)}
        onConnect={(from, to) => console.log("New connection:", from, to)}
      />
      <N2
        initialNodes={initialNodes}
        initialConnections={initialConnections}
        onNodeMove={(id, position) => console.log("Node moved:", id, position)}
        onConnect={(from, to) => console.log("New connection:", from, to)}
      />
      <Schema />
      <Schema2 />
      <div>
        <EdgeVisualization />
      </div>
      <div>
        <Cnv2 />
      </div>
    </>
  );
}

export default App1;
