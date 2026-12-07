// Student UI icon set: one 24px grid, 2px round stroke, currentColor.
// Server-safe (no hooks) so both server and client components can use it.
import type { SVGProps } from 'react'
import type { Subject } from '@/lib/db/schema'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Svg({ size = 24, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const HomeIcon = (p: IconProps) => (
  <Svg {...p}><path d="M4 11.5 12 5l8 6.5" /><path d="M6 10v9h12v-9" /><path d="M10 19v-5h4v5" /></Svg>
)
export const BuildIcon = (p: IconProps) => (
  <Svg {...p}><path d="M14.5 6.5a4 4 0 0 0 5 5l-8.8 8.8a2 2 0 0 1-2.8-2.8z" /><path d="M14.5 6.5 17 4l3 3-2.5 2.5" /></Svg>
)
export const SpeakingIcon = (p: IconProps) => (
  <Svg {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0" /><path d="M12 17.5V21" /><path d="M9 21h6" /></Svg>
)
export const ScienceIcon = (p: IconProps) => (
  <Svg {...p}><path d="M9.5 3h5" /><path d="M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" /><path d="M7.5 15h9" /></Svg>
)
export const CodingIcon = (p: IconProps) => (
  <Svg {...p}><path d="M4 6h7v4H8v1H4z" /><path d="M8 14h9v4H8z" /><path d="m15.5 5 4 3-4 3" /></Svg>
)
export const MathIcon = (p: IconProps) => (
  <Svg {...p}><path d="M7 4v6M4 7h6" /><path d="M14 7h6" /><path d="m5 15 4 4M9 15l-4 4" /><path d="M14 15.5h6M14 18.5h6" /></Svg>
)
export const ArtsIcon = (p: IconProps) => (
  <Svg {...p}><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.6-2.1-.5-1.3.4-2.4 1.8-2.4H18a3 3 0 0 0 3-3c0-5.2-4-10.5-9-10.5z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" /></Svg>
)
export const ReadingIcon = (p: IconProps) => (
  <Svg {...p}><path d="M3 5.5c3-1.3 6-1 9 1 3-2 6-2.3 9-1V19c-3-1.3-6-1-9 1-3-2-6-2.3-9-1z" /><path d="M12 6.5V20" /></Svg>
)
export const SparkIcon = (p: IconProps) => (
  <Svg {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path d="m6 6 2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></Svg>
)
export const BlocksIcon = (p: IconProps) => (
  <Svg {...p}><rect x="4" y="12" width="7" height="8" rx="1" /><rect x="13" y="12" width="7" height="8" rx="1" /><rect x="8.5" y="4" width="7" height="8" rx="1" /></Svg>
)
export const TrophyIcon = (p: IconProps) => (
  <Svg {...p}><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" /><path d="M12 13v4" /><path d="M8.5 20h7l-1-3h-5z" /></Svg>
)
export const SignOutIcon = (p: IconProps) => (
  <Svg {...p}><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" /><path d="M15 16l4-4-4-4" /><path d="M19 12H10" /></Svg>
)
export const ArrowRightIcon = (p: IconProps) => (
  <Svg {...p}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Svg>
)
export const ChevronLeftIcon = (p: IconProps) => (
  <Svg {...p}><path d="m15 5-7 7 7 7" /></Svg>
)
export const ChevronRightIcon = (p: IconProps) => (
  <Svg {...p}><path d="m9 5 7 7-7 7" /></Svg>
)
export const CheckIcon = (p: IconProps) => (
  <Svg {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>
)
export const CalendarIcon = (p: IconProps) => (
  <Svg {...p}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></Svg>
)
export const ChartIcon = (p: IconProps) => (
  <Svg {...p}><path d="M4 20h16" /><path d="M7 16v-5M12 16V7M17 16v-8" /></Svg>
)
export const ClockIcon = (p: IconProps) => (
  <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>
)
export const AlertIcon = (p: IconProps) => (
  <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5v5.5" /><path d="M12 16.5h.01" /></Svg>
)

const SUBJECT_ICONS: Record<Subject, (p: IconProps) => JSX.Element> = {
  science:         ScienceIcon,
  coding:          CodingIcon,
  build:           BuildIcon,
  math:            MathIcon,
  arts:            ArtsIcon,
  reading:         ReadingIcon,
  creativity:      SparkIcon,
  public_speaking: SpeakingIcon,
  free_build:      BlocksIcon,
}

export function SubjectIcon({ subject, ...p }: IconProps & { subject: Subject }) {
  const Icon = SUBJECT_ICONS[subject] ?? SparkIcon
  return <Icon {...p} />
}
