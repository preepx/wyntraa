function LeafLogo() {
  return (
    <div className="brand-logo">
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path
          d="M27 5C17 5 9 10.5 7.2 20.5C6.8 22.8 7.1 25 7.8 26.8C9.8 27.3 12 27.4 14.3 26.9C23.5 24.8 27 15.8 27 5Z"
          fill="#0A6847"
        />
        <path
          d="M6.5 27.5C9.5 22.5 14.5 17 22 11.5"
          stroke="#FAF6EA"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12.5 20.5C12.5 17.5 13 15 14.5 13"
          stroke="#FAF6EA"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className="brand-wordmark">
        <span className="brand-reuse">ReUse</span>
        <span className="brand-hub">Hub</span>
      </span>
    </div>
  );
}

function LoginIllustration() {
  return (
    <svg viewBox="0 0 320 300" className="illustration-svg" aria-hidden="true">
      <rect width="320" height="300" rx="8" fill="#D4DFD1" />
      <path d="M40 270V145C40 78 94 24 160 24C226 24 280 78 280 145V270H40Z" fill="#FAF0CF" />
      {/* Hanging plant */}
      <line x1="58" y1="0" x2="58" y2="56" stroke="#8C6D46" strokeWidth="2" />
      <path d="M42 56H74L69 78H47L42 56Z" fill="#B86B4B" />
      <path d="M46 66C36 74 34 88 38 100M58 66C55 82 58 96 64 106M70 66C78 76 82 90 77 102" stroke="#1E6B4B" strokeWidth="3" strokeLinecap="round" />
      {/* Shelf & small pots */}
      <rect x="230" y="92" width="58" height="6" rx="2" fill="#B58A58" />
      <rect x="240" y="72" width="16" height="20" rx="2" fill="#C97750" />
      <path d="M248 72C242 62 241 54 248 48C255 54 254 62 248 72Z" fill="#1F6E4A" />
      <rect x="262" y="76" width="14" height="16" rx="2" fill="#638C6D" />
      {/* Monstera & tall plants */}
      <path d="M76 235C64 205 64 165 82 135M96 235C95 202 104 168 118 145" stroke="#1B5E42" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="64" cy="148" rx="18" ry="12" transform="rotate(-25 64 148)" fill="#2D7D59" />
      <ellipse cx="102" cy="136" rx="20" ry="13" transform="rotate(20 102 136)" fill="#246B4B" />
      <ellipse cx="82" cy="110" rx="16" ry="22" fill="#1B5E42" />
      <rect x="66" y="218" width="38" height="44" rx="5" fill="#C5734E" />
      {/* Snake plant right */}
      <path d="M236 230L228 158L240 230M246 230L248 142L254 230M258 230L270 162L264 230" fill="#2A7B56" />
      <rect x="230" y="224" width="36" height="42" rx="5" fill="#B86B4B" />
      {/* Rug */}
      <ellipse cx="160" cy="264" rx="112" ry="24" fill="#9BB5B4" />
      <ellipse cx="160" cy="264" rx="88" ry="16" fill="#B8CEC9" />
      {/* Person seated with laptop */}
      <path d="M126 248C126 232 142 224 160 224C178 224 194 232 194 248L188 260H132L126 248Z" fill="#23485E" />
      <path d="M135 178C135 162 146 154 160 154C174 154 185 162 185 178L188 228H132L135 178Z" fill="#14734C" />
      {/* Head */}
      <circle cx="160" cy="136" r="18" fill="#DDA074" />
      <path d="M142 132C142 119 150 112 161 112C172 112 179 120 179 133C173 125 164 123 156 125C149 126 145 129 142 132Z" fill="#262936" />
      {/* Laptop */}
      <path d="M132 204H188L194 232H126L132 204Z" fill="#9AA5B1" />
      <rect x="138" y="210" width="44" height="16" rx="2" fill="#CBD2D9" />
    </svg>
  );
}

function SignUpIllustration() {
  return (
    <svg viewBox="0 0 320 300" className="illustration-svg" aria-hidden="true">
      <rect width="320" height="300" rx="8" fill="#D4DFD1" />
      <path d="M40 278V145C40 78 94 24 160 24C226 24 280 78 280 145V278H40Z" fill="#FAF0CF" />
      {/* Background plants */}
      <path d="M62 246C50 200 54 150 72 112" stroke="#1E6B4B" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="52" cy="150" rx="18" ry="11" transform="rotate(-30 52 150)" fill="#2D7D59" />
      <ellipse cx="78" cy="126" rx="16" ry="22" fill="#1B5E42" />
      <rect x="46" y="236" width="38" height="44" rx="5" fill="#C5734E" />
      <path d="M238 242L232 152L244 242M248 242L254 136L258 242M262 242L274 164L268 242" fill="#2A7B56" />
      <rect x="230" y="236" width="40" height="44" rx="5" fill="#B86B4B" />
      {/* Person standing holding box */}
      <path d="M140 120C140 100 152 92 162 92C174 92 184 102 184 122C186 144 190 158 190 168H132C132 156 138 140 140 120Z" fill="#1F2430" />
      <circle cx="160" cy="116" r="17" fill="#D9986E" />
      <path d="M144 112C146 100 156 96 164 98C171 100 175 106 176 112C169 107 153 107 144 112Z" fill="#1F2430" />
      {/* Torso & pants */}
      <path d="M132 160C132 146 144 140 160 140C176 140 188 146 188 160L192 214H128L132 160Z" fill="#FFFFFF" />
      <path d="M134 214H186L182 282H164L160 236L156 282H138L134 214Z" fill="#5D7359" />
      {/* Cardboard box */}
      <rect x="128" y="176" width="64" height="44" rx="3" fill="#C99C6B" />
      <rect x="128" y="190" width="64" height="6" fill="#B58654" />
      {/* Small plant in pot held above box */}
      <rect x="148" y="158" width="24" height="18" rx="3" fill="#C4744F" />
      <ellipse cx="152" cy="148" rx="10" ry="6" transform="rotate(-25 152 148)" fill="#1E6B4B" />
      <ellipse cx="168" cy="148" rx="10" ry="6" transform="rotate(25 168 148)" fill="#2D7D59" />
      <ellipse cx="160" cy="142" rx="7" ry="11" fill="#18543B" />
    </svg>
  );
}

function FeatureIcon({ type }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: '#4A7C63',
    strokeWidth: '1.7',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (type === 'deals' || type === 'list') {
    return (
      <svg {...props}>
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <line x1="7" y1="7" x2="7.01" y2="7" />
      </svg>
    );
  }
  if (type === 'money' || type === 'life') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M14.5 9a2.5 2.5 0 0 0-5 0c0 2 5 2 5 4a2.5 2.5 0 0 1-5 0" />
        <path d="M12 6.5v11" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M12 22v-9" />
      <path d="M12 13C12 8.5 16 6 20 6c0 4.5-3 7-8 7z" />
      <path d="M12 15C12 11 8.5 8.5 4.5 8.5c0 4 2.5 6.5 7.5 6.5z" />
    </svg>
  );
}

const FEATURES = {
  login: [
    { icon: 'deals', text: 'Find great deals' },
    { icon: 'money', text: 'Save money' },
    { icon: 'planet', text: 'Help the planet' },
  ],
  signup: [
    { icon: 'list', text: 'List in minutes' },
    { icon: 'planet', text: 'Reach local buyers' },
    { icon: 'life', text: 'Give items a second life' },
  ],
};

export default function BrandPanel({ mode = 'login' }) {
  const items = FEATURES[mode] || FEATURES.login;

  return (
    <aside className="brand-panel">
      <LeafLogo />

      <div className="illustration-wrap">
        {mode === 'signup' ? <SignUpIllustration /> : <LoginIllustration />}
      </div>

      <ul className="feature-list">
        {items.map((item) => (
          <li key={item.text} className="feature-item">
            <FeatureIcon type={item.icon} />
            <span>{item.text}</span>
          </li>
        ))}
      </ul>

      {mode === 'login' && (
        <div className="carousel-dots" aria-hidden="true">
          <span className="dot active" />
          <span className="dot active" />
          <span className="dot" />
        </div>
      )}
    </aside>
  );
}
