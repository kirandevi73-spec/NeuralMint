import { useContext } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { WalletContext } from '../App'
import MorphingNeuralMark from './MorphingNeuralMark'
import WalletSecurityCard from './WalletSecurityCard'

export default function TopAppBar() {
  const { wallet, walletConnecting, walletStatus, connectWallet, disconnectWallet, truncateAddress } = useContext(WalletContext)
  const location = useLocation()

  const navLinks = [
    { label: 'Marketplace', path: '/marketplace' },
    { label: 'Upload', path: '/upload' },
    { label: 'Portfolio', path: '/portfolio' },
    { label: 'Admin', path: '/admin' },
    { label: 'Docs', path: '/docs' },
    { label: 'Support', path: '/support' },
  ]

  return (
    <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center gap-2 px-margin-mobile md:px-margin-desktop h-16 bg-surface/10 dark:bg-surface-container-low/10 backdrop-blur-xl border-b border-white/10 shadow-[0_0_20px_rgba(138,43,226,0.15)]">
      {/* Brand */}
      <div className="flex items-center gap-sm min-w-0">
        <Link to="/" className="flex items-center gap-sm min-w-0">
          <MorphingNeuralMark className="w-9 h-9" compact />
          <span className="text-headline-md font-display-lg font-bold tracking-tighter text-primary dark:text-primary-fixed truncate">NEURALMINT</span>
        </Link>
      </div>

      {/* Navigation (Desktop) */}
      <div className="hidden md:flex items-center gap-1 lg:gap-2 h-full">
        {navLinks.map(link => {
          const isActive = location.pathname === link.path || (link.path === '/marketplace' && location.pathname.startsWith('/model/'))
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`h-full flex items-center px-2 lg:px-2.5 transition-all duration-300 ${
                isActive
                  ? 'text-secondary dark:text-secondary-fixed border-b-2 border-secondary-container pt-1'
                  : 'text-on-surface-variant dark:text-on-surface-variant hover:text-primary hover:bg-white/5'
              }`}
            >
              <span className="font-label-sm text-label-sm">{link.label}</span>
            </Link>
          )
        })}
      </div>

      {/* Trailing Actions */}
      <div className="flex items-center gap-1 md:gap-md shrink-0">
        <div className="hidden xl:block">
          <WalletSecurityCard
            wallet={wallet}
            connectWallet={connectWallet}
            disconnectWallet={disconnectWallet}
            truncateAddress={truncateAddress}
            walletConnecting={walletConnecting}
            walletStatus={walletStatus}
            compact
          />
        </div>
        <div className="flex items-center gap-xs">
          <button aria-label="Wallet" disabled={walletConnecting} onClick={wallet ? disconnectWallet : connectWallet} className="p-2 text-on-surface-variant hover:text-primary transition-colors rounded-full hover:bg-white/5 disabled:opacity-50">
            <span className="material-symbols-outlined">account_balance_wallet</span>
          </button>
          <button aria-label="Settings" className="p-2 text-on-surface-variant hover:text-primary transition-colors rounded-full hover:bg-white/5">
            <span className="material-symbols-outlined">settings</span>
          </button>
        </div>
      </div>
    </header>
  )
}
