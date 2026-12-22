export default function Lorry({ label, box = false, className = "" }: { label: string; box?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 240 120" role="img" aria-label={label} className={className}>
      <rect x="10" y="22" width="150" height="62" rx="6" fill={box ? "#f26b0f" : "#fff"} stroke="#0b2545" strokeWidth="4" />
      {!box && <path d="M10 40h150M10 62h150" stroke="#0b2545" strokeWidth="2" opacity=".25" />}
      <path d="M160 40h42l22 24v20h-64z" fill="#f26b0f" stroke="#0b2545" strokeWidth="4" strokeLinejoin="round" />
      <path d="M172 48h26l14 16h-40z" fill="#cfe3ff" />
      <circle cx="52" cy="90" r="14" fill="#0b2545" /><circle cx="52" cy="90" r="5" fill="#fff" />
      <circle cx="190" cy="90" r="14" fill="#0b2545" /><circle cx="190" cy="90" r="5" fill="#fff" />
      <text x="85" y="60" textAnchor="middle" fontSize="20" fontWeight="800" fill={box ? "#fff" : "#0b2545"} fontFamily="Arial, sans-serif">{label}</text>
    </svg>
  );
}
