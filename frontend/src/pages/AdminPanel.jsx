import { useContext, useState, useEffect } from 'react'
import { WalletContext } from '../App'
import { api } from '../config'
import GsapScrollTrigger from '../components/GsapScrollTrigger'
import MotionTransformer from '../components/MotionTransformer'

const fallbackModels = [
  { name: 'Nexus-7 Vision', id: '#MOD-892A-4C', icon: 'psychology', tier: 'H100 Cluster x4', status: 'Processing', staked: '24,500 NMT', iconColor: 'text-primary', borderColor: 'border-primary/30', bgColor: 'bg-primary-container/20' },
  { name: 'LLaMA-Sync Core', id: '#MOD-11B4-9F', icon: 'translate', tier: 'A100 Single', status: 'Idle', staked: '8,200 NMT', iconColor: 'text-tertiary', borderColor: 'border-tertiary/30', bgColor: 'bg-tertiary-container/20' },
  { name: 'Quantized GPT-J', id: '#MOD-77C2-1E', icon: 'data_object', tier: 'RTX 4090 Pool', status: 'Processing', staked: '15,000 NMT', iconColor: 'text-primary', borderColor: 'border-primary/30', bgColor: 'bg-primary-container/20' },
]
const fallbackLedger = [
  { hash: '0x8f4...b2a1', type: 'Compute Lease', value: '+ 450.00', positive: true },
  { hash: '0x3c2...99df', type: 'Model Upload Fee', value: '- 50.00', positive: false },
  { hash: '0x1a7...e44b', type: 'Compute Lease', value: '+ 1,200.00', positive: true },
  { hash: '0x99b...c112', type: 'Node Reward', value: '+ 85.50', positive: true },
]
const fallbackWallets = [
  { addr: '0x44F...8a9', role: 'Provider', grad: 'from-purple-500 to-cyan-500' },
  { addr: '0x91A...2c3', role: 'Consumer', grad: 'from-emerald-500 to-blue-500' },
  { addr: '0x22B...11f', role: 'Consumer', grad: 'from-orange-500 to-pink-500' },
  { addr: '0x88C...44d', role: 'Provider', grad: 'from-purple-500 to-cyan-500' },
]

export default function AdminPanel() {
  const { token, user } = useContext(WalletContext)
  const [models, setModels] = useState(fallbackModels)
  const [ledger, setLedger] = useState(fallbackLedger)
  const [wallets, setWallets] = useState(fallbackWallets)
  const [removing, setRemoving] = useState(null)

  // Fetch admin stats from backend
  useEffect(() => {
    if (!token) return
    const fetchStats = async () => {
      try {
        const stats = await api.getAdminStats(token)
        if (stats && !stats.error) {
          if (stats.models) setModels(stats.models)
          if (stats.transactions) setLedger(stats.transactions)
          if (stats.wallets) setWallets(stats.wallets)
        }
      } catch (err) {
        console.warn('Admin stats unavailable:', err.message)
      }
    }
    fetchStats()
  }, [token])

  const handleRemoveModel = async (modelId, index) => {
    if (!confirm('Remove this model from the marketplace?')) return
    setRemoving(index)
    try {
      await api.adminRemoveModel(modelId, token)
      setModels(prev => prev.filter((_, i) => i !== index))
    } catch (err) {
      console.warn('Backend removal failed, removing locally:', err.message)
      setModels(prev => prev.filter((_, i) => i !== index))
    }
    setRemoving(null)
  }

  return (
    <div className="flex flex-col gap-md md:gap-lg pb-lg">
      <GsapScrollTrigger y={24}>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-md">
        <div>
          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-2 tracking-tight">System Oversight</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">Real-time monitoring of decentralized AI assets and network activity.</p>
        </div>
        <div className="flex items-center gap-3 bg-surface-container-high px-4 py-2 rounded-full border border-white/5">
          <div className="w-2 h-2 rounded-full bg-secondary-container shadow-[0_0_8px_#00fbfb] animate-pulse"></div>
          <span className="font-code-md text-code-md text-secondary-container text-xs">Network Operational</span>
        </div>
      </div>
      </GsapScrollTrigger>
      <GsapScrollTrigger className="grid grid-cols-1 xl:grid-cols-12 gap-md md:gap-lg" stagger={0.1} y={38}>
        {/* Active Listings */}
        <MotionTransformer className="xl:col-span-12" intensity={0.45} scale={1.005}>
        <div className="xl:col-span-12 glass-panel rounded-xl flex flex-col overflow-hidden" data-scroll-item>
          <div className="p-md border-b border-white/5 flex flex-col sm:flex-row justify-between sm:items-center gap-sm bg-white/[0.02]">
            <h2 className="font-headline-md text-headline-md text-on-surface flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-primary">view_list</span>Active Model Listings
            </h2>
            <span className="font-code-md text-code-md text-on-surface-variant text-xs">Showing {models.length} high-priority nodes</span>
          </div>
          <div className="overflow-x-auto p-sm">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead><tr className="border-b border-white/5 bg-surface-container-low/50">
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 uppercase tracking-wider">Model ID / Name</th>
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 uppercase tracking-wider">Compute Tier</th>
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 uppercase tracking-wider">Network Status</th>
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 uppercase tracking-wider">Staked Vol.</th>
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 uppercase tracking-wider text-right">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-white/5">
                {models.map((m, i) => (
                  <tr key={i} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-md py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded ${m.bgColor} border ${m.borderColor} flex items-center justify-center ${m.iconColor}`}><span className="material-symbols-outlined text-sm">{m.icon}</span></div>
                        <div>
                          <div className="font-body-md text-body-md text-on-surface font-semibold text-sm">{m.name}</div>
                          <div className="font-code-md text-code-md text-on-surface-variant text-[10px]">{m.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-md py-4 font-code-md text-code-md text-on-surface-variant text-xs">{m.tier}</td>
                    <td className="px-md py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full font-label-sm text-label-sm text-[10px] border ${m.status === 'Processing' ? 'bg-secondary-container/10 text-secondary-container border-secondary-container/20' : 'bg-surface-container-highest text-on-surface-variant border-white/10'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${m.status === 'Processing' ? 'bg-secondary-container' : 'bg-outline'}`}></span>{m.status}
                      </span>
                    </td>
                    <td className="px-md py-4 font-code-md text-code-md text-on-surface text-xs">{m.staked}</td>
                    <td className="px-md py-4 text-right">
                      <button
                        onClick={() => handleRemoveModel(m.id, i)}
                        disabled={removing === i}
                        className="font-label-sm text-label-sm px-3 py-1.5 rounded border border-error/50 text-error hover:bg-error/10 hover:border-error transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 flex items-center gap-1 ml-auto disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[14px]">{removing === i ? 'hourglass_top' : 'delete'}</span>
                        {removing === i ? 'Removing...' : 'Remove Model'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </MotionTransformer>
        {/* Ledger */}
        <MotionTransformer className="xl:col-span-7" intensity={0.55} scale={1.008}>
        <div className="xl:col-span-7 glass-panel rounded-xl flex flex-col overflow-hidden" data-scroll-item>
          <div className="p-md border-b border-white/5 flex justify-between items-center gap-sm bg-white/[0.02]">
            <h2 className="font-headline-md text-headline-md text-on-surface flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-secondary-container">swap_horiz</span>Recent Ledger Activity
            </h2>
          </div>
          <div className="overflow-x-auto p-sm">
            <table className="w-full min-w-[520px] text-left border-collapse">
              <thead><tr className="border-b border-white/5 text-xs">
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 font-medium">Tx Hash</th>
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 font-medium">Type</th>
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 font-medium text-right">Value (NMT)</th>
              </tr></thead>
              <tbody className="divide-y divide-white/5 font-code-md text-code-md text-xs">
                {ledger.map((l, i) => (
                  <tr key={i} className="hover:bg-white/[0.02]">
                    <td className="px-md py-3 text-primary/80 hover:text-primary cursor-pointer truncate max-w-[120px]">{l.hash}</td>
                    <td className="px-md py-3 text-on-surface-variant">{l.type}</td>
                    <td className={`px-md py-3 text-right ${l.positive ? 'text-secondary-container' : 'text-on-surface'}`}>{l.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </MotionTransformer>
        {/* Wallets */}
        <MotionTransformer className="xl:col-span-5" intensity={0.55} scale={1.008}>
        <div className="xl:col-span-5 glass-panel rounded-xl flex flex-col overflow-hidden relative" data-scroll-item>
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-container/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="p-md border-b border-white/5 flex justify-between items-center gap-sm bg-white/[0.02] relative z-10">
            <h2 className="font-headline-md text-headline-md text-on-surface flex items-center gap-2 text-lg">
              <span className="material-symbols-outlined text-primary">group</span>Active Wallets
            </h2>
          </div>
          <div className="overflow-x-auto relative z-10 p-sm">
            <table className="w-full min-w-[420px] text-left border-collapse">
              <thead><tr className="border-b border-white/5 text-xs">
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 font-medium">Identity</th>
                <th className="font-label-sm text-label-sm text-on-surface-variant px-md py-3 font-medium">Role</th>
              </tr></thead>
              <tbody className="divide-y divide-white/5 font-code-md text-code-md text-xs">
                {wallets.map((w, i) => (
                  <tr key={i} className="hover:bg-white/[0.02]">
                    <td className="px-md py-3 flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full bg-gradient-to-tr ${w.grad}`}></div>
                      <span className="text-on-surface">{w.addr}</span>
                    </td>
                    <td className={`px-md py-3 ${w.role === 'Provider' ? 'text-primary' : 'text-on-surface-variant'}`}>{w.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </MotionTransformer>
      </GsapScrollTrigger>
    </div>
  )
}
