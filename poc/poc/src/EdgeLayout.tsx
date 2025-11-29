import {
  Edges,
  generateEdgeBends,
  generateSVGPath,
  getControlPoints,
} from "./Edges";
export interface EdgeLayoutProps {
  edges: Edges[];
  showGuidePoint: boolean;
}
export default ({ edges, showGuidePoint }: EdgeLayoutProps) => {
  return (
    <svg className="absolute top-0 left-0 w-full h-full bg-transparent">
      <g>
        {edges.map((edg, indx) => {
          const [start, firstBend, majorBend1, majorBend2, lastBend, end] =
            generateEdgeBends(edg);
          const ps = [start, firstBend, majorBend1, majorBend2, lastBend, end];
          const controlPoints = getControlPoints(
            firstBend,
            majorBend1,
            majorBend2,
            lastBend,
            edg.from.portAlignment!,
            edg.to.portAlignment!
          );
          const pathData = generateSVGPath(ps, controlPoints, true);
          return (
            <g key={indx}>
              <path d={pathData} stroke="salmon" strokeWidth="2" fill="none" />
              {showGuidePoint && (
                <g>
                  {ps.map((p, i) => (
                    <circle cx={p.x} cy={p.y} fill={"green"} r={4} key={i} />
                  ))}
                  {controlPoints.map((p, i) => (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      fill={"green"}
                      r={4}
                      key={i + ps.length + 1}
                    />
                  ))}
                  {/* Real node location */}
                  <g>
                    {edges.map(({ from, to }, i) => (
                      <g key={i}>
                        <circle cx={from.x} cy={from.y} fill={"blue"} r={4} />
                        <circle cx={to.x} cy={to.y} fill={"blue"} r={4} />
                      </g>
                    ))}
                  </g>
                </g>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};
