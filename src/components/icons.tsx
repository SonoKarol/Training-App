import type { ReactNode, SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

function Base({ children, ...p }: P & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      width={24}
      height={24}
      {...p}
    >
      {children}
    </svg>
  )
}

export const IconHome = (p: P) => (
  <Base {...p}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V21h14V9.5" />
  </Base>
)

export const IconDumbbell = (p: P) => (
  <Base {...p}>
    <path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11" />
  </Base>
)

export const IconPlay = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M10 8.5 16 12l-6 3.5z" fill="currentColor" stroke="none" />
  </Base>
)

export const IconChart = (p: P) => (
  <Base {...p}>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </Base>
)

export const IconTrophy = (p: P) => (
  <Base {...p}>
    <path d="M7 4h10v4a5 5 0 0 1-10 0z" />
    <path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M9 13.5l-.5 4h7l-.5-4M8 21h8" />
  </Base>
)

export const IconUser = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Base>
)

export const IconPlus = (p: P) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
)

export const IconMinus = (p: P) => (
  <Base {...p}>
    <path d="M5 12h14" />
  </Base>
)

export const IconCheck = (p: P) => (
  <Base {...p}>
    <path d="m4 12 5 5L20 6" />
  </Base>
)

export const IconX = (p: P) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Base>
)

export const IconFlame = (p: P) => (
  <Base {...p}>
    <path d="M12 3c1 3-2 4-2 7a2 2 0 0 0 4 0c0-1 0-1 .3-1.8C16 11 17 13.5 17 15a5 5 0 0 1-10 0c0-3.5 3-6 5-12z" />
  </Base>
)

export const IconBolt = (p: P) => (
  <Base {...p}>
    <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
  </Base>
)

export const IconTimer = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 13V9M9 2h6M12 5V2" />
  </Base>
)

export const IconChevronLeft = (p: P) => (
  <Base {...p}>
    <path d="m15 5-7 7 7 7" />
  </Base>
)

export const IconChevronRight = (p: P) => (
  <Base {...p}>
    <path d="m9 5 7 7-7 7" />
  </Base>
)

export const IconTrash = (p: P) => (
  <Base {...p}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
  </Base>
)

export const IconPencil = (p: P) => (
  <Base {...p}>
    <path d="M4 20h4L18 10l-4-4L4 16z" />
    <path d="M13.5 6.5 17.5 10.5" />
  </Base>
)

export const IconStar = (p: P) => (
  <Base {...p}>
    <path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6L12 17l-5.4 2.9 1.2-6L3.3 9.4l6.1-.8z" />
  </Base>
)

export const IconTarget = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="12" r="0.6" fill="currentColor" />
  </Base>
)

export const IconDownload = (p: P) => (
  <Base {...p}>
    <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16" />
  </Base>
)

export const IconUpload = (p: P) => (
  <Base {...p}>
    <path d="M12 15V3m0 0L8 7m4-4 4 4M4 21h16" />
  </Base>
)

export const IconCalendar = (p: P) => (
  <Base {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 9h18M8 3v4M16 3v4" />
  </Base>
)

export const IconSparkles = (p: P) => (
  <Base {...p}>
    <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" />
    <path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z" />
  </Base>
)

export const IconCrown = (p: P) => (
  <Base {...p}>
    <path d="M3 7l4 4 5-7 5 7 4-4-2 12H5z" />
  </Base>
)

export const IconSearch = (p: P) => (
  <Base {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Base>
)

export const IconArrowLeft = (p: P) => (
  <Base {...p}>
    <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
  </Base>
)

export const IconHeart = (p: P) => (
  <Base {...p}>
    <path d="M12 20s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 5c-2.5 4.5-9.5 9-9.5 9z" />
  </Base>
)

export const IconApple = (p: P) => (
  <Base {...p}>
    <path d="M12 8c-1.6-1.8-4.2-2-6-.6C3.7 9.2 3.8 13 5.5 16c1 1.7 2.3 4 3.8 4 .9 0 1.4-.5 2.7-.5s1.8.5 2.7.5c1.5 0 2.8-2.3 3.8-4 1.7-3 1.8-6.8-.5-8.6-1.8-1.4-4.4-1.2-6 .6z" />
    <path d="M12 8c0-2 .8-3.4 2.5-4.2" />
  </Base>
)
