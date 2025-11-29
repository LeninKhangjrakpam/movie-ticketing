import React, { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
}

interface Port {
  type: 'left' | 'right';
}

const calculateEdgePoints = (
  start: Point,
  startPort: Port,
  end: Point,
  endPort: Port
): Point[] => {
  const points: Point[] = [start];
  
  // Calculate the horizontal offset for bend points
  const OFFSET = 50;
  const midY = (start.y + end.y) / 2;

  // Calculate bend points based on port configurations
  if (startPort.type === 'right' && endPort.type === 'left') {
    // Case 1: Right to Left (standard case)
    const x1 = start.x + OFFSET;
    const x2 = end.x - OFFSET;
    
    points.push({ x: x1, y: start.y });
    if (Math.abs(start.y - end.y) > 10) {
      points.push({ x: x1, y: midY });
      points.push({ x: x2, y: midY });
    }
    points.push({ x: x2, y: end.y });
  } 
  else if (startPort.type === 'left' && endPort.type === 'right') {
    // Case 2: Left to Right (reverse case)
    const x1 = start.x - OFFSET;
    const x2 = end.x + OFFSET;
    
    points.push({ x: x1, y: start.y });
    if (Math.abs(start.y - end.y) > 10) {
      points.push({ x: x1, y: midY });
      points.push({ x: x2, y: midY });
    }
    points.push({ x: x2, y: end.y });
  }
  else if (startPort.type === 'right' && endPort.type === 'right') {
    // Case 3: Right to Right
    const x1 = Math.max(start.x, end.x) + OFFSET;
    
    points.push({ x: x1, y: start.y });
    points.push({ x: x1, y: end.y });
  }
  else if (startPort.type === 'left' && endPort.type === 'left') {
    // Case 4: Left to Left
    const x1 = Math.min(start.x, end.x) - OFFSET;
    
    points.push({ x: x1, y: start.y });
    points.push({ x: x1, y: end.y });
  }

  points.push(end);
  return points;
};

const EdgeVisualization: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawPoint = (
    ctx: CanvasRenderingContext2D, 
    point: Point, 
    color: string = 'blue',
    radius: number = 4
  ) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };

  const drawEdge = (
    ctx: CanvasRenderingContext2D,
    points: Point[],
    lineColor: string = '#666'
  ) => {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw points
    points.forEach((point, index) => {
      const color = index === 0 ? 'green' : 
                   index === points.length - 1 ? 'red' : 
                   'blue';
      drawPoint(ctx, point, color);
    });
  };

  const drawNode = (
    ctx: CanvasRenderingContext2D,
    center: Point,
    width: number = 100,
    height: number = 60
  ) => {
    const x = center.x - width / 2;
    const y = center.y - height / 2;
    
    ctx.fillStyle = '#f0f0f0';
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);

    // Draw ports
    drawPoint(ctx, { x: x, y: center.y }, 'blue', 6); // Left port
    drawPoint(ctx, { x: x + width, y: center.y }, 'blue', 6); // Right port
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Example scenarios
    const scenarios = [
      {
        name: "Right to Left",
        start: { x: 150, y: 100 },
        end: { x: 350, y: 200 },
        startPort: { type: 'right' as const },
        endPort: { type: 'left' as const }
      },
      {
        name: "Left to Right",
        start: { x: 350, y: 300 },
        end: { x: 150, y: 400 },
        startPort: { type: 'left' as const },
        endPort: { type: 'right' as const }
      },
      {
        name: "Right to Right",
        start: { x: 150, y: 500 },
        end: { x: 350, y: 600 },
        startPort: { type: 'right' as const },
        endPort: { type: 'right' as const }
      }
    ];

    scenarios.forEach(scenario => {
      // Draw nodes
      drawNode(ctx, { x: scenario.start.x, y: scenario.start.y });
      drawNode(ctx, { x: scenario.end.x, y: scenario.end.y });

      // Calculate and draw edge
      const points = calculateEdgePoints(
        scenario.start,
        scenario.startPort,
        scenario.end,
        scenario.endPort
      );
      drawEdge(ctx, points);

      // Add labels
      ctx.fillStyle = 'black';
      ctx.font = '14px Arial';
      ctx.fillText(scenario.name, 50, scenario.start.y);
    });

  }, []);

  return (
    <div className="p-4">
      <canvas
        ref={canvasRef}
        width={800}
        height={800}
        className="border border-gray-300 rounded"
      />
      <div className="mt-4">
        <h3 className="font-bold">Legend:</h3>
        <ul className="list-disc ml-5">
          <li>Green dot: Start point</li>
          <li>Red dot: End point</li>
          <li>Blue dots: Bend points and ports</li>
          <li>Gray rectangles: Nodes</li>
        </ul>
      </div>
    </div>
  );
};

export default EdgeVisualization;