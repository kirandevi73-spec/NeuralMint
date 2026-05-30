import { Link } from 'react-router-dom'
import MotionAttractEffect from './MotionAttractEffect'
import TextMorph from './TextMorph'

export default function VengeanceButton({
  label,
  icon = 'account_balance_wallet',
  onClick,
  to,
  type = 'button',
  className = '',
  buttonClassName = '',
  compact = false,
  fullWidth = false,
  variant = 'primary',
  disabled = false,
}) {
  const buttonClasses = [
    'vengeance-button',
    compact ? 'vengeance-button-compact' : '',
    fullWidth ? 'vengeance-button-full' : '',
    variant === 'secondary' ? 'vengeance-button-secondary' : '',
    buttonClassName,
  ].filter(Boolean).join(' ')

  const content = (
    <>
      <span className="vengeance-button-scan"></span>
      <span className="material-symbols-outlined text-[18px] icon-fill">{icon}</span>
      <TextMorph text={label} className="font-label-sm text-label-sm" />
    </>
  )

  const wrapperClasses = [
    fullWidth ? 'vengeance-button-wrap-full' : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <MotionAttractEffect className={wrapperClasses} strength={compact ? 7 : 10} scale={compact ? 1.02 : 1.035}>
      {to ? (
        <Link to={to} className={buttonClasses} aria-disabled={disabled ? 'true' : undefined}>
          {content}
        </Link>
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          className={buttonClasses}
        >
          {content}
        </button>
      )}
    </MotionAttractEffect>
  )
}
