import { Link } from 'react-router-dom'
import { useContext } from 'react'
import { WalletContext } from '../App'
import MorphingNeuralMark from '../components/MorphingNeuralMark'
import WalletSecurityCard from '../components/WalletSecurityCard'

export default function Welcome() {
  const { wallet, walletConnecting, walletStatus, connectWallet, disconnectWallet, truncateAddress } = useContext(WalletContext)

  return (
    <div className="landing-page bg-background text-on-surface font-body-md min-h-screen flex flex-col antialiased selection:bg-secondary-container selection:text-on-secondary-container relative">
      {/* Ambient Background Glows */}
      <div className="fixed top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary-container/20 blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-secondary-container/10 blur-[120px] pointer-events-none z-0"></div>
      <div className="landing-neural-model-bg" aria-hidden="true">
        <picture>
          <source srcSet="/assets/neural-brain-3d-bg.webp" type="image/webp" />
          <img
            src="/assets/neural-brain-3d-bg.png"
            alt=""
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>

      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center gap-2 px-margin-mobile md:px-margin-desktop h-16 bg-surface/10 dark:bg-surface-container-low/10 backdrop-blur-xl border-b border-white/10 shadow-[0_0_20px_rgba(138,43,226,0.15)]">
        <div className="flex items-center gap-sm min-w-0">
          <MorphingNeuralMark className="w-9 h-9" compact />
          <span className="text-headline-md font-display-lg font-bold tracking-tighter text-primary dark:text-primary-fixed truncate">NEURALMINT</span>
        </div>
        <nav className="hidden md:flex items-center gap-2">
          <Link className="font-label-sm text-label-sm text-secondary dark:text-secondary-fixed border-b-2 border-secondary-container pb-1 hover:bg-white/5 transition-all duration-300" to="/marketplace">Marketplace</Link>
          <Link className="font-label-sm text-label-sm text-on-surface-variant dark:text-on-surface-variant hover:text-primary hover:bg-white/5 transition-all duration-300 px-2 py-1 rounded" to="/upload">Upload</Link>
          <Link className="font-label-sm text-label-sm text-on-surface-variant dark:text-on-surface-variant hover:text-primary hover:bg-white/5 transition-all duration-300 px-2 py-1 rounded" to="/portfolio">Portfolio</Link>
          <Link className="font-label-sm text-label-sm text-on-surface-variant dark:text-on-surface-variant hover:text-primary hover:bg-white/5 transition-all duration-300 px-2 py-1 rounded" to="/admin">Admin</Link>
        </nav>
        <div className="flex items-center gap-1 md:gap-4 shrink-0">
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
          <div className="flex items-center gap-2 text-primary dark:text-primary-fixed">
            <button aria-label="Wallet" disabled={walletConnecting} onClick={wallet ? disconnectWallet : connectWallet} className="p-2 rounded-full hover:bg-white/5 transition-all duration-300 disabled:opacity-50">
              <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
            </button>
            <button aria-label="Settings" className="p-2 rounded-full hover:bg-white/5 transition-all duration-300">
              <span className="material-symbols-outlined text-[20px]">settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Canvas */}
      <main className="flex-grow pt-24 pb-16 z-10 flex flex-col items-center">
        {/* Hero Section */}
        <section className="w-full max-w-5xl mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-20 flex flex-col items-center text-center relative">
          <div className="glass-panel rounded-full p-4 mb-5">
            <MorphingNeuralMark className="w-24 h-24" />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary-container/10 border border-secondary-container/30 mb-5 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse"></span>
            <span className="font-code-md text-label-sm text-secondary-container uppercase tracking-widest">Protocol Active</span>
          </div>

          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface max-w-4xl leading-tight mb-6">
            The Future of AI is <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary-container">Decentralized</span>
          </h1>

          <p className="landing-copy-box font-body-lg text-body-lg text-on-surface-variant max-w-2xl mb-7">
            Deploy, scale, and monetize autonomous neural networks across a permissionless cryptographic layer. The marketplace for the next generation of machine intelligence.
          </p>

          <WalletSecurityCard
            wallet={wallet}
            connectWallet={connectWallet}
            disconnectWallet={disconnectWallet}
            truncateAddress={truncateAddress}
            walletConnecting={walletConnecting}
            walletStatus={walletStatus}
          />
        </section>

        {/* Features Bento Grid */}
        <section className="w-full max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-4 auto-rows-auto md:auto-rows-[minmax(240px,_auto)]">
            {/* Feature 1: Blockchain (Large) */}
            <div className="md:col-span-2 md:row-span-1 group relative rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.08)] backdrop-blur-[12px] p-6 flex flex-col justify-end overflow-hidden hover:bg-[rgba(255,255,255,0.04)] transition-colors duration-500 box-3d">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary-container/10 rounded-full blur-[60px] group-hover:bg-primary-container/20 transition-all duration-500"></div>
              <div className="mb-auto pb-5">
                <div className="w-12 h-12 rounded-lg bg-surface-container-high border border-white/10 flex items-center justify-center mb-4 shadow-inner">
                  <span className="material-symbols-outlined text-primary text-[28px]">link</span>
                </div>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Immutable Blockchain</h3>
              <p className="landing-feature-copy font-body-md text-body-md text-on-surface-variant">
                Every model weights update and API request is verified and secured on-chain, ensuring tamper-proof intelligence and auditable execution paths.
              </p>
            </div>

            {/* Feature 2: Smart Contracts */}
            <div className="md:col-span-1 md:row-span-1 group relative rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.08)] backdrop-blur-[12px] p-6 flex flex-col justify-end overflow-hidden hover:bg-[rgba(255,255,255,0.04)] transition-colors duration-500 box-3d">
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-secondary-container/10 rounded-full blur-[50px] group-hover:bg-secondary-container/20 transition-all duration-500"></div>
              <div className="mb-auto pb-5">
                <div className="w-12 h-12 rounded-lg bg-surface-container-high border border-white/10 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-secondary-container text-[28px]">contract</span>
                </div>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Smart Contracts</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Automated, trustless agreements dictate access rights, usage limits, and revenue sharing for AI model creators.
              </p>
            </div>

            {/* Feature 3: IPFS */}
            <div className="md:col-span-1 md:row-span-1 group relative rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.08)] backdrop-blur-[12px] p-6 flex flex-col justify-end overflow-hidden hover:bg-[rgba(255,255,255,0.04)] transition-colors duration-500 box-3d">
              <div className="mb-auto pb-5">
                <div className="w-12 h-12 rounded-lg bg-surface-container-high border border-white/10 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-outline text-[28px] group-hover:text-primary transition-colors">cloud_upload</span>
                </div>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-2">IPFS Storage</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Decentralized model hosting utilizing InterPlanetary File System protocols to eliminate single points of failure.
              </p>
            </div>

            {/* Feature 4: ETH Payments (Wide) */}
            <div className="md:col-span-2 md:row-span-1 group relative rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.08)] backdrop-blur-[12px] p-6 flex flex-col md:flex-row items-start md:items-end justify-between overflow-hidden hover:bg-[rgba(255,255,255,0.04)] transition-colors duration-500 box-3d">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-r from-primary-container/5 to-secondary-container/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
              <div className="flex-1 pr-6 z-10">
                <div className="w-12 h-12 rounded-lg bg-surface-container-high border border-white/10 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-primary-fixed-dim text-[28px]">payments</span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Native ETH Payments</h3>
                <p className="landing-feature-copy font-body-md text-body-md text-on-surface-variant">
                  Seamless integration with the Ethereum network. Pay for inference queries or earn yields instantly in ETH without intermediary processing delays.
                </p>
              </div>
              <div className="mt-5 md:mt-0 z-10">
                <div className="font-code-md text-label-sm px-4 py-2 bg-surface-container-lowest/50 border border-white/5 rounded backdrop-blur-sm text-secondary-container">
                  Network Fee: ~0.001 Gwei
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-md px-margin-mobile md:px-margin-desktop flex flex-col md:flex-row justify-between items-center gap-sm bg-surface-container-lowest/80 dark:bg-surface-container-lowest/80 backdrop-blur-xl border-t border-white/5 z-10 relative">
        <div className="text-on-surface-variant dark:text-on-surface-variant font-body-md text-body-md">
          (c) 2024 NEURALMINT DECENTRALIZED PROTOCOL
        </div>
        <nav className="flex flex-wrap justify-center gap-4 md:gap-5">
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-white hover:text-primary transition-colors" href="#">Whitepaper</a>
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-white hover:text-primary transition-colors" href="#">IPFS Gateway</a>
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-white hover:text-primary transition-colors" href="#">Etherscan</a>
          <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-white hover:text-primary transition-colors" href="#">Governance</a>
        </nav>
        <div className="hidden md:block">
          <span className="text-label-sm font-code-md text-secondary">NEURALMINT</span>
        </div>
      </footer>
    </div>
  )
}
