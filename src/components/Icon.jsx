const paths = {
  arrowLeft: <path d="m15 18-6-6 6-6M9 12h10" />,
  arrowRight: <path d="m9 18 6-6-6-6M5 12h10" />,
  briefcase: <><rect width="18" height="14" x="3" y="7" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  copy: <><rect width="14" height="14" x="8" y="8" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  document: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></>,
  fileCheck: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6m-12 7 2 2 4-4" /></>,
  graduation: <><path d="m2 10 10-5 10 5-10 5Z" /><path d="M6 12v5c3 2 9 2 12 0v-5M22 10v6" /></>,
  layers: <><path d="m12 2 9 5-9 5-9-5Z" /><path d="m3 12 9 5 9-5M3 17l9 5 9-5" /></>,
  lightbulb: <><path d="M9 18h6M10 22h4" /><path d="M8.3 14.7A6 6 0 1 1 16 14.5c-.8.7-1 1.5-1 2.5H9c0-1-.1-1.7-.7-2.3Z" /></>,
  lock: <><rect width="18" height="13" x="3" y="9" rx="2" /><path d="M7 9V7a5 5 0 0 1 10 0v2" /></>,
  print: <><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect width="12" height="8" x="6" y="14" /></>,
  refresh: <><path d="M20 7h-5V2" /><path d="M20 7a9 9 0 1 0 2 8" /></>,
  sparkles: <><path d="m12 3-1.1 3.4A2 2 0 0 1 9.6 7.7L6 9l3.6 1.3a2 2 0 0 1 1.3 1.3L12 15l1.1-3.4a2 2 0 0 1 1.3-1.3L18 9l-3.6-1.3a2 2 0 0 1-1.3-1.3Z" /><path d="m5 16-.6 1.7a1 1 0 0 1-.7.7L2 19l1.7.6a1 1 0 0 1 .7.7L5 22l.6-1.7a1 1 0 0 1 .7-.7L8 19l-1.7-.6a1 1 0 0 1-.7-.7Z" /><path d="m19 15-.5 1.4a1 1 0 0 1-.6.6l-1.4.5 1.4.5a1 1 0 0 1 .6.6L19 21l.5-1.4a1 1 0 0 1 .6-.6l1.4-.5-1.4-.5a1 1 0 0 1-.6-.6Z" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  upload: <><path d="M12 16V4m0 0L7 9m5-5 5 5" /><path d="M20 15v5H4v-5" /></>,
  warning: <><path d="M10.3 3.3 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.3a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></>,
  x: <path d="M18 6 6 18M6 6l12 12" />,
};

function Icon({ name, size = 20, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      {paths[name] || paths.sparkles}
    </svg>
  );
}

export default Icon;
