import { Node, PortAlignment } from "./Node";
import { Point } from "./Point";

export interface Edges {
  from: Node;
  to: Node;
}

/**
 * Return 4 bends points in the edge layout, and start and end point
 * Bends points are return in the following order:
 * [start, firstBend, majorBend1, majorBend2, lastBend, end]
 */
export const generateEdgeBends = (
  edge: Edges
): [Point, Point, Point, Point, Point, Point] => {
  const { from: fromNode, to: toNode } = edge;
  const offset = 20; // minorbend position offset from start or end of edge

  const start: Point = {
    x:
      fromNode.portAlignment === "left"
        ? fromNode.x - fromNode.width / 2
        : fromNode.x + fromNode.width / 2,
    y: fromNode.y,
  };
  const end: Point = {
    x:
      toNode.portAlignment === "left"
        ? toNode.x - toNode.width / 2
        : toNode.x + toNode.width / 2,
    y: toNode.y,
  };

  const firstBend: Point = {
    x: fromNode.portAlignment === "left" ? start.x - offset : start.x + offset,
    y: start.y,
  };
  const lastBend: Point = {
    x: toNode.portAlignment === "left" ? end.x - offset : end.x + offset,
    y: end.y,
  };

  // Major Bend Generation

  const minX = Math.min(firstBend.x, lastBend.x);
  const minY = Math.min(firstBend.y, lastBend.y);
  const maxX = Math.max(firstBend.x, lastBend.x);
  const mX = minX + Math.floor(Math.abs(firstBend.x - lastBend.x) / 2);

  const majorBendX =
    fromNode.portAlignment === toNode.portAlignment &&
    fromNode.portAlignment === "right"
      ? maxX
      : fromNode.portAlignment === toNode.portAlignment &&
        toNode.portAlignment === "left"
      ? minX
      : mX;

  let majorBend1: Point = {
    x: majorBendX,
    y: firstBend.y,
  };

  // Case
  if (
    (fromNode.portAlignment === "right" && majorBend1.x <= firstBend.x) ||
    (fromNode.portAlignment === "left" && majorBend1.x >= firstBend.x)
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
    (toNode.portAlignment === "right" && majorBend2.x <= lastBend.x) ||
    (toNode.portAlignment === "left" && majorBend2.x >= lastBend.x)
  )
    majorBend2 = {
      x: lastBend.x,
      y: minY + Math.floor(Math.abs(firstBend.y - lastBend.y) / 2),
    };

  return [start, firstBend, majorBend1, majorBend2, lastBend, end];
};

// Return control points for Bezier curve
// Return 4 control points
// First 2 points for control points of MajorBend1
// Last 2 points for control points of MajorBend2
export const getControlPoints = (
  firstBend: Point,
  majorBend1: Point,
  majorBend2: Point,
  lastBend: Point,
  startPort: PortAlignment,
  endPort: PortAlignment
): [Point, Point, Point, Point] => {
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
};

export const generateSVGPath = (
  edgePoints: Point[],
  controlPoints: Point[],
  bezierCurve: boolean = false
): string => {
  if (edgePoints.length !== 6 && controlPoints.length !== 4)
    throw new Error(
      `edgePoint length should be 6, found only ${edgePoints.length}; controlPoint length should be 4, found only ${controlPoints.length}`
    );
  if (bezierCurve) {
    return `
    M ${edgePoints[0].x} ${edgePoints[0].y}
    L ${edgePoints[1].x} ${edgePoints[1].y}
    L ${controlPoints[0].x} ${controlPoints[0].y}
    C ${edgePoints[2].x} ${edgePoints[2].y}, 
      ${edgePoints[2].x} ${edgePoints[2].y}, 
      ${controlPoints[1].x} ${controlPoints[1].y}
    L ${controlPoints[2].x} ${controlPoints[2].y}
    C ${edgePoints[3].x} ${edgePoints[3].y}, 
      ${edgePoints[3].x} ${edgePoints[3].y}, 
      ${controlPoints[3].x} ${controlPoints[3].y}
    L ${edgePoints[4].x} ${edgePoints[4].y}
    L ${edgePoints[5].x} ${edgePoints[5].y}
    `;
  } else {
    return `
    M ${edgePoints[0].x} ${edgePoints[0].y}
    L ${edgePoints[1].x} ${edgePoints[1].y}
    L ${controlPoints[0].x} ${controlPoints[0].y}
    L ${edgePoints[2].x} ${edgePoints[2].y}
    L ${controlPoints[1].x} ${controlPoints[1].y}
    L ${controlPoints[2].x} ${controlPoints[2].y}
    L ${edgePoints[3].x} ${edgePoints[3].y}, 
    L ${controlPoints[3].x} ${controlPoints[3].y}
    L ${edgePoints[4].x} ${edgePoints[4].y}
    L ${edgePoints[5].x} ${edgePoints[5].y}
    `;
  }
};
