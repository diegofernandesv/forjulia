// One icon set: 24px grid, 1.75 stroke, currentColor. Decorative by default (aria-hidden);
// the control that holds an icon carries the accessible name.

const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
}

const HEART = 'M12 20.3s-7.6-4.6-9.2-9.6C1.7 7.2 3.8 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.4 0 5.5 3.2 4.4 6.7-1.6 5-9.2 9.6-9.2 9.6z'

export function HeartIcon({ filled, size = 20, ...p }) {
  return (
    <svg {...base} width={size} height={size} fill={filled ? 'currentColor' : 'none'} {...p}>
      <path d={HEART} />
    </svg>
  )
}

export function PlaneIcon({ size = 20, ...p }) {
  return (
    <svg {...base} width={size} height={size} {...p}>
      <path d="M10.5 13.5 3 11l1.6-1.6 7.4.9 4.6-4.6a2 2 0 0 1 2.8 2.8l-4.6 4.6.9 7.4L14.1 22l-2.5-7.5" />
      <path d="M6.5 17.5 4 20" />
    </svg>
  )
}

export function CheckIcon({ size = 18, ...p }) {
  return (
    <svg {...base} width={size} height={size} strokeWidth={2.25} {...p}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}


export function SpeakerIcon({ size = 20, ...p }) {
  return (
    <svg {...base} width={size} height={size} {...p}>
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  )
}

export function SpeakerOffIcon({ size = 20, ...p }) {
  return (
    <svg {...base} width={size} height={size} {...p}>
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
      <path d="m16 9 6 6" />
      <path d="m22 9-6 6" />
    </svg>
  )
}
