import GsapScrollTrigger from '../components/GsapScrollTrigger'
import MotionTransformer from '../components/MotionTransformer'
import UnicornScene from '../components/UnicornScene'
import VengeanceButton from '../components/VengeanceButton'

const infrastructureUnicornProject = 'hRFfUymDGOHwtFe7evR2'

const docSections = [
  {
    icon: 'account_balance_wallet',
    title: 'Wallet Authentication',
    text: 'Connect MetaMask, sign the nonce challenge, and create a wallet-bound session for model buyers, creators, and admins.',
    chips: ['MetaMask', 'JWT', 'Wallet nonce'],
  },
  {
    icon: 'deployed_code',
    title: 'Model Deployment',
    text: 'Package model metadata, price, category, and binary references before registering the listing in the marketplace.',
    chips: ['ONNX', 'PyTorch', 'TensorFlow'],
  },
  {
    icon: 'hub',
    title: 'Smart Contracts',
    text: 'Register models, process purchases, verify ownership, and route creator withdrawals through automated blockchain logic.',
    chips: ['Solidity', 'Hardhat', 'OpenZeppelin'],
  },
  {
    icon: 'cloud_upload',
    title: 'IPFS Storage',
    text: 'Pin model weights to IPFS through Pinata and mirror large files to S3 for resilient cloud delivery.',
    chips: ['IPFS', 'Pinata', 'AWS S3'],
  },
  {
    icon: 'terminal',
    title: 'AI Inference API',
    text: 'Forward paid requests to the backend AI engine, execute the selected model, and return predictions to the buyer.',
    chips: ['Node.js', 'FastAPI', 'Scikit-learn'],
  },
  {
    icon: 'shield',
    title: 'Security Controls',
    text: 'Use reentrancy guards, access control, model scanning, encrypted metadata, and audit trails for safer deployments.',
    chips: ['Access control', 'AES', 'Monitoring'],
  },
]

const workflow = [
  'Developer uploads AI model metadata and weights.',
  'Model files are pinned to IPFS and optionally mirrored to S3.',
  'Smart contract registers model ownership and price.',
  'Buyer connects wallet and purchases access with ETH or ERC-20 tokens.',
  'Backend verifies payment, runs inference, and returns the result.',
]

const endpoints = [
  { method: 'GET', route: '/api/models', purpose: 'Fetch marketplace listings and category filters.' },
  { method: 'POST', route: '/api/storage/model', purpose: 'Pin uploaded model files to IPFS and/or S3.' },
  { method: 'POST', route: '/api/models/register', purpose: 'Register a new AI model after wallet authentication.' },
  { method: 'GET', route: '/api/transactions', purpose: 'Read buyer and creator payment activity.' },
  { method: 'POST', route: '/api/auth/wallet', purpose: 'Verify signed wallet nonce and issue a session token.' },
  { method: 'GET', route: '/api/admin/stats', purpose: 'Read admin dashboard models, wallets, and recent transactions.' },
]

export default function Docs() {
  return (
    <div className="flex flex-col gap-md md:gap-lg pb-lg">
      <GsapScrollTrigger y={24}>
        <section className="glass-panel rounded-xl p-md md:p-lg overflow-hidden">
          <UnicornScene
            projectId={infrastructureUnicornProject}
            className="docs-unicorn-bg"
            ariaLabel="Animated decentralized infrastructure background"
          />
          <div className="relative z-10 flex flex-col xl:flex-row justify-between gap-md md:gap-lg">
            <div className="max-w-3xl">
              <span className="font-code-md text-code-md text-secondary-container uppercase tracking-widest">Protocol Documentation</span>
              <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mt-sm mb-sm">
                Build, list, and monetize AI models on NeuralMint.
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                These docs map the project architecture from wallet login to IPFS storage, smart contract purchase flow, AI inference, and admin review.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-1 gap-sm min-w-0 xl:min-w-[220px]">
              {[
                { label: 'Contracts', value: 'ERC-20' },
                { label: 'Storage', value: 'IPFS/S3' },
                { label: 'Payments', value: 'ETH + Token' },
              ].map((item) => (
                <div key={item.label} className="glass-stat rounded-lg p-sm">
                  <span className="block font-code-md text-code-md text-secondary-container">{item.value}</span>
                  <span className="block font-label-sm text-label-sm text-on-surface-variant mt-1">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </GsapScrollTrigger>

      <GsapScrollTrigger className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md md:gap-lg" stagger={0.08} y={34}>
        {docSections.map((section) => (
          <MotionTransformer key={section.title} className="h-full" intensity={0.55}>
            <article className="glass-panel rounded-xl p-md h-full flex flex-col gap-sm" data-scroll-item>
              <div className="w-12 h-12 rounded-lg bg-secondary-container/10 border border-secondary-container/20 flex items-center justify-center text-secondary-container">
                <span className="material-symbols-outlined">{section.icon}</span>
              </div>
              <h2 className="font-headline-md text-headline-md text-on-surface">{section.title}</h2>
              <p className="font-body-md text-body-md text-on-surface-variant flex-1">{section.text}</p>
              <div className="flex flex-wrap gap-2 pt-sm">
                {section.chips.map((chip) => (
                  <span key={chip} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-label-sm text-label-sm text-on-surface-variant">
                    {chip}
                  </span>
                ))}
              </div>
            </article>
          </MotionTransformer>
        ))}
      </GsapScrollTrigger>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-md md:gap-lg">
        <GsapScrollTrigger className="xl:col-span-5" y={28}>
          <section className="glass-panel rounded-xl p-md md:p-lg h-full">
            <div className="flex items-center gap-sm mb-md">
              <span className="material-symbols-outlined text-primary">route</span>
              <h2 className="font-headline-md text-headline-md text-on-surface">System Workflow</h2>
            </div>
            <ol className="flex flex-col gap-sm">
              {workflow.map((step, index) => (
                <li key={step} className="flex gap-sm">
                  <span className="w-8 h-8 shrink-0 rounded-full bg-primary-container/20 border border-primary-container/40 text-primary-fixed flex items-center justify-center font-code-md text-code-md">
                    {index + 1}
                  </span>
                  <span className="font-body-md text-body-md text-on-surface-variant pt-1">{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </GsapScrollTrigger>

        <GsapScrollTrigger className="xl:col-span-7" y={32}>
          <section className="glass-panel rounded-xl overflow-hidden h-full">
            <div className="p-md md:p-lg border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-sm">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface">Backend API Map</h2>
                <p className="font-body-md text-body-md text-on-surface-variant mt-1">Core endpoints expected by the marketplace modules.</p>
              </div>
              <VengeanceButton
                to="/support"
                label="Need Help"
                icon="contact_support"
                compact
                variant="secondary"
              />
            </div>
            <div className="overflow-x-auto p-sm">
              <table className="w-full min-w-[620px] text-left">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-md py-sm font-label-sm text-label-sm text-on-surface-variant uppercase">Method</th>
                    <th className="px-md py-sm font-label-sm text-label-sm text-on-surface-variant uppercase">Route</th>
                    <th className="px-md py-sm font-label-sm text-label-sm text-on-surface-variant uppercase">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {endpoints.map((endpoint) => (
                    <tr key={`${endpoint.method}-${endpoint.route}`} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-md py-sm font-code-md text-code-md text-secondary-container">{endpoint.method}</td>
                      <td className="px-md py-sm font-code-md text-code-md text-primary-fixed">{endpoint.route}</td>
                      <td className="px-md py-sm font-body-md text-body-md text-on-surface-variant">{endpoint.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </GsapScrollTrigger>
      </div>
    </div>
  )
}
