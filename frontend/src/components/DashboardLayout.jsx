import { Link } from 'react-router-dom'
import TopAppBar from './Navbar'
import SideNavBar from './Sidebar'
import SplineBackground from './SplineBackground'

export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard-shell bg-background text-on-surface font-body-md text-body-md overflow-x-hidden min-h-screen">
      <SplineBackground />
      <div className="ambient-glow"></div>
      <TopAppBar />
      <div className="flex pt-16 min-w-0">
        <SideNavBar />
        <main className="dashboard-content flex-1 min-w-0 w-full lg:ml-64 px-margin-mobile md:px-margin-desktop py-lg min-h-screen flex flex-col">
          {children}
          <footer className="w-full py-lg px-margin-mobile md:px-margin-desktop flex flex-col md:flex-row justify-between items-center gap-sm bg-surface-container-lowest dark:bg-surface-container-lowest border-t border-white/5 mt-auto glass-panel border-x-0 border-b-0 rounded-t-xl text-center md:text-left">
            <div className="text-label-sm font-code-md text-secondary tracking-widest uppercase">
              NEURALMINT
            </div>
            <div className="flex flex-wrap justify-center gap-4 md:gap-6">
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-white hover:text-primary transition-colors" to="/docs">Whitepaper</Link>
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-white hover:text-primary transition-colors" to="/docs">IPFS Gateway</Link>
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-white hover:text-primary transition-colors" to="/docs">Etherscan</Link>
              <Link className="font-label-sm text-label-sm text-on-surface-variant hover:text-white hover:text-primary transition-colors" to="/support">Support</Link>
            </div>
            <div className="font-body-md text-body-md text-on-surface-variant dark:text-on-surface-variant text-sm opacity-60 max-w-full break-words">
              (c) 2024 NEURALMINT DECENTRALIZED PROTOCOL
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}
