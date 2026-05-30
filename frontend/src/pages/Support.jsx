import GsapScrollTrigger from '../components/GsapScrollTrigger'
import MotionTransformer from '../components/MotionTransformer'
import UnicornScene from '../components/UnicornScene'
import VengeanceButton from '../components/VengeanceButton'

const supportUnicornProject = 'hRFfUymDGOHwtFe7evR2'

const supportCards = [
  {
    icon: 'account_balance_wallet',
    title: 'Wallet Connection',
    text: 'MetaMask prompts, signature requests, wrong network warnings, and wallet session resets.',
    action: 'Check wallet flow',
    to: '/docs',
  },
  {
    icon: 'cloud_upload',
    title: 'Model Upload',
    text: 'Help with model metadata, supported file types, IPFS pinning, and failed deployment states.',
    action: 'Open deployer',
    to: '/upload',
  },
  {
    icon: 'payments',
    title: 'Payments',
    text: 'ETH purchase confirmation, contract verification, transaction history, and creator withdrawals.',
    action: 'View activity',
    to: '/portfolio',
  },
  {
    icon: 'admin_panel_settings',
    title: 'Trust And Review',
    text: 'Report unsafe AI listings, suspicious wallets, incorrect pricing, or malicious model behavior.',
    action: 'Open admin',
    to: '/admin',
  },
]

const statusItems = [
  { label: 'Marketplace API', value: 'Online', icon: 'dns', tone: 'text-secondary-container' },
  { label: 'IPFS Pinning', value: 'Healthy', icon: 'cloud_done', tone: 'text-secondary-container' },
  { label: 'Smart Contract RPC', value: 'Local/Testnet', icon: 'hub', tone: 'text-primary' },
  { label: 'AI Inference Queue', value: 'Ready', icon: 'memory', tone: 'text-tertiary' },
]

const faqs = [
  {
    q: 'Why does Connect Wallet ask again?',
    a: 'The app resets account permission before requesting MetaMask access so each click can show the wallet approval flow again.',
  },
  {
    q: 'Can I upload a real model?',
    a: 'Yes. The upload flow sends model files to the backend storage route, pins with Pinata/IPFS when credentials exist, and can mirror files to S3.',
  },
  {
    q: 'Where are purchases verified?',
    a: 'Purchases are verified through the smart contract and then mirrored in the backend transaction records for dashboard reporting.',
  },
]

export default function Support() {
  return (
    <div className="flex flex-col gap-md md:gap-lg pb-lg">
      <GsapScrollTrigger y={24}>
        <section className="glass-panel rounded-xl p-md md:p-lg overflow-hidden">
          <UnicornScene
            projectId={supportUnicornProject}
            className="support-unicorn-bg"
            ariaLabel="Animated support network background"
          />
          <div className="relative z-10 grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-md md:gap-lg items-center">
            <div>
              <span className="font-code-md text-code-md text-secondary-container uppercase tracking-widest">Support Console</span>
              <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mt-sm mb-sm">
                Resolve wallet, model, payment, and security issues.
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl">
                Use this support page as the operating hub for decentralized AI marketplace issues across MetaMask, IPFS, smart contracts, and backend inference.
              </p>
            </div>
            <div className="glass-stat rounded-xl p-md">
              <div className="flex items-center gap-sm mb-sm">
                <span className="w-3 h-3 rounded-full bg-secondary-container shadow-[0_0_12px_rgba(0,251,251,0.9)]"></span>
                <span className="font-code-md text-code-md text-secondary-container">Network Operational</span>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Response target: under 15 minutes for wallet and payment blockers.
              </p>
            </div>
          </div>
        </section>
      </GsapScrollTrigger>

      <GsapScrollTrigger className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-md md:gap-lg" stagger={0.08} y={34}>
        {supportCards.map((card) => (
          <MotionTransformer key={card.title} className="h-full" intensity={0.55}>
            <article className="glass-panel rounded-xl p-md h-full flex flex-col gap-sm group" data-scroll-item>
              <div className="w-12 h-12 rounded-lg bg-primary-container/15 border border-primary-container/30 text-primary-fixed flex items-center justify-center group-hover:text-secondary-container transition-colors">
                <span className="material-symbols-outlined">{card.icon}</span>
              </div>
              <h2 className="font-headline-md text-headline-md text-on-surface">{card.title}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant flex-1">{card.text}</p>
              <VengeanceButton
                to={card.to}
                label={card.action}
                icon={card.icon}
                compact
                variant="secondary"
              />
            </article>
          </MotionTransformer>
        ))}
      </GsapScrollTrigger>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-md md:gap-lg">
        <GsapScrollTrigger className="xl:col-span-5" y={28}>
          <section className="glass-panel rounded-xl p-md md:p-lg h-full">
            <div className="flex items-center gap-sm mb-md">
              <span className="material-symbols-outlined text-secondary-container">monitor_heart</span>
              <h2 className="font-headline-md text-headline-md text-on-surface">Service Status</h2>
            </div>
            <div className="flex flex-col gap-sm">
              {statusItems.map((item) => (
                <div key={item.label} className="glass-stat rounded-lg p-sm flex items-center justify-between gap-sm">
                  <div className="flex items-center gap-sm min-w-0">
                    <span className={`material-symbols-outlined ${item.tone}`}>{item.icon}</span>
                    <span className="font-body-md text-body-md text-on-surface truncate">{item.label}</span>
                  </div>
                  <span className={`font-code-md text-code-md ${item.tone} shrink-0`}>{item.value}</span>
                </div>
              ))}
            </div>
          </section>
        </GsapScrollTrigger>

        <GsapScrollTrigger className="xl:col-span-7" y={32}>
          <section className="glass-panel rounded-xl p-md md:p-lg h-full">
            <div className="flex items-center gap-sm mb-md">
              <span className="material-symbols-outlined text-primary">quiz</span>
              <h2 className="font-headline-md text-headline-md text-on-surface">Quick Answers</h2>
            </div>
            <div className="grid grid-cols-1 gap-sm">
              {faqs.map((faq) => (
                <article key={faq.q} className="rounded-lg border border-white/10 bg-white/[0.035] p-md backdrop-blur-md">
                  <h3 className="font-headline-md text-lg text-on-surface mb-xs">{faq.q}</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">{faq.a}</p>
                </article>
              ))}
            </div>
          </section>
        </GsapScrollTrigger>
      </div>
    </div>
  )
}
