/** Hình minh họa hero: xe trên cầu nâng hai trụ. Vẽ bằng SVG nên không cần tệp ảnh. */
export function GarageScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1000 800"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="Ô tô trên cầu nâng trong xưởng sửa chữa"
    >
      <defs>
        <linearGradient id="gs-wall" x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0" stopColor="#121314" />
          <stop offset="0.45" stopColor="#25282a" />
          <stop offset="1" stopColor="#1b1d1f" />
        </linearGradient>
        <linearGradient id="gs-floor" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#34383a" />
          <stop offset="1" stopColor="#121314" />
        </linearGradient>
        <linearGradient id="gs-post" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#08090a" />
          <stop offset="0.3" stopColor="#3a3e41" />
          <stop offset="0.42" stopColor="#1a1c1e" />
          <stop offset="1" stopColor="#0a0b0c" />
        </linearGradient>
        <linearGradient id="gs-body" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8d9498" />
          <stop offset="0.16" stopColor="#555b5f" />
          <stop offset="0.42" stopColor="#2f3336" />
          <stop offset="0.5" stopColor="#4a5054" />
          <stop offset="0.72" stopColor="#1f2224" />
          <stop offset="1" stopColor="#0c0d0e" />
        </linearGradient>
        <linearGradient id="gs-glass" x1="0" x2="0.5" y1="0" y2="1">
          <stop offset="0" stopColor="#56636a" />
          <stop offset="0.5" stopColor="#1c2225" />
          <stop offset="1" stopColor="#0d1011" />
        </linearGradient>
        <linearGradient id="gs-arm" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#d3f55c" />
          <stop offset="1" stopColor="#789a16" />
        </linearGradient>
        <radialGradient id="gs-glow">
          <stop offset="0" stopColor="#e9f1f4" stopOpacity="0.32" />
          <stop offset="1" stopColor="#e9f1f4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gs-warm">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.42" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <filter id="gs-soft" x="-20%" y="-100%" width="140%" height="300%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <g id="gs-wheel">
          <circle r="67" fill="#070808" />
          <circle r="65" fill="none" stroke="#33383a" strokeWidth="2" />
          <circle r="49" fill="#121415" stroke="#767d81" strokeWidth="3" />
          <circle r="34" fill="#2b2f31" stroke="#444a4d" strokeWidth="2" />
          <path d="M-36 -22A42 42 0 0 1 -14 -40L-9 -26A28 28 0 0 0 -24 -14Z" fill="#c4ef3a" />
          {[0, 72, 144, 216, 288].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d="M-5 -8L-13 -47L-6 -48L0 -13L6 -48L13 -47L5 -8Z" fill="#8a9195" />
              <path d="M-5 -8L-13 -47L-10 -47.5L-1 -9Z" fill="#c3c9cc" />
            </g>
          ))}
          <circle r="10" fill="#4c5256" stroke="#a2a9ac" strokeWidth="1.5" />
        </g>
      </defs>

      <rect width="1000" height="640" fill="url(#gs-wall)" />
      <g stroke="#0e0f10" strokeWidth="2" opacity="0.7">
        <path d="M0 150H1000M0 300H1000M0 450H1000M330 0V640M580 0V640M830 0V640" />
      </g>

      {/* Cửa sổ */}
      <g>
        <rect x="640" y="120" width="270" height="92" fill="#52636a" />
        <path d="M640 120H910V160L640 196Z" fill="#7f949c" opacity="0.6" />
        <path d="M640 166H910M730 120V212M820 120V212" stroke="#101213" strokeWidth="7" />
        <rect x="640" y="120" width="270" height="92" fill="none" stroke="#101213" strokeWidth="8" />
      </g>

      {/* Đèn LED */}
      <ellipse cx="470" cy="100" rx="330" ry="170" fill="url(#gs-glow)" />
      <ellipse cx="810" cy="70" rx="250" ry="130" fill="url(#gs-glow)" />
      <path d="M350 0V72M590 0V108M730 0V44M910 0V70" stroke="#08090a" strokeWidth="3" />
      <g stroke="#fff" strokeLinecap="round">
        <path d="M330 72L610 112M710 42L930 74" strokeWidth="22" opacity="0.45" filter="url(#gs-soft)" />
        <path d="M330 72L610 112M710 42L930 74" strokeWidth="10" />
      </g>

      {/* Bàn thợ và tủ đồ nghề */}
      <ellipse cx="520" cy="505" rx="270" ry="80" fill="url(#gs-warm)" />
      <path d="M335 470H705" stroke="#0b0c0d" strokeWidth="9" />
      <path d="M355 477H450M475 477H570M595 477H690" stroke="#ffe7c2" strokeWidth="4" />
      {[372, 388, 404, 512, 526, 614, 632, 650].map((x, i) => (
        <rect
          key={x}
          x={x}
          y={i % 2 ? 518 : 510}
          width="10"
          height={i % 2 ? 22 : 30}
          rx="2"
          fill={i % 3 === 0 ? "#b9e534" : "#7c8387"}
        />
      ))}
      <rect x="330" y="540" width="380" height="9" fill="#5a4a38" />
      {[336, 462, 588].map((x) => (
        <g key={x}>
          <rect x={x} y="549" width="118" height="102" fill="#17191b" stroke="#303437" />
          {[557, 580, 603, 626].map((y) => (
            <g key={y}>
              <rect x={x + 7} y={y} width="104" height="18" fill="#25292b" />
              <rect x={x + 34} y={y + 4} width="50" height="3" fill="#858c90" />
            </g>
          ))}
        </g>
      ))}

      {/* Sàn */}
      <path d="M0 640H1000V800H0Z" fill="url(#gs-floor)" />
      <ellipse cx="530" cy="690" rx="330" ry="34" fill="#07080a" opacity="0.6" />
      <ellipse cx="530" cy="752" rx="290" ry="18" fill="#dfe8ea" opacity="0.07" />
      <path d="M0 772L1000 742V749L0 781Z" fill="#a9d226" opacity="0.8" />

      {/* Trụ phía sau */}
      <g>
        <rect x="752" y="0" width="58" height="668" fill="url(#gs-post)" />
        <path d="M728 668H834L844 684H718Z" fill="#0a0b0c" stroke="#33383a" />
      </g>

      {/* Tay nâng */}
      <path d="M205 459H410L424 478H205Z" fill="url(#gs-arm)" />
      <path d="M800 459H640L626 478H800Z" fill="url(#gs-arm)" />
      <path d="M205 470H414M800 470H634" stroke="#5a7510" strokeWidth="2" />
      <rect x="392" y="443" width="28" height="18" fill="#17191a" />
      <rect x="630" y="443" width="28" height="18" fill="#17191a" />

      {/* Xe */}
      <g>
        <path d="M190 418L250 448H812L884 420V380H190Z" fill="#070808" />
        <path
          d="M160 392C150 362 153 326 171 306C196 292 232 284 270 280C324 236 382 208 462 203C546 199 604 224 666 272C740 278 818 293 866 318C890 332 899 362 893 394L884 418C870 430 846 434 830 434L826 402A76 76 0 0 0 674 402L672 438H372L370 402A76 76 0 0 0 218 402L216 424C190 420 168 410 160 392Z"
          fill="url(#gs-body)"
        />
        <path
          d="M171 306C196 292 232 284 270 280C324 236 382 208 462 203C546 199 604 224 666 272C740 278 818 293 866 318"
          fill="none"
          stroke="#e6edf0"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M298 281C346 243 396 221 458 218L462 283Z" fill="url(#gs-glass)" />
        <path d="M472 217C542 215 588 238 634 278L478 283Z" fill="url(#gs-glass)" />
        <path d="M352 246L392 231L372 282H326Z" fill="#a9bac1" opacity="0.18" />
        <path d="M520 220L550 227L582 279L542 281Z" fill="#a9bac1" opacity="0.18" />
        <path
          d="M180 326C330 306 560 306 850 330"
          fill="none"
          stroke="#b5bdc1"
          strokeWidth="2.5"
          opacity="0.75"
        />
        <path
          d="M382 408C470 396 570 396 662 410"
          fill="none"
          stroke="#8c9599"
          strokeWidth="2"
          opacity="0.6"
        />
        <path d="M466 284C460 330 462 390 470 436M640 279C652 320 652 352 640 374M298 283C290 306 302 322 326 336" fill="none" stroke="#0a0b0c" strokeWidth="2.5" />
        <rect x="484" y="326" width="42" height="6" rx="3" fill="#aeb6ba" />
        <path d="M604 270C606 252 640 250 646 266L642 278H612Z" fill="#2a2e30" stroke="#8c9599" />
        <path d="M372 438H672L668 447H378Z" fill="#050606" />
        <path d="M806 322C832 322 858 328 874 340L870 352C846 350 824 344 806 322Z" fill="#0c0e0f" />
        <path d="M816 326C838 328 856 333 869 342M824 337C840 344 854 347 868 348" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <path d="M816 326C838 328 856 333 869 342" fill="none" stroke="#dff1ff" strokeWidth="16" opacity="0.5" filter="url(#gs-soft)" />
        <path d="M852 372L894 366L890 398L858 402Z" fill="#070808" />
        <path d="M856 380L892 375M858 390L891 386" stroke="#4a5054" strokeWidth="2" />
        <path d="M160 322L206 316L200 334L157 340Z" fill="#8d1f1b" />
        <path d="M161 327L202 321" stroke="#ff6a5e" strokeWidth="3" />
        <circle cx="294" cy="404" r="74" fill="#050606" />
        <circle cx="750" cy="404" r="74" fill="#050606" />
        <use href="#gs-wheel" x="294" y="416" />
        <use href="#gs-wheel" x="750" y="416" />
      </g>

      {/* Trụ phía trước */}
      <g>
        <rect x="120" y="0" width="80" height="700" fill="url(#gs-post)" />
        <path d="M156 0V700" stroke="#050606" strokeWidth="7" />
        <rect x="112" y="396" width="98" height="96" rx="4" fill="#16181a" stroke="#464c4f" />
        <rect x="124" y="408" width="22" height="32" rx="2" fill="#b9e534" />
        <path d="M88 700H234L246 722H76Z" fill="#0b0c0d" stroke="#3b4043" />
        {[100, 126, 196, 222].map((x) => (
          <circle key={x} cx={x} cy="711" r="4" fill="#6d7478" />
        ))}
      </g>
    </svg>
  );
}
