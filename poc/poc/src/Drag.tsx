import React, { useState, useEffect } from "react";
import { Node } from "./Node";
import { Point } from "./Point";

interface DraggableComponentProps {
  node: Node;
  setNodePos: (id: number, position: Point) => void;
}
const DraggableComponent = ({ node, setNodePos }: DraggableComponentProps) => {
  const [isDragging, setIsDragging] = useState(false);
  // const [position, setPosition] = useState({ x: node.x, y: node.y });
  const [start, setStart] = useState({ x: 0, y: 0 });

  // Mouse down event to start dragging
  const onMouseDown = (e: React.MouseEvent) => {
    setStart({ x: e.clientX - node.x, y: e.clientY - node.y });
    setIsDragging(true);
  };

  // Mouse move event to track mouse position
  const onMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      setNodePos(node.id, {
        x: e.clientX - start.x,
        y: e.clientY - start.y,
      });
    }
  };

  // Mouse up event to stop dragging
  const onMouseUp = () => {
    setIsDragging(false);
  };

  // Attach the mouse events on mount and remove them on unmount
  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    } else {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    }

    // Cleanup when component unmounts
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }, [isDragging]);

  return (
    <div
      className="absolute rounded-sm shadow-lg hover:shadow-2xl select-none bg-green-400/40 cursor-move text-center backdrop-blur-sm"
      style={{
        width: node.width,
        height: node.height,
        top: `${node.y - node.height / 2}px`,
        left: `${node.x - node.width / 2}px`,
        transition: "box-shadow 300ms"
      }}
      onMouseDown={onMouseDown}
    >
      Drag me around! <br />
      Port: {node.portAlignment}
      <br />
    </div>
  );
};

export default DraggableComponent;
