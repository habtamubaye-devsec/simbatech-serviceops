import React from "react";

export function FacilityIllustration() {
  return (
    <svg
      viewBox="0 0 520 310"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Isometric illustration of connected Simbatech service facility, workshop bay, and dispatch van"
      style={{ width: "100%", maxWidth: "460px", height: "auto", display: "block" }}
    >
      {/* Subtle ground guide lines */}
      <line x1="28" y1="226" x2="105" y2="270" stroke="#2D629C" strokeWidth="1.2" strokeOpacity="0.65" />
      <line x1="150" y1="184" x2="278" y2="258" stroke="#2D629C" strokeWidth="1.2" strokeOpacity="0.65" />
      <line x1="278" y1="258" x2="404" y2="186" stroke="#2D629C" strokeWidth="1.2" strokeOpacity="0.65" />
      <line x1="428" y1="246" x2="500" y2="205" stroke="#2D629C" strokeWidth="1.2" strokeOpacity="0.55" />
      <line x1="448" y1="88" x2="504" y2="120" stroke="#2D629C" strokeWidth="1.2" strokeOpacity="0.55" />

      {/* Dashed network telemetry lines */}
      <path
        d="M95 256 L128 275 L258 200"
        stroke="#2C74BA"
        strokeWidth="1.6"
        strokeDasharray="5 5"
      />
      <path
        d="M276 205 L354 250 L432 205"
        stroke="#2C74BA"
        strokeWidth="1.6"
        strokeDasharray="5 5"
      />
      <path
        d="M354 202 L404 173"
        stroke="#2C74BA"
        strokeWidth="1.6"
        strokeDasharray="5 5"
      />
      <line x1="198" y1="235" x2="235" y2="256" stroke="#2C74BA" strokeWidth="1.4" strokeOpacity="0.7" />

      {/* Active green telemetry nodes */}
      <rect x="178" y="239" width="8" height="8" rx="2" transform="rotate(-30 178 239)" fill="#16A36A" />
      <rect x="331" y="233" width="8" height="8" rx="2" transform="rotate(-30 331 233)" fill="#16A36A" />
      <rect x="424" y="201" width="7" height="7" rx="1.5" transform="rotate(-30 424 201)" fill="#16A36A" />

      {/* Secondary Workshop Building (Right) */}
      <g>
        {/* Left wall */}
        <polygon points="366,144 422,176 422,226 366,194" fill="#D9E8F7" stroke="#183B66" strokeWidth="1.2" />
        {/* Right wall */}
        <polygon points="422,176 488,138 488,188 422,226" fill="#A9C6E4" stroke="#183B66" strokeWidth="1.2" />
        {/* Roof */}
        <polygon points="366,144 432,106 492,140 422,178" fill="#EFF6FD" stroke="#183B66" strokeWidth="1.2" />
        <polygon points="376,144 432,112 480,140 422,172" fill="#DCEAF8" stroke="#8FB2D8" strokeWidth="1" />
        {/* Roll-up service bay */}
        <polygon points="375,163 401,178 401,213 375,198" fill="#183B66" />
        <polygon points="378,168 398,180 398,205 378,193" fill="#6F94BD" />
        <line x1="378" y1="175" x2="398" y2="187" stroke="#183B66" strokeWidth="1" />
        <line x1="378" y1="183" x2="398" y2="195" stroke="#183B66" strokeWidth="1" />
        {/* Side entry door */}
        <polygon points="407,182 416,187 416,222 407,217" fill="#183B66" />
        {/* Clerestory windows on right wall */}
        <polygon points="434,174 449,165 449,179 434,188" fill="#1E4574" />
        <polygon points="453,163 467,155 467,169 453,177" fill="#1E4574" />
        <polygon points="471,153 483,146 483,160 471,167" fill="#1E4574" />
      </g>

      {/* Main Operations Facility (Center) */}
      <g>
        {/* Left wall */}
        <polygon points="154,104 264,168 264,236 154,172" fill="#E3EFFA" stroke="#183B66" strokeWidth="1.2" />
        {/* Right wall */}
        <polygon points="264,168 378,102 378,170 264,236" fill="#A9C6E4" stroke="#183B66" strokeWidth="1.2" />
        {/* Roof fascia & deck */}
        <polygon points="150,94 264,160 382,92 268,26" fill="#F4F8FD" stroke="#183B66" strokeWidth="1.2" />
        <polygon points="150,94 264,160 264,170 150,104" fill="#D5E4F4" stroke="#183B66" strokeWidth="1" />
        <polygon points="264,160 382,92 382,102 264,170" fill="#B8D0EA" stroke="#183B66" strokeWidth="1" />
        <polygon points="164,94 264,152 368,92 268,34" fill="#E6F0FA" stroke="#99B9DC" strokeWidth="1" />

        {/* Left wall upper windows */}
        <polygon points="164,116 179,125 179,144 164,135" fill="#183B66" />
        <polygon points="183,127 198,136 198,155 183,146" fill="#183B66" />
        <polygon points="202,138 217,147 217,166 202,157" fill="#183B66" />
        <polygon points="221,149 236,158 236,177 221,168" fill="#183B66" />
        <polygon points="240,160 255,169 255,188 240,179" fill="#183B66" />

        {/* Left wall subtle lower panels + entry door */}
        <polygon points="164,148 186,161 186,190 164,177" fill="#D7E6F5" stroke="#B2CBE5" strokeWidth="0.9" />
        <polygon points="193,165 215,178 215,207 193,194" fill="#D7E6F5" stroke="#B2CBE5" strokeWidth="0.9" />
        <polygon points="233,190 247,198 247,226 233,218" fill="#183B66" />
        <circle cx="243" cy="212" r="1.3" fill="#99C2EC" />

        {/* Right wall upper windows */}
        <polygon points="274,167 289,158 289,177 274,186" fill="#183B66" />
        <polygon points="293,156 308,147 308,166 293,175" fill="#183B66" />
        <polygon points="312,145 327,136 327,155 312,164" fill="#183B66" />
        <polygon points="331,134 346,125 346,144 331,153" fill="#183B66" />
        <polygon points="350,123 365,114 365,133 350,142" fill="#183B66" />

        {/* Right wall loading bay + awning */}
        <polygon points="275,193 301,178 301,214 275,229" fill="#183B66" />
        <polygon points="278,197 298,185 298,212 278,224" fill="#6F94BD" />
        <line x1="278" y1="204" x2="298" y2="192" stroke="#183B66" strokeWidth="1" />
        <line x1="278" y1="212" x2="298" y2="200" stroke="#183B66" strokeWidth="1" />
        <polygon points="270,192 306,171 312,175 276,196" fill="#F4F8FD" stroke="#183B66" strokeWidth="1" />

        {/* Right wall lower service panels */}
        <polygon points="314,174 338,160 338,193 314,207" fill="#9ABCE0" stroke="#80A7D0" strokeWidth="0.9" />
        <polygon points="344,157 368,143 368,176 344,190" fill="#9ABCE0" stroke="#80A7D0" strokeWidth="0.9" />

        {/* 3 Rooftop HVAC Units */}
        {[
          { dx: 0, dy: 0 },
          { dx: 34, dy: -20 },
          { dx: 68, dy: -40 },
        ].map((unit, idx) => (
          <g key={idx} transform={`translate(${unit.dx}, ${unit.dy})`}>
            <polygon points="198,96 220,109 220,123 198,110" fill="#C7DCF1" stroke="#183B66" strokeWidth="1" />
            <polygon points="220,109 240,97 240,111 220,123" fill="#96B8DC" stroke="#183B66" strokeWidth="1" />
            <polygon points="198,96 218,84 240,97 220,109" fill="#EFF6FD" stroke="#183B66" strokeWidth="1" />
            <ellipse cx="219" cy="96.5" rx="8" ry="4.5" fill="#B2CEE9" stroke="#183B66" strokeWidth="0.9" />
            <circle cx="219" cy="96.5" r="1.4" fill="#183B66" />
          </g>
        ))}
      </g>

      {/* Service Dispatch Van (Bottom-Left) */}
      <g>
        {/* Wheels */}
        <ellipse cx="74" cy="233" rx="6" ry="9" fill="#183B66" stroke="#8FB2D8" strokeWidth="1" />
        <ellipse cx="105" cy="251" rx="6" ry="9" fill="#183B66" stroke="#8FB2D8" strokeWidth="1" />
        {/* Van cargo body */}
        <polygon points="64,194 94,211 94,242 64,225" fill="#F4F8FD" stroke="#183B66" strokeWidth="1.2" />
        <polygon points="64,194 92,178 122,195 94,211" fill="#FFFFFF" stroke="#183B66" strokeWidth="1.2" />
        <polygon points="94,211 122,195 129,215 103,230" fill="#E3EFFA" stroke="#183B66" strokeWidth="1.2" />
        {/* Windshield */}
        <polygon points="98,211 119,199 125,213 104,225" fill="#2A4E7A" />
        {/* Front bumper & headlights */}
        <polygon points="103,230 129,215 129,233 103,248" fill="#C7DCF1" stroke="#183B66" strokeWidth="1.2" />
        <polygon points="94,230 103,235 103,248 94,243" fill="#DCEAF8" stroke="#183B66" strokeWidth="1.2" />
        <line x1="108" y1="234" x2="124" y2="225" stroke="#183B66" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
