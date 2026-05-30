import MaskedAvatars from './MaskedAvatars'
import TextMorph from './TextMorph'
import VengeanceButton from './VengeanceButton'

export default function WalletSecurityCard({
  wallet,
  connectWallet,
  disconnectWallet,
  truncateAddress,
  walletConnecting = false,
  walletStatus = '',
  compact = false,
}) {
  const connected = Boolean(wallet)
  const shortWallet = connected ? truncateAddress(wallet) : 'MetaMask Ready'
  const actionLabel = walletConnecting ? 'Opening...' : connected ? 'Disconnect' : compact ? 'Connect' : 'Connect Wallet'
  const statusText = walletConnecting ? walletStatus || 'Opening MetaMask...' : connected ? `Secured ${shortWallet}` : walletStatus || shortWallet

  return (
    <div className={`wallet-security-card ${compact ? 'wallet-security-card-compact' : ''}`} aria-busy={walletConnecting}>
      <div className="reveal-loader" aria-hidden="true"></div>
      <div className="wallet-security-main">
        <MaskedAvatars wallet={wallet} compact={compact} />
        <div className="min-w-0">
          <div className="font-code-md text-code-md text-secondary-container text-[10px] uppercase tracking-wider">
            Forge Security
          </div>
          {!compact && (
            <div className="font-body-md text-body-md text-on-surface-variant">
              Wallet signature, session token, and marketplace access guard.
            </div>
          )}
          <TextMorph
            text={statusText}
            className="font-code-md text-code-md text-primary-fixed block truncate"
          />
        </div>
      </div>
      <VengeanceButton
        compact={compact}
        icon={connected ? 'logout' : 'verified_user'}
        label={actionLabel}
        onClick={connected ? disconnectWallet : connectWallet}
        disabled={walletConnecting}
      />
    </div>
  )
}
