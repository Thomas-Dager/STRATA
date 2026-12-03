import React from "react";
import type { SilhouetteType } from "@/types/museum";

interface CladeSilhouetteSVGProps {
  type: SilhouetteType;
  className?: string;
  accentColor?: string;
  mystery?: boolean;
}

const PATHS: Record<SilhouetteType, string> = {
  theropod:
    "M28 118 C46 112, 74 102, 102 96 L128 84 C146 74, 166 72, 184 74 L212 58 C222 51, 234 45, 250 45 C262 45, 268 52, 268 58 L250 62 L264 68 C258 74, 245 76, 232 75 L210 86 L216 96 L206 100 L196 90 C186 96, 178 106, 178 122 L188 156 L196 162 L180 164 L168 134 L156 158 L164 164 L148 164 L154 128 C140 120, 118 116, 86 118 C62 120, 42 122, 28 118 Z",
  sauropod:
    "M20 128 C44 126, 72 118, 96 104 C118 92, 148 92, 170 100 C186 90, 204 70, 224 44 C236 28, 248 22, 262 24 C272 26, 276 33, 270 39 C261 42, 252 40, 246 46 C230 66, 214 92, 198 118 L200 162 L186 162 L182 126 C172 128, 160 128, 150 126 L146 162 L132 162 L130 124 C118 124, 108 122, 98 120 L92 162 L78 162 L78 122 C58 128, 38 132, 20 128 Z",
  ceratopsian:
    "M34 118 C52 106, 72 98, 94 94 C116 84, 146 80, 176 84 L196 58 C206 50, 218 52, 224 62 L218 76 L246 58 L252 63 L228 84 L256 80 L258 88 L236 96 L252 102 C250 112, 236 118, 218 118 L200 124 L196 158 L182 158 L180 128 L156 128 L152 158 L138 158 L136 126 C118 126, 104 124, 92 124 L86 158 L72 158 L74 124 C56 124, 42 124, 34 118 Z",
  stegosaur:
    "M24 122 L38 106 L44 120 L58 114 L74 88 L88 102 L102 74 L118 94 L134 64 L152 88 L168 68 L182 94 L196 82 L208 102 C222 104, 240 108, 254 114 C258 120, 248 126, 234 126 L212 124 L202 158 L188 158 L186 128 L142 130 L138 158 L122 158 L118 128 C98 128, 76 128, 56 130 L34 138 L42 126 L22 130 Z",
  ankylosaur:
    "M24 120 C30 110, 46 112, 50 120 L82 116 C98 94, 134 86, 172 88 C196 90, 216 96, 234 102 L254 106 C262 110, 260 122, 246 124 L224 126 L218 156 L204 156 L202 128 L168 130 L164 156 L150 156 L146 130 L114 130 L108 156 L94 156 L92 128 C72 128, 54 128, 42 128 C34 132, 24 128, 24 120 Z",
  ornithopod:
    "M26 120 C50 112, 78 102, 108 94 C132 82, 162 82, 188 88 L216 64 C224 54, 238 48, 248 44 L232 68 L256 76 C258 84, 248 92, 232 94 L208 104 L196 122 L198 158 L184 158 L178 128 L152 128 L146 158 L132 158 L134 124 C112 122, 86 122, 60 124 C42 126, 32 124, 26 120 Z",
  raptor:
    "M24 104 C54 100, 86 96, 118 92 C140 82, 166 78, 186 82 L214 62 C226 56, 244 54, 258 60 C260 66, 248 72, 232 72 L212 80 L214 98 C202 106, 188 102, 180 92 C170 100, 164 114, 166 130 L176 156 L186 154 L182 162 L166 164 L154 132 L144 158 L152 164 L136 164 L142 122 C116 116, 82 110, 44 110 C32 110, 24 108, 24 104 Z",
  spinosaur:
    "M22 108 C48 98, 76 90, 100 94 L112 58 C128 42, 152 40, 174 54 L184 86 L206 78 L228 60 C244 54, 262 56, 274 62 C274 68, 260 72, 242 74 L218 82 L212 98 L200 100 L192 94 L180 116 L186 154 L194 160 L176 160 L166 128 L152 156 L160 162 L142 162 L146 122 C120 118, 92 120, 62 124 C42 126, 28 120, 22 108 Z",
};

export function CladeSilhouetteSVG({
  type,
  className = "w-full h-full",
  accentColor = "#D99B38",
  mystery = false,
}: CladeSilhouetteSVGProps) {
  const pathData = PATHS[type] ?? PATHS.theropod;

  return (
    <svg
      viewBox="0 0 290 185"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`grad-${type}-${mystery ? "m" : "v"}`} x1="0" y1="0" x2="1" y2="1">
          <stop
            offset="0%"
            stopColor={mystery ? "#252D3A" : accentColor}
            stopOpacity={mystery ? 0.55 : 0.85}
          />
          <stop
            offset="100%"
            stopColor={mystery ? "#141820" : "#F3EFE6"}
            stopOpacity={mystery ? 0.35 : 0.22}
          />
        </linearGradient>
      </defs>

      {/* Subtle baseline ground shadow */}
      <ellipse
        cx="148"
        cy="165"
        rx="92"
        ry="5"
        fill={mystery ? "#181E27" : accentColor}
        opacity={mystery ? 0.35 : 0.14}
      />

      <path
        d={pathData}
        fill={`url(#grad-${type}-${mystery ? "m" : "v"})`}
        stroke={mystery ? "#344052" : accentColor}
        strokeWidth={mystery ? "1.2" : "1.5"}
        strokeOpacity={mystery ? 0.55 : 0.75}
        strokeLinejoin="round"
      />
    </svg>
  );
}
