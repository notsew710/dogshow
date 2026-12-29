/* Hand-built vector product illustrations. Each uses a 400 x 400 canvas. */

export function HarnessArt() {
  return (
    <svg viewBox="0 0 400 400" className="product-svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="harnessPlate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F68553" />
          <stop offset="1" stopColor="#D24F29" />
        </linearGradient>
        <linearGradient id="harnessStrap" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF5E5" />
          <stop offset="1" stopColor="#E8D1B4" />
        </linearGradient>
        <filter id="harnessShadow" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#7b3118" floodOpacity="0.28" />
        </filter>
      </defs>

      <circle cx="200" cy="204" r="142" fill="#FFF7EA" fillOpacity="0.38" />

      <g filter="url(#harnessShadow)">
        {/* Top handle */}
        <path
          d="M174 146 C174 84 226 84 226 146"
          fill="none"
          stroke="#9C3D1F"
          strokeOpacity="0.35"
          strokeWidth="26"
          strokeLinecap="round"
          transform="translate(0 6)"
        />
        <path
          d="M174 146 C174 84 226 84 226 146"
          fill="none"
          stroke="url(#harnessStrap)"
          strokeWidth="18"
          strokeLinecap="round"
        />

        {/* Shoulder loops */}
        <path
          d="M140 112 C96 160 92 250 142 296"
          fill="none"
          stroke="#9C3D1F"
          strokeOpacity="0.3"
          strokeWidth="34"
          strokeLinecap="round"
          transform="translate(0 5)"
        />
        <path
          d="M260 112 C304 160 308 250 258 296"
          fill="none"
          stroke="#9C3D1F"
          strokeOpacity="0.3"
          strokeWidth="34"
          strokeLinecap="round"
          transform="translate(0 5)"
        />
        <path
          d="M140 112 C96 160 92 250 142 296"
          fill="none"
          stroke="url(#harnessStrap)"
          strokeWidth="24"
          strokeLinecap="round"
        />
        <path
          d="M260 112 C304 160 308 250 258 296"
          fill="none"
          stroke="url(#harnessStrap)"
          strokeWidth="24"
          strokeLinecap="round"
        />
        <path
          d="M140 112 C96 160 92 250 142 296"
          fill="none"
          stroke="#F2C456"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="14 13"
          opacity="0.85"
        />
        <path
          d="M260 112 C304 160 308 250 258 296"
          fill="none"
          stroke="#F2C456"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="14 13"
          opacity="0.85"
        />

        {/* Side rings */}
        <circle cx="116" cy="204" r="15" fill="none" stroke="#D9A13F" strokeWidth="8" />
        <circle cx="284" cy="204" r="15" fill="none" stroke="#D9A13F" strokeWidth="8" />

        {/* Girth strap */}
        <rect x="66" y="252" width="268" height="42" rx="21" fill="#9C3D1F" opacity="0.25" transform="translate(0 5)" />
        <rect x="66" y="252" width="268" height="42" rx="21" fill="url(#harnessStrap)" stroke="#C9A98B" strokeWidth="3" />

        {/* Chest plate */}
        <path
          d="M200 132 C236 130 257 154 262 196 L267 238 C273 281 245 313 200 320 C155 313 127 281 133 238 L138 196 C143 154 164 130 200 132 Z"
          fill="url(#harnessPlate)"
          stroke="#9E3E20"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path
          d="M155 218 C159 176 174 154 197 146"
          fill="none"
          stroke="#FFB591"
          strokeOpacity="0.6"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M143 258 C147 286 167 302 188 308"
          fill="none"
          stroke="#FFE8D4"
          strokeOpacity="0.5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="3 7"
        />
        <path
          d="M257 258 C253 286 233 302 212 308"
          fill="none"
          stroke="#FFE8D4"
          strokeOpacity="0.5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="3 7"
        />

        {/* Paw emblem */}
        <g fill="#FFF0DC" fillOpacity="0.96">
          <ellipse cx="200" cy="246" rx="17" ry="14" />
          <ellipse cx="179" cy="226" rx="7.5" ry="10" transform="rotate(-25 179 226)" />
          <ellipse cx="192.5" cy="214" rx="7.5" ry="10" />
          <ellipse cx="207.5" cy="214" rx="7.5" ry="10" />
          <ellipse cx="221" cy="226" rx="7.5" ry="10" transform="rotate(25 221 226)" />
        </g>

        {/* Side buckles */}
        <rect x="95" y="259" width="30" height="28" rx="7" fill="#F1BD58" stroke="#8F5C1E" strokeWidth="4" />
        <rect x="102" y="269" width="16" height="5" rx="2.5" fill="#8F5C1E" />
        <rect x="275" y="259" width="30" height="28" rx="7" fill="#F1BD58" stroke="#8F5C1E" strokeWidth="4" />
        <rect x="282" y="269" width="16" height="5" rx="2.5" fill="#8F5C1E" />

        {/* Center buckle */}
        <rect x="186" y="282" width="28" height="22" rx="6" fill="#F1BD58" stroke="#8F5C1E" strokeWidth="3.5" />
        <rect x="193" y="291" width="14" height="4" rx="2" fill="#8F5C1E" />
      </g>

      {/* Tiny sparkles */}
      <path d="M78 112 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" fill="#FFF5E5" opacity="0.9" />
      <circle cx="322" cy="132" r="5" fill="#FFF5E5" opacity="0.7" />
      <circle cx="326" cy="322" r="7" fill="#183A2C" opacity="0.16" />
    </svg>
  );
}

export function BedArt() {
  return (
    <svg viewBox="0 0 400 400" className="product-svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bedFront" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#B4CEB8" />
          <stop offset="1" stopColor="#7F9E89" />
        </linearGradient>
        <linearGradient id="bedCushion" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#FFF7E9" />
          <stop offset="1" stopColor="#EAD8BD" />
        </linearGradient>
        <pattern id="bedBoucle" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="6" r="2.2" fill="#FFFFFF" opacity="0.36" />
          <circle cx="14" cy="13" r="1.8" fill="#3E5D4A" opacity="0.28" />
          <circle cx="16" cy="4" r="1.2" fill="#FFFFFF" opacity="0.28" />
        </pattern>
        <filter id="bedShadow" x="-30%" y="-30%" width="160%" height="190%">
          <feDropShadow dx="0" dy="16" stdDeviation="12" floodColor="#2c4a3c" floodOpacity="0.3" />
        </filter>
        <filter id="bedBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      <circle cx="200" cy="204" r="142" fill="#FFF7EA" fillOpacity="0.36" />
      <ellipse cx="200" cy="332" rx="108" ry="17" fill="#2A4A3C" opacity="0.24" filter="url(#bedBlur)" />

      <g filter="url(#bedShadow)">
        {/* Back bolster */}
        <ellipse cx="200" cy="212" rx="142" ry="88" fill="#8FAC97" />
        <ellipse cx="200" cy="212" rx="142" ry="88" fill="url(#bedBoucle)" />
        <path
          d="M84 168 C112 128 158 118 200 118 C242 118 288 128 316 168"
          fill="none"
          stroke="#D5E3D3"
          strokeOpacity="0.55"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Inner wall */}
        <ellipse cx="200" cy="212" rx="102" ry="54" fill="#5C7C69" />
        <ellipse cx="200" cy="214" rx="100" ry="52" fill="#6F8F7C" />

        {/* Cushion */}
        <ellipse cx="200" cy="226" rx="88" ry="44" fill="url(#bedCushion)" />
        <ellipse cx="200" cy="222" rx="88" ry="44" fill="#FFF7E9" opacity="0.24" />
        <path
          d="M138 224 C158 212 176 214 200 226 C224 214 242 212 262 224"
          fill="none"
          stroke="#C8B497"
          strokeOpacity="0.55"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="200" cy="226" r="4.5" fill="#C6AE8B" opacity="0.65" />
        <path
          d="M154 244 C172 262 228 262 246 244"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.55"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Front bolster */}
        <path
          d="M58 212 C58 264 122 300 200 300 C278 300 342 264 342 212 C342 288 280 342 200 342 C120 342 58 288 58 212 Z"
          fill="url(#bedFront)"
        />
        <path
          d="M58 212 C58 264 122 300 200 300 C278 300 342 264 342 212 C342 288 280 342 200 342 C120 342 58 288 58 212 Z"
          fill="url(#bedBoucle)"
        />
        <path
          d="M84 286 C112 314 154 330 200 330 C246 330 288 314 316 286"
          fill="none"
          stroke="#E1ECDD"
          strokeOpacity="0.5"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Woven label */}
        <g transform="rotate(-11 286 286)">
          <rect x="262" y="273" width="50" height="24" rx="6" fill="#F8EDD9" stroke="#B39D7F" strokeWidth="2" />
          <path d="M272 285 h5 v-6 h5 v6 h5 v6 h-5 v-6 h-5 v6 h-5 z" fill="#EF6A3D" />
          <circle cx="300" cy="285" r="4" fill="#183A2C" opacity="0.75" />
        </g>
      </g>

      {/* Zzz */}
      <g fill="none" stroke="#183A2C" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.72">
        <path d="M294 96 h20 l-20 22 h20" />
        <path d="M326 70 h15 l-15 16 h15" strokeWidth="4" />
      </g>
      <circle cx="76" cy="112" r="6" fill="#FFF7EA" opacity="0.85" />
      <path d="M92 88 l3.5 8.5 8.5 3.5 -8.5 3.5 -3.5 8.5 -3.5 -8.5 -8.5 -3.5 8.5 -3.5 z" fill="#FFF7EA" opacity="0.9" />
    </svg>
  );
}

export function BowlArt() {
  return (
    <svg viewBox="0 0 400 400" className="product-svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bowlGlaze" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#F8D77A" />
          <stop offset="0.55" stopColor="#EDB84C" />
          <stop offset="1" stopColor="#D08D29" />
        </linearGradient>
        <linearGradient id="bowlRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBE6AA" />
          <stop offset="1" stopColor="#EDBE5B" />
        </linearGradient>
        <radialGradient id="bowlInner" cx="0.42" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#9C671F" />
          <stop offset="0.65" stopColor="#B37829" />
          <stop offset="1" stopColor="#D39B3C" />
        </radialGradient>
        <filter id="bowlShadow" x="-30%" y="-30%" width="160%" height="190%">
          <feDropShadow dx="0" dy="14" stdDeviation="11" floodColor="#7e5310" floodOpacity="0.32" />
        </filter>
        <filter id="bowlBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      <circle cx="200" cy="204" r="142" fill="#FFF7EA" fillOpacity="0.4" />
      <ellipse cx="200" cy="308" rx="108" ry="18" fill="#75500F" opacity="0.25" filter="url(#bowlBlur)" />

      <g filter="url(#bowlShadow)">
        {/* Bowl body */}
        <path
          d="M82 196 C86 260 126 304 200 306 C274 304 314 260 318 196 C300 220 252 232 200 232 C148 232 100 220 82 196 Z"
          fill="url(#bowlGlaze)"
        />
        <path
          d="M112 238 C122 270 142 288 164 294"
          fill="none"
          stroke="#FFF0C4"
          strokeOpacity="0.55"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Rim */}
        <ellipse cx="200" cy="192" rx="122" ry="44" fill="url(#bowlRim)" />
        <ellipse cx="200" cy="191" rx="108" ry="34" fill="#C98A2E" />
        <ellipse cx="200" cy="195" rx="105" ry="31" fill="url(#bowlInner)" />
        <path
          d="M112 190 C124 174 158 164 196 165"
          fill="none"
          stroke="#FFE9B5"
          strokeOpacity="0.75"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M116 208 C140 224 172 233 206 233 C248 233 286 222 302 204"
          fill="none"
          stroke="#FFF3D2"
          strokeOpacity="0.65"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Paw emblem on the glaze */}
        <g fill="#FFF4D8" fillOpacity="0.92">
          <ellipse cx="200" cy="273" rx="14" ry="11.5" />
          <ellipse cx="182" cy="256" rx="6.2" ry="8.2" transform="rotate(-24 182 256)" />
          <ellipse cx="193.5" cy="246" rx="6.2" ry="8.4" />
          <ellipse cx="206.5" cy="246" rx="6.2" ry="8.4" />
          <ellipse cx="218" cy="256" rx="6.2" ry="8.2" transform="rotate(24 218 256)" />
        </g>
      </g>

      {/* Little kibble doodles */}
      <circle cx="96" cy="122" r="9" fill="#183A2C" opacity="0.2" />
      <circle cx="118" cy="100" r="5" fill="#183A2C" opacity="0.14" />
      <path d="M312 110 C312 110 298 124 298 133 C298 141 304 146 312 146 C320 146 326 141 326 133 C326 124 312 110 312 110 Z" fill="#FFF7EA" opacity="0.82" />
    </svg>
  );
}

export function WashArt() {
  return (
    <svg viewBox="0 0 400 400" className="product-svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="washBottle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5EA3A8" />
          <stop offset="0.5" stopColor="#3E8188" />
          <stop offset="1" stopColor="#285E65" />
        </linearGradient>
        <linearGradient id="washPump" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBF0DD" />
          <stop offset="1" stopColor="#DEC9A9" />
        </linearGradient>
        <filter id="washShadow" x="-40%" y="-30%" width="180%" height="190%">
          <feDropShadow dx="0" dy="14" stdDeviation="11" floodColor="#203e38" floodOpacity="0.32" />
        </filter>
        <filter id="washBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      <circle cx="200" cy="204" r="142" fill="#FFF7EA" fillOpacity="0.36" />
      <ellipse cx="200" cy="338" rx="92" ry="16" fill="#2B4434" opacity="0.24" filter="url(#washBlur)" />

      {/* Oat sprigs behind the bottle */}
      <g fill="none" stroke="#6F8060" strokeWidth="4.5" strokeLinecap="round">
        <path d="M122 322 C116 270 120 214 140 166" />
        <path d="M286 328 C296 282 294 236 280 194" />
      </g>
      <g fill="#EBD8AE" stroke="#B89F70" strokeWidth="2">
        <ellipse cx="126" cy="252" rx="9" ry="17" transform="rotate(-28 126 252)" />
        <ellipse cx="122" cy="216" rx="9" ry="17" transform="rotate(-36 122 216)" />
        <ellipse cx="128" cy="184" rx="8" ry="15" transform="rotate(-42 128 184)" />
        <ellipse cx="139" cy="156" rx="7" ry="13" transform="rotate(-50 139 156)" />
        <ellipse cx="292" cy="268" rx="9" ry="17" transform="rotate(30 292 268)" />
        <ellipse cx="293" cy="234" rx="9" ry="17" transform="rotate(36 293 234)" />
        <ellipse cx="286" cy="204" rx="8" ry="15" transform="rotate(42 286 204)" />
      </g>

      <g filter="url(#washShadow)">
        {/* Pump spout + head */}
        <path d="M144 86 H180 V102 H144 C136 102 132 96 132 90 C132 84 138 86 144 86 Z" fill="url(#washPump)" />
        <rect x="170" y="66" width="72" height="34" rx="17" fill="url(#washPump)" />
        <path d="M186 72 C198 68 216 68 228 72" fill="none" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="4" strokeLinecap="round" />

        {/* Collar */}
        <rect x="172" y="98" width="56" height="28" rx="8" fill="#D8C2A1" />
        <rect x="172" y="100" width="56" height="9" rx="4.5" fill="#F3E4CC" />

        {/* Neck */}
        <rect x="182" y="124" width="36" height="42" rx="9" fill="#2E686F" />

        {/* Bottle body */}
        <rect x="140" y="154" width="120" height="184" rx="34" fill="url(#washBottle)" />
        <path
          d="M160 176 C160 170 164 166 170 166 C176 166 180 170 180 176 V310 C180 316 176 320 170 320 C164 320 160 316 160 310 Z"
          fill="#FFFFFF"
          fillOpacity="0.22"
        />
        <rect x="242" y="196" width="8" height="108" rx="4" fill="#173F45" fillOpacity="0.26" />

        {/* Label */}
        <rect x="154" y="204" width="92" height="104" rx="16" fill="#F8EDDA" />
        <rect x="154" y="204" width="92" height="104" rx="16" fill="none" stroke="#D9C3A2" strokeWidth="2" />
        <text
          x="200"
          y="238"
          textAnchor="middle"
          fontFamily="'Fraunces Variable', Georgia, serif"
          fontSize="25"
          fontWeight="600"
          letterSpacing="-0.5"
          fill="#183A2C"
        >
          Wild Oat
        </text>
        <text
          x="200"
          y="256"
          textAnchor="middle"
          fontFamily="'Fraunces Variable', Georgia, serif"
          fontStyle="italic"
          fontSize="15"
          fill="#D6572F"
        >
          gentle wash
        </text>
        <line x1="172" y1="268" x2="228" y2="268" stroke="#183A2C" strokeOpacity="0.22" strokeWidth="1.5" />
        <text
          x="200"
          y="283"
          textAnchor="middle"
          fontFamily="'DM Sans Variable', 'DM Sans', sans-serif"
          fontSize="7.5"
          fontWeight="650"
          letterSpacing="1.4"
          fill="#183A2C"
        >
          OAT + ALOE · pH BALANCED
        </text>
        <g fill="#183A2C" opacity="0.75">
          <ellipse cx="200" cy="296" rx="6" ry="4.6" />
          <circle cx="192" cy="290" r="2.3" />
          <circle cx="197" cy="287.5" r="2.3" />
          <circle cx="203" cy="287.5" r="2.3" />
          <circle cx="208" cy="290" r="2.3" />
        </g>

        {/* Neck ring highlight */}
        <path d="M184 130 H216" stroke="#5B9BA1" strokeWidth="5" strokeLinecap="round" opacity="0.65" />
      </g>

      {/* Bubbles */}
      <g fill="#FFF7EA" fillOpacity="0.8">
        <circle cx="108" cy="146" r="13" />
        <circle cx="92" cy="174" r="6" />
        <circle cx="304" cy="150" r="9" />
      </g>
      <g fill="none" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="2.5" strokeLinecap="round">
        <path d="M102 142 C104 138 109 136 114 137" />
        <path d="M300 148 C301 145 304 143 307 143" />
      </g>
      <path d="M312 306 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 z" fill="#FFF7EA" opacity="0.88" />
    </svg>
  );
}

export function ProductArt({ id }) {
  switch (id) {
    case 'harness':
      return <HarnessArt />;
    case 'bed':
      return <BedArt />;
    case 'bowl':
      return <BowlArt />;
    case 'wash':
      return <WashArt />;
    default:
      return null;
  }
}
