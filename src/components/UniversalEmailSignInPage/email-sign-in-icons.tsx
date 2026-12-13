const svgProps = {
  "aria-hidden": true,
  focusable: false,
  viewBox: "0 0 24 24",
} as const;

export function ArrowIcon() {
  return (
    <svg {...svgProps} className="ue-icon" fill="currentColor">
      <path d="M13.2 5.3 19.9 12l-6.7 6.7-1.4-1.4 4.5-4.5H4v-2h12.3l-4.5-4.5z" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg {...svgProps} className="swiss-auth-icon" fill="currentColor">
      <path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm-2.6 17.2-4.6-4.6 1.4-1.4 3.2 3.2 6.8-6.8 1.4 1.4z" />
    </svg>
  );
}

export function XIcon() {
  return (
    <svg {...svgProps} className="swiss-auth-icon" fill="currentColor">
      <path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm4.9 15.5-1.4 1.4L12 13.4l-3.5 3.5-1.4-1.4 3.5-3.5-3.5-3.5 1.4-1.4 3.5 3.5 3.5-3.5 1.4 1.4-3.5 3.5z" />
    </svg>
  );
}

export function SpinnerIcon() {
  return (
    <svg {...svgProps} className="swiss-auth-icon ue-spin" fill="none">
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="3"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}
