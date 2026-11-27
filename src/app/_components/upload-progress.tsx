export default function UploadProgress({
  percent,
  label,
}: {
  percent: number
  label: string
}) {
  const value = Math.max(0, Math.min(100, Math.round(percent)))

  return (
    <div className="mt-3">
      <div className="mb-1 flex items-center justify-between gap-3 text-xs text-stone-300">
        <span className="truncate">{label}</span>
        <span>{value}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-label={label}
        className="h-2 overflow-hidden rounded-full bg-white/10"
      >
        <div className="h-full rounded-full bg-[#7C5CFC] transition-[width] duration-150" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}
