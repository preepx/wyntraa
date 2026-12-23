export default function LeafLogo() {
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
