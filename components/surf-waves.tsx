/**
 * The rolling waves with riders on them: page footer and pop-out menu. Styles: "Surf waves" in globals.css.
 * Wave units: one swell is 720 wide, the whole layer 2880 (it drifts by half, so everything repeats every 1440).
 */
const SWELL = "M0 40 Q180 4 360 40 T720 40 T1080 40 T1440 40 T1800 40 T2160 40 T2520 40 T2880 40 V96 H0 Z";

/** x = where the rider sits on the layer (0-1440), h and w = size when the waves are 96px tall. */
const RIDERS = [
  { src: "/riders/surfer.svg", x: 130, w: 80, h: 75 },
  { src: "/riders/windsurfer.svg", x: 500, w: 88, h: 120 },
  { src: "/riders/paddleboarder.svg", x: 850, w: 89, h: 84 },
  { src: "/riders/kitesurfer.svg", x: 1200, w: 99, h: 130 },
];

function Layer({ fill, opacity, y, d, reverse }: { fill: string; opacity?: number; y: number; d: number; reverse?: boolean }) {
  return (
    <svg className="wave-layer surf-layer h-full" style={{ ["--d" as string]: `${d}s`, animationDirection: reverse ? "reverse" : undefined }} viewBox="0 0 2880 96" preserveAspectRatio="none">
      <path fill={fill} opacity={opacity} d={SWELL} transform={`translate(0 ${y})`} />
    </svg>
  );
}

export function SurfWaves({ className = "" }: { className?: string }) {
  return (
    <div className={`surf ${className}`} aria-hidden>
      <Layer fill="#05b1c5" opacity={0.45} y={-14} d={18} />
      {/* Riders drift at half the speed of the wave they're on (11s), so they pass over one swell every 11s. */}
      <div className="wave-layer surf-layer h-full" style={{ ["--d" as string]: "22s", animationDirection: "reverse" }}>
        {[0, 1440].flatMap((shift) => RIDERS.map((r) => {
          // How far through the crest > dip > crest cycle this rider starts, so they stay on the surface.
          const phase = ((((180 - r.x) / 720) % 1) + 1) % 1;
          return (
            <span key={r.src + shift} className="surf-rider" style={{
              left: `${((r.x + shift) / 2880) * 100}%`, animationDelay: `${-phase * 11}s`,
              ["--w" as string]: r.w, ["--h" as string]: r.h, ["--img" as string]: `url(${r.src})`,
            }} />
          );
        }))}
      </div>
      <Layer fill="#05b1c5" y={6} d={11} reverse />
      <Layer fill="#03203e" y={30} d={26} />
    </div>
  );
}
