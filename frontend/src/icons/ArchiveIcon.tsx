interface ArchiveIconProps {
    className?: string
}

export function ArchiveIcon({
    className,
}: ArchiveIconProps) {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect
                x="3"
                y="3"
                width="18"
                height="5"
                rx="1"
            />

            <path d="M5 8v12h14V8" />
            <path d="M10 12h4" />
        </svg>
    )
}