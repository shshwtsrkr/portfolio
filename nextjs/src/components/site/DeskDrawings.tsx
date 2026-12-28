/* Quiet technical margin drawings that live in the empty desk space outside the
   960px sheet on wide screens (>= 1180px). Tailored to Shashwat's research domains:
   pinhole camera geometry, 3D volumetric medical slices, vision-language patch
   alignment, and optimization contour landscapes. Strictly decorative & pointer-free. */
export default function DeskDrawings() {
  return (
    <div className="desk-drawings" aria-hidden="true">
      {/* Top-Left: Pinhole Camera Frustum & Epipolar Projection */}
      <svg
        className="desk-fig desk-fig-tl"
        viewBox="0 0 164 138"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        {/* Optical axis */}
        <line x1="10" y1="70" x2="154" y2="70" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.55" />
        {/* Frustum projection rays from pinhole O */}
        <line x1="22" y1="70" x2="144" y2="24" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        <line x1="22" y1="70" x2="144" y2="116" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        <line x1="22" y1="70" x2="122" y2="34" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 2" opacity="0.45" />
        <line x1="22" y1="70" x2="122" y2="106" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 2" opacity="0.45" />

        {/* Image plane (focal plane) */}
        <polygon
          points="66,53 78,48 78,92 66,87"
          stroke="currentColor"
          strokeWidth="1"
          fill="var(--bg-canvas)"
          fillOpacity="0.45"
        />
        {/* Crosshair on image plane */}
        <line x1="72" y1="65" x2="72" y2="75" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
        <line x1="68" y1="70" x2="76" y2="70" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />

        {/* Far 3D scene plane */}
        <polygon
          points="122,34 144,24 144,116 122,106"
          stroke="currentColor"
          strokeWidth="1"
        />
        {/* Scene feature keypoints + projected epipolar line */}
        <line x1="129" y1="54" x2="138" y2="86" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 2" opacity="0.6" />
        <circle cx="129" cy="54" r="2" stroke="currentColor" strokeWidth="0.9" fill="var(--bg-desk)" />
        <circle cx="138" cy="86" r="2" stroke="currentColor" strokeWidth="0.9" fill="var(--bg-desk)" />
        <circle cx="72" cy="63" r="1.5" fill="currentColor" opacity="0.75" />

        {/* Focal length bracket */}
        <path d="M22 104 V109 H72 V104" stroke="currentColor" strokeWidth="0.75" opacity="0.55" />

        {/* Pinhole origin O with subtle vermilion registration point */}
        <circle cx="22" cy="70" r="2.6" fill="var(--accent-main)" opacity="0.72" />
        <circle cx="22" cy="70" r="5.5" stroke="currentColor" strokeWidth="0.75" opacity="0.45" />

        {/* Micro drafting labels */}
        <text x="15" y="59" className="desk-fig-label">O</text>
        <text x="44" y="120" className="desk-fig-label">f</text>
        <text x="70" y="42" className="desk-fig-label">π</text>
        <text x="116" y="18" className="desk-fig-label">K[R|t]</text>
      </svg>

      {/* Upper-Right: Stacked 3D Volumetric Slices (Medical Imaging) */}
      <svg
        className="desk-fig desk-fig-tr"
        viewBox="0 0 164 156"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        {/* Vertical z-axis registration guides */}
        <line x1="30" y1="38" x2="30" y2="112" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 3" opacity="0.45" />
        <line x1="138" y1="42" x2="138" y2="116" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 3" opacity="0.45" />

        {/* Slice z0 (bottom) */}
        <polygon
          points="30,112 88,92 138,116 80,136"
          stroke="currentColor"
          strokeWidth="0.95"
          fill="var(--bg-canvas)"
          fillOpacity="0.4"
        />
        <ellipse cx="84" cy="114" rx="22" ry="8.5" transform="rotate(-3 84 114)" stroke="currentColor" strokeWidth="0.8" opacity="0.65" />

        {/* Slice z1 (middle, with ROI contour) */}
        <polygon
          points="30,75 88,55 138,79 80,99"
          stroke="currentColor"
          strokeWidth="1"
          fill="var(--bg-canvas)"
          fillOpacity="0.55"
        />
        <path
          d="M62 78 C66 69, 86 66, 102 72 C110 75, 108 83, 94 86 C78 89, 59 85, 62 78 Z"
          stroke="currentColor"
          strokeWidth="0.85"
          opacity="0.75"
        />
        <ellipse
          cx="91"
          cy="77"
          rx="7.5"
          ry="3.6"
          stroke="var(--accent-main)"
          strokeWidth="0.95"
          fill="var(--accent-main)"
          fillOpacity="0.14"
          opacity="0.85"
        />

        {/* Slice z2 (top) */}
        <polygon
          points="30,38 88,18 138,42 80,62"
          stroke="currentColor"
          strokeWidth="0.95"
          fill="var(--bg-canvas)"
          fillOpacity="0.55"
        />
        <ellipse cx="83" cy="40" rx="18" ry="6.8" transform="rotate(-2 83 40)" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
        <ellipse cx="85" cy="40" rx="9" ry="3.4" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 2" opacity="0.6" />

        {/* Z-axis scale bar on left */}
        <line x1="16" y1="38" x2="16" y2="112" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
        <line x1="13" y1="38" x2="19" y2="38" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
        <line x1="13" y1="75" x2="19" y2="75" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
        <line x1="13" y1="112" x2="19" y2="112" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
        <text x="6" y="30" className="desk-fig-label">Δz</text>
        <text x="114" y="148" className="desk-fig-label">vol. 3d</text>
      </svg>

      {/* Lower-Left: Vision–Language Patch Lattice & Alignment Arcs */}
      <svg
        className="desk-fig desk-fig-bl"
        viewBox="0 0 164 136"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        {/* 3x3 Image Patch Grid */}
        <rect x="14" y="34" width="54" height="54" stroke="currentColor" strokeWidth="0.95" />
        <line x1="32" y1="34" x2="32" y2="88" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
        <line x1="50" y1="34" x2="50" y2="88" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
        <line x1="14" y1="52" x2="68" y2="52" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
        <line x1="14" y1="70" x2="68" y2="70" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />

        {/* Highlighted query patch */}
        <rect
          x="32"
          y="52"
          width="18"
          height="18"
          fill="var(--accent-main)"
          fillOpacity="0.14"
          stroke="var(--accent-main)"
          strokeWidth="0.95"
          opacity="0.85"
        />

        {/* Cross-attention alignment arcs */}
        <path d="M50 43 C76 43, 86 35, 112 35" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 2" opacity="0.55" />
        <path d="M50 61 C78 61, 86 55, 112 55" stroke="var(--accent-main)" strokeWidth="0.9" opacity="0.68" />
        <path d="M50 61 C78 61, 86 75, 112 75" stroke="currentColor" strokeWidth="0.75" opacity="0.5" />
        <path d="M50 79 C76 79, 86 95, 112 95" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2 2" opacity="0.5" />

        {/* Token sequence slots */}
        <rect x="114" y="30" width="34" height="10" stroke="currentColor" strokeWidth="0.85" />
        <rect x="114" y="50" width="38" height="10" stroke="currentColor" strokeWidth="0.95" />
        <rect x="114" y="70" width="28" height="10" stroke="currentColor" strokeWidth="0.85" />
        <rect x="114" y="90" width="32" height="10" stroke="currentColor" strokeWidth="0.85" opacity="0.7" />
        <circle cx="114" cy="55" r="2" fill="var(--accent-main)" opacity="0.78" />

        <text x="14" y="106" className="desk-fig-label">patch(x)</text>
        <text x="114" y="114" className="desk-fig-label">tok(t)</text>
      </svg>

      {/* Lower-Right: Loss Surface Isolines & Gradient Trajectory */}
      <svg
        className="desk-fig desk-fig-br"
        viewBox="0 0 164 136"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        {/* Topographic contour rings */}
        <path
          d="M24 72 C22 36, 62 18, 102 24 C138 30, 152 56, 142 84 C132 110, 90 120, 56 112 C32 106, 25 90, 24 72 Z"
          stroke="currentColor"
          strokeWidth="0.8"
          opacity="0.48"
        />
        <path
          d="M42 70 C41 46, 70 32, 99 37 C124 41, 134 60, 126 80 C118 98, 88 106, 64 99 C48 94, 43 82, 42 70 Z"
          stroke="currentColor"
          strokeWidth="0.85"
          opacity="0.62"
        />
        <path
          d="M60 69 C60 54, 78 46, 97 49 C112 52, 118 63, 112 75 C106 87, 87 92, 73 87 C64 84, 60 77, 60 69 Z"
          stroke="currentColor"
          strokeWidth="0.9"
          opacity="0.76"
        />
        <ellipse cx="89" cy="68" rx="12" ry="8" transform="rotate(-8 89 68)" stroke="currentColor" strokeWidth="0.95" opacity="0.88" />

        {/* Gradient descent trajectory */}
        <polyline
          points="32,36 52,52 68,61 81,66 89,68"
          stroke="var(--accent-main)"
          strokeWidth="1"
          opacity="0.78"
        />
        <circle cx="32" cy="36" r="2.1" fill="var(--bg-desk)" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="52" cy="52" r="1.8" fill="var(--bg-desk)" stroke="currentColor" strokeWidth="0.85" />
        <circle cx="68" cy="61" r="1.6" fill="var(--bg-desk)" stroke="currentColor" strokeWidth="0.85" />
        <circle cx="89" cy="68" r="2.3" fill="var(--accent-main)" opacity="0.82" />

        {/* Axis corner ticks */}
        <path d="M16 120 H148" stroke="currentColor" strokeWidth="0.75" opacity="0.4" />
        <path d="M16 18 V120" stroke="currentColor" strokeWidth="0.75" opacity="0.4" />
        <text x="116" y="131" className="desk-fig-label">∇L(θ)</text>
      </svg>
    </div>
  )
}
