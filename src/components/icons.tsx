import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22v-9" />
      <path d="M10.4 11.2 5 22" />
      <path d="m19 22-5.4-10.8" />
      <path d="M12 2v2.7a2.3 2.3 0 0 1-.7 1.6 2.3 2.3 0 0 0-.7 1.6V13" />
      <path d="M12.8 5.8a2.3 2.3 0 0 0 .7-1.6V2" />
      <path d="m14.5 9.4-3.7-3.7" />
      <path d="m9.5 9.4 3.7-3.7" />
    </svg>
  );
}
