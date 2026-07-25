import Lottie from "lottie-react";
import { useMemo } from "react";

// Minimal, license-free radar-sweep animation defined inline so no network
// asset is required. Uses ECharts-friendly enterprise blue.
function buildRadarAnim() {
  return {
    v: "5.7.4",
    fr: 30,
    ip: 0,
    op: 90,
    w: 200,
    h: 200,
    nm: "radar",
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0, ind: 1, ty: 4, nm: "sweep", sr: 1,
        ks: {
          o: { a: 0, k: 60 },
          r: { a: 1, k: [{ t: 0, s: [0], h: 0 }, { t: 90, s: [360] }] },
          p: { a: 0, k: [100, 100, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        ao: 0,
        shapes: [{
          ty: "gr",
          it: [
            { ty: "sr", sy: 1, d: 1, pt: { a: 0, k: 3 }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 0 }, ir: { a: 0, k: 0 }, is: { a: 0, k: 0 }, or: { a: 0, k: 70 }, os: { a: 0, k: 0 } },
            { ty: "fl", c: { a: 0, k: [0.486, 0.612, 1, 1] }, o: { a: 0, k: 100 } },
            { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        }],
        ip: 0, op: 90, st: 0, bm: 0,
      },
      ...[70, 50, 30].map((r, i) => ({
        ddd: 0, ind: 2 + i, ty: 4, nm: `ring${i}`, sr: 1,
        ks: {
          o: { a: 0, k: 40 - i * 8 },
          r: { a: 0, k: 0 },
          p: { a: 0, k: [100, 100, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        ao: 0,
        shapes: [{
          ty: "gr",
          it: [
            { ty: "el", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [r * 2, r * 2] } },
            { ty: "st", c: { a: 0, k: [0.486, 0.612, 1, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 1 }, lc: 2, lj: 2 },
            { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } },
          ],
        }],
        ip: 0, op: 90, st: 0, bm: 0,
      })),
    ],
  } as unknown;
}

type Props = {
  size?: number;
  label?: string;
  className?: string;
};

export function LottieLoader({ size = 120, label, className }: Props) {
  const data = useMemo(() => buildRadarAnim(), []);
  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className ?? ""}`}>
      <Lottie animationData={data as object} loop autoplay style={{ width: size, height: size }} />
      {label && <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>}
    </div>
  );
}