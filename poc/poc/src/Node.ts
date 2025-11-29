import { Point } from "./Point";

export type PortAlignment = "right" | "left";

export interface Node {
  x: number;
  y: number;
  width: number;
  height: number;
  id: number;
  portAlignment: PortAlignment | null;
}

export const getRandomNode = (id: number): Node => {
  const width = 150 + Math.floor(Math.random() * 100);
  const height = 150 + Math.floor(Math.random() * 100);

  const x = Math.floor(Math.random() * (window.innerWidth - width)),
    y = Math.floor(Math.random() * (window.innerHeight - height));
  return {
    x,
    y,
    width,
    height,
    id,
    portAlignment: null,
  } as Node;
};

export const getPortAlignment = (
  n1: Point,
  n1Width: number,
  n2: Point,
  n2Width: number
): [PortAlignment, PortAlignment] => {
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
};
