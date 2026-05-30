import { Link, useLocation } from 'react-router-dom'
import { useContext, useEffect, useRef } from 'react'
import { WalletContext } from '../App'
import VengeanceButton from './VengeanceButton'

const mainNav = [
  { icon: 'grid_view', label: 'Models', path: '/marketplace' },
  { icon: 'swap_horiz', label: 'Transactions', path: '/portfolio' },
  { icon: 'cloud_upload', label: 'Deployments', path: '/upload' },
  { icon: 'shield', label: 'Security', path: '/admin' },
]

const footerNav = [
  { icon: 'description', label: 'Docs', path: '/docs' },
  { icon: 'contact_support', label: 'Support', path: '/support' },
]

export default function SideNavBar() {
  const location = useLocation()
  const { wallet, truncateAddress } = useContext(WalletContext)
  const mobileNavRef = useRef(null)

  const isActive = (path) => location.pathname === path || (path === '/marketplace' && location.pathname.startsWith('/model/'))
  const mobileNav = [
    mainNav[0],
    mainNav[1],
    { ...mainNav[2], label: 'Upload' },
    mainNav[3],
    ...footerNav,
  ]

  useEffect(() => {
    const activeLink = mobileNavRef.current?.querySelector('[aria-current="page"]')
    activeLink?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [location.pathname])

  return (
    <>
    <aside className="dashboard-aside fixed left-0 top-16 bottom-0 z-40 hidden lg:flex flex-col pt-md w-64">
      {/* Header Section */}
      <div className="px-6 pb-6 border-b border-white/5 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-container to-secondary-container p-[1px]">
            <div className="w-full h-full rounded-full bg-surface-container-low flex items-center justify-center">
              <span className="material-symbols-outlined text-secondary-container text-sm">person</span>
            </div>
          </div>
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface text-sm">Neural Node</h2>
            <p className="font-code-md text-code-md text-on-surface-variant text-xs opacity-70">
              {wallet ? truncateAddress(wallet) : '0x71C...4e1'}
            </p>
          </div>
        </div>
        <VengeanceButton
          to="/upload"
          icon="add"
          label="New Listing"
          compact
          fullWidth
        />
      </div>

      {/* Navigation Tabs */}
      <nav className="flex-1 flex flex-col gap-1 px-2">
        {mainNav.map(item => (
          <Link
            key={item.label}
            to={item.path}
            className={`sidebar-link px-4 py-3 flex items-center gap-3 transition-all duration-150 active:scale-[0.98] ${
              isActive(item.path)
                ? 'is-active text-secondary-container border-l-4 border-secondary-container'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined" style={isActive(item.path) ? { fontVariationSettings: "'FILL' 1" } : {}}>{item.icon}</span>
            <span className="font-code-md text-code-md">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Footer Tabs */}
      <div className="mt-auto px-2 pb-6 border-t border-white/5 pt-4">
        {footerNav.map(item => (
          <Link
            key={item.label}
            to={item.path}
            className={`sidebar-link px-4 py-2 flex items-center gap-3 transition-all ${
              isActive(item.path)
                ? 'is-active text-secondary-container border-l-4 border-secondary-container'
                : 'text-on-surface-variant hover:text-on-surface opacity-80 hover:opacity-100'
            }`}
          >
            <span className="material-symbols-outlined text-sm" style={isActive(item.path) ? { fontVariationSettings: "'FILL' 1" } : {}}>{item.icon}</span>
            <span className="font-label-sm text-label-sm">{item.label}</span>
          </Link>
        ))}
      </div>
    </aside>

    <nav className="mobile-glass-nav lg:hidden" aria-label="Mobile dashboard navigation">
      <div className="mobile-glass-nav-scroll" ref={mobileNavRef}>
        {mobileNav.map(item => (
          <Link
            key={item.label}
            to={item.path}
            className={`mobile-nav-item ${isActive(item.path) ? 'is-active' : ''}`}
            aria-current={isActive(item.path) ? 'page' : undefined}
          >
            <span className="material-symbols-outlined" style={isActive(item.path) ? { fontVariationSettings: "'FILL' 1" } : {}}>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
    </>
  )
}
