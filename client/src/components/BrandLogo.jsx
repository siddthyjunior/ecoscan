export function BrandLogo({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="#1B4332" />
      <path
        d="M9 12V9.5C9 8.67 9.67 8 10.5 8H13M23 8H25.5C26.33 8 27 8.67 27 9.5V12M27 24V26.5C27 27.33 26.33 28 25.5 28H23M13 28H10.5C9.67 28 9 27.33 9 26.5V24"
        stroke="#D9ED92"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M24 12.5C17.5 12.5 12.5 17 12.5 23.5C19 23.5 24 19 24 12.5Z"
        fill="#D9ED92"
        fillOpacity="0.92"
      />
      <path
        d="M12.5 23.5C15.5 20.5 18.5 17.8 21.5 15.2"
        stroke="#1B4332"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
