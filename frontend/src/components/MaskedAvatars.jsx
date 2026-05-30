const palette = [
  'from-secondary-container to-primary-container',
  'from-primary-fixed to-tertiary-container',
  'from-[#41f2a6] to-secondary-container',
]

export default function MaskedAvatars({ wallet, compact = false }) {
  const label = wallet ? wallet.slice(2, 4).toUpperCase() : 'AI'
  const size = compact ? 'w-7 h-7 text-[10px]' : 'w-10 h-10 text-xs'

  return (
    <div className="masked-avatar-stack" aria-label="Protected wallet identities">
      {palette.map((colors, index) => (
        <div
          key={colors}
          className={`${size} masked-avatar bg-gradient-to-br ${colors} ${index > 0 ? '-ml-2' : ''}`}
          style={{ zIndex: palette.length - index }}
        >
          <span>{index === 0 ? label : index === 1 ? '0x' : 'zk'}</span>
        </div>
      ))}
    </div>
  )
}
