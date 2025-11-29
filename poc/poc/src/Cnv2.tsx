import React, { useState } from "react";

interface Point {
  x: number;
  y: number;
}

interface EdgeLayoutParams {
  start: Point;
  startPort: "left" | "right";
  end: Point;
  endPort: "left" | "right";
}

// Return control points for Bezier curve
// Return 4 control points
// First 2 points for control points of MajorBend1
// Last 2 points for control points of MajorBend2
function getControlPoints(
  firstBend: Point,
  majorBend1: Point,
  majorBend2: Point,
  lastBend: Point,
  startPort: "left" | "right",
  endPort: "left" | "right"
): [Point, Point, Point, Point] {
  const d = 18; // offset from majorBend points
  let p1: Point, p2: Point, p3: Point, p4: Point;

  // Control Point1 for major bend1
  if (startPort === "right") {
    p1 = {
      x: majorBend1.x - d <= firstBend.x ? majorBend1.x : majorBend1.x - d,
      y: majorBend1.y,
    };
  } else {
    p1 = {
      x: majorBend1.x + d >= firstBend.x ? majorBend1.x : majorBend1.x + d,
      y: majorBend1.y,
    };
  }

  // Control Point2 for major bend1
  if (majorBend2.y > majorBend1.y)
    p2 = {
      x: majorBend1.x,
      y: majorBend1.y + d >= majorBend2.y ? majorBend1.y : majorBend1.y + d,
    };
  else if (majorBend1.y === majorBend2.y)
    p2 = {
      x: majorBend1.x,
      y: majorBend1.y,
    };
  else
    p2 = {
      x: majorBend1.x,
      y: majorBend1.y - d <= majorBend2.y ? majorBend1.y : majorBend1.y - d,
    };

  // Control Point1 for major bend2
  if (majorBend2.y > majorBend1.y)
    p3 = {
      x: majorBend2.x,
      y: majorBend2.y - d <= majorBend1.y ? majorBend2.y : majorBend2.y - d,
    };
  else if (majorBend1.y === majorBend2.y)
    p3 = {
      x: majorBend2.x,
      y: majorBend2.y,
    };
  else
    p3 = {
      x: majorBend2.x,
      y: majorBend2.y + d >= majorBend1.y ? majorBend2.y : majorBend2.y + d,
    };

  // Control Point2 for major bend2
  if (endPort === "right")
    p4 = {
      x: majorBend2.x - d <= lastBend.x ? majorBend2.x : majorBend2.x - d,
      y: majorBend2.y,
    };
  else
    p4 = {
      x: majorBend2.x + d >= lastBend.x ? majorBend2.x : majorBend2.x + d,
      y: majorBend2.y,
    };

  return [p1, p2, p3, p4];
}

// Will have 2 major bends only so, port alignment direction should be provided
function generateEdgeLayout(params: EdgeLayoutParams): Point[] {
  const { start, startPort, end, endPort } = params;

  const firstBend: Point = {
    x: startPort === "left" ? start.x - 20 : start.x + 20,
    y: start.y,
  };

  const lastBend: Point = {
    x: endPort === "left" ? end.x - 20 : end.x + 20,
    y: end.y,
  };

  const minX = Math.min(firstBend.x, lastBend.x);
  const minY = Math.min(firstBend.y, lastBend.y);
  const maxX = Math.max(firstBend.x, lastBend.x);
  const mX = minX + Math.floor(Math.abs(firstBend.x - lastBend.x) / 2);

  const majorBendX =
    startPort === endPort && startPort === "right"
      ? maxX
      : startPort === endPort && endPort === "left"
      ? minX
      : mX;

  let majorBend1: Point = {
    x: majorBendX,
    y: firstBend.y,
  };

  // Case
  if (
    (startPort === "right" &&
      // majorBend1.x >= start.x &&
      majorBend1.x <= firstBend.x) ||
    (startPort === "left" &&
      // majorBend1.x <= start.x &&
      majorBend1.x >= firstBend.x)
  )
    majorBend1 = {
      x: firstBend.x,
      y: minY + Math.floor(Math.abs(firstBend.y - lastBend.y) / 2),
    };

  let majorBend2: Point = {
    x: majorBendX,
    y: lastBend.y,
  };

  if (
    (endPort === "right" &&
      // majorBend2.x >= end.x &&
      majorBend2.x <= lastBend.x) ||
    (endPort === "left" &&
      //  majorBend2.x <= end.x &&
      majorBend2.x >= lastBend.x)
  )
    majorBend2 = {
      x: lastBend.x,
      y: minY + Math.floor(Math.abs(firstBend.y - lastBend.y) / 2),
    };

  return [start, firstBend, majorBend1, majorBend2, lastBend, end];
}

interface EdgeProps {
  start: Point;
  startPort: "left" | "right";
  end: Point;
  endPort: "left" | "right";
  showCircle?: boolean;
}

const Edge: React.FC<EdgeProps> = ({
  start,
  startPort,
  end,
  endPort,
  showCircle,
}) => {
  const points = generateEdgeLayout({ start, startPort, end, endPort }).map(
    ({ x, y }) => ({ x: Math.floor(x), y: Math.floor(y) })
  );
  const [cp11, cp12, cp21, cp22] = getControlPoints(
    points[1],
    points[2],
    points[3],
    points[4],
    startPort,
    endPort
  );

  console.log(points);

  const pathData = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  // Bezier Curve
  const pathData2 = `
  M ${points[0].x} ${points[0].y}
  L ${points[1].x} ${points[1].y}
  L ${cp11.x} ${cp11.y}
  C ${points[2].x} ${points[2].y}, 
    ${points[2].x} ${points[2].y}, 
    ${cp12.x} ${cp12.y}
  L ${cp21.x} ${cp21.y}
  C ${points[3].x} ${points[3].y}, 
    ${points[3].x} ${points[3].y}, 
    ${cp22.x} ${cp22.y}
  L ${points[4].x} ${points[4].y}
  L ${points[5].x} ${points[5].y}
  `;
  // Straight Curve
  const pathData3 = `
  M ${points[0].x} ${points[0].y}
  L ${points[1].x} ${points[1].y}
  L ${cp11.x} ${cp11.y}
  L ${points[2].x} ${points[2].y}
  L ${cp12.x} ${cp12.y}
  L ${cp21.x} ${cp21.y}
  L ${points[3].x} ${points[3].y}, 
  L ${cp22.x} ${cp22.y}
  L ${points[4].x} ${points[4].y}
  L ${points[5].x} ${points[5].y}
  `;

  return (
    <div className="relative block w-full h-full">
      <svg
        className="border border-green-500 block"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        }}
      >
        {/* <path d={pathData} stroke="grey" strokeWidth="2" fill="none" /> */}
        <path d={pathData2} stroke="salmon" strokeWidth="2" fill="none" />
        {/* <path d={pathData3} stroke="green" strokeWidth="2" fill="none" /> */}

        {showCircle &&
          [...points, cp11, cp12, cp21, cp22].map((d, i) => (
            <circle cx={d.x} cy={d.y} fill={"green"} r={4} key={i} />
          ))}

        {showCircle && (
          <>
            <circle cx={points[2].x} cy={points[2].y} fill="yellow" r={4} />
            <circle cx={points[3].x} cy={points[3].y} fill="red" r={4} />
            <circle cx={start.x} cy={start.y} r={8} fill="red" />
          </>
        )}

        <rect
          x={start.x - 10}
          y={start.y - 10}
          width={20}
          height={20}
          fill="blue"
          rx={2}
        />
        {showCircle && <circle cx={end.x} cy={end.y} r={8} fill="red" />}
        <rect
          x={end.x - 10}
          y={end.y - 10}
          width={20}
          height={20}
          fill="blue"
          rx={2}
        />
      </svg>
      <div className="absolute top-0 left-0 w-full h-full z-[2]">
        <div
          className="border border-rose-400 rounded-sm absolute hover:cursor-move"
          style={{
            left: start.x - 10,
            top: start.y - 10,
            width: 20,
            height: 20,
          }}
        ></div>
        <div
          className="border border-rose-400 rounded-sm absolute hover:cursor-move"
          style={{
            left: end.x - 10,
            top: end.y - 10,
            width: 20,
            height: 20,
          }}
        ></div>
      </div>
    </div>
  );
};

// Example usage
export default () => {
  const [sNode, setSNode] = useState<{ x: number; y: number }>({
    x: 250,
    y: 10,
  });
  const [eNode, setENode] = useState<{ x: number; y: number }>({
    x: 50,
    y: 200,
  });
  const [ports, setPorts] = useState<["left" | "right", "left" | "right"]>(
    getPortAlignment(sNode, eNode)
  );
  const [showCircle, setShowCircle] = useState<boolean>(true);

  function getPortAlignment(
    n1: Point,
    n2: Point,
    n1Width: number = 20,
    n2Width: number = 20
  ): ["left" | "right", "left" | "right"] {
    const n1Right = n1.x + n1Width / 2;
    const n1Left = n1.x - n1Width / 2;

    const n2Right = n2.x + n2Width / 2;
    const n2Left = n2.x - n2Width / 2;

    if (n1Right < n2Left) {
      return ["right", "left"];
    } else if (n1Left > n2Right) {
      return ["left", "right"];
    }

    return ["right", "right"];
  }

  return (
    <div style={{ position: "relative", width: "500px", height: "500px" }}>
      {/* <Edge start={startNode} startPort="right" end={endNode} endPort="left" /> */}
      <div className="relative block w-full h-full">
        <Edge
          startPort="left"
          start={{ x: 250, y: 10 }}
          end={{ x: 50, y: 200 }}
          endPort="right"
        />
      </div>
      <div className="relative block w-full h-full">
        <Edge
          startPort="right"
          start={{ x: 200, y: 100 }}
          end={{ x: 200, y: 240 }}
          endPort="right"
        />
      </div>
      <div>
        <button
          className="border text-sm rounded-sm p-1"
          onClick={() => setShowCircle((s) => !s)}
        >
          ShowCircle
        </button>
        <button
          className="border text-sm rounded-sm p-1"
          onClick={() => {
            const max = Math.min(window.innerHeight, window.innerWidth);
            const sPos: Point = {
              x: Math.floor(Math.random() * max),
              y: Math.floor(Math.random() * max),
            };
            const ePos: Point = {
              x: Math.floor(Math.random() * max),
              y: Math.floor(Math.random() * max),
            };
            setSNode({
              x: sPos.x,
              y: sPos.y,
            });
            setENode({
              x: ePos.x,
              y: ePos.y,
            });
            setPorts(getPortAlignment(sPos, ePos));
          }}
        >
          Random
        </button>
        <br />
        SX:{" "}
        <input
          type="number"
          step={1}
          min={0}
          value={sNode.x}
          onChange={(e) => (
            setSNode((s) => ({ x: +e.target.value, y: s.y })),
            setPorts(
              getPortAlignment({ x: +e.target.value, y: sNode.y }, eNode)
            )
          )}
        />{" "}
        <br />
        SY:{" "}
        <input
          type="number"
          step={1}
          min={0}
          value={sNode.y}
          onChange={(e) => (
            setSNode((s) => ({ y: +e.target.value, x: s.x })),
            setPorts(
              getPortAlignment({ x: sNode.x, y: +e.target.value }, eNode)
            )
          )}
        />
        <br />
        EX:{" "}
        <input
          type="number"
          step={1}
          min={0}
          value={eNode.x}
          onChange={(e) => (
            setENode((s) => ({ x: +e.target.value, y: s.y })),
            setPorts(
              getPortAlignment(sNode, { x: +e.target.value, y: eNode.y })
            )
          )}
        />
        <br />
        EY:{" "}
        <input
          type="number"
          step={1}
          min={0}
          value={eNode.y}
          onChange={(e) => (
            setENode((s) => ({ y: +e.target.value, x: s.x })),
            setPorts(
              getPortAlignment(sNode, { x: eNode.x, y: +e.target.value })
            )
          )}
        />
        <br />
        <span>
          X: {sNode.x}, y: {sNode.y}, {ports[0]}
        </span>
        <br />
        <span>
          X: {eNode.x}, y: {eNode.y}, {ports[1]}
        </span>{" "}
        <br />
      </div>
      <div
        className="relative block w-full h-full"
        style={{
          width: "100vw",
          height: "100vh",
        }}
      >
        <Edge
          showCircle={showCircle}
          startPort={ports[0]}
          start={sNode}
          end={eNode}
          endPort={ports[1]}
        />
      </div>
    </div>
  );
};
