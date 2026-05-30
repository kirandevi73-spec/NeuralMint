import { Link } from 'react-router-dom'
import { useContext, useState, useEffect } from 'react'
import { WalletContext } from '../App'
import { api } from '../config'
import GsapScrollTrigger from '../components/GsapScrollTrigger'
import MotionTransformer from '../components/MotionTransformer'
import VengeanceButton from '../components/VengeanceButton'

const fallbackModels = [
  { name: 'GPT-NeoX Optimized', type: 'NLP', version: 'v1.2.4', status: 'Active', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDkEU3y8DJ1KQ6TrsK9diA6Fp9aRTeawEWK_uAua0UWpo4hxOdGoLJ84HNnTgSFcychbN_VQOxHpObTra9EJe2b81K-pNFTcS5ZwhMlpz4iEGcV-iP-wtLhhfYXA0TW_A4S7xqJKBh26sMP9lERepiAC-O8cRDQkq8WxUxixwm34yvjNf43bAqp6F5JrZiVvl2OgVjUfY_H_xVS1bxMnfp_1hcHI6nqb78SOfF0OmYcpklpIyBrUvHe1Y2HYCeiIhjFLhXMg_ZEVYBL' },
  { name: 'Vision-X ResNet', type: 'Image Classification', version: 'v2.0.1', status: 'Idle', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDgiyrb5wZLYzktHDixAZUt09qi4KUmrB0rjIJmoj6wtWF3x9ulRF2LaoMQ0ur2oqE5Rs5zwZvlmH9g-Z2G4-ROBnDPy12leyJk3GSWDrY1c3uwlCJKk8neqb-uw0OhgZXf8nqi13skf0c_6ApoDQ7atmuFk52X5aUzeqJe-xUGIklrW4ePMxf3NPMiUWdaSYVu8fZAt0r953m_oGDX2baqQcfJCWr4I6RYzm1jv2KNQHfq0Dv5qrUHtmyglgSYdBHS3WfgqIQNnqjN' },
]
const fallbackTxs = [
  { date: '2024-05-12 14:32', hash: '0x8fB...9A2c', amount: '1.25', status: 'Successful' },
  { date: '2024-05-10 09:15', hash: '0x3eD...1b7F', amount: '0.50', status: 'Successful' },
  { date: '2024-05-08 18:45', hash: '0x1aC...5d8E', amount: '3.10', status: 'Pending' },
  { date: '2024-05-01 11:20', hash: '0x9bB...4c2A', amount: '0.85', status: 'Successful' },
]

export default function Portfolio() {
  const { wallet, token, balance } = useContext(WalletContext)
  const [myModels, setMyModels] = useState(fallbackModels)
  const [txs, setTxs] = useState(fallbackTxs)
  const [loading, setLoading] = useState(false)

  // Fetch user's data from backend when token is available
  useEffect(() => {
    if (!token) return
    const fetchData = async () => {
      setLoading(true)
      try {
        const transactions = await api.getTransactions(token)
        if (Array.isArray(transactions) && transactions.length > 0) {
          setTxs(transactions.map(t => ({
            date: new Date(t.createdAt).toLocaleString(),
            hash: t.txHash || `0x${t._id?.slice(0, 8)}`,
            amount: t.amount || '0',
            status: t.status || 'Successful',
          })))
        }
      } catch (err) {
        console.warn('Backend transactions unavailable:', err.message)
      }
      setLoading(false)
    }
    fetchData()
  }, [token])

  return (
    <div className="flex flex-col gap-md md:gap-lg pb-lg">
      <header>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-sm min-w-0">
          <div>
            <h2 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-xs">Dashboard</h2>
            <p className="text-on-surface-variant">Manage your AI assets and review network transactions.</p>
          </div>
          {wallet && (
            <div className="flex flex-wrap items-center gap-3 glass-panel px-4 py-2 rounded-xl sm:rounded-full">
              <span className="font-code-md text-code-md text-primary text-xs">{wallet.slice(0, 6)}...{wallet.slice(-4)}</span>
              <span className="text-on-surface-variant">|</span>
              <span className="font-code-md text-code-md text-secondary-container text-xs">{balance} ETH</span>
            </div>
          )}
        </div>
      </header>

      {/* Stats Overview */}
      <GsapScrollTrigger className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-md md:gap-lg" stagger={0.08} y={32}>
        {[
          { label: 'Models Deployed', value: myModels.length, icon: 'deployed_code', color: 'text-primary' },
          { label: 'Total Revenue', value: '5.70 ETH', icon: 'account_balance', color: 'text-secondary-container' },
          { label: 'Active Nodes', value: '1,204', icon: 'hub', color: 'text-tertiary' },
          { label: 'Network Uptime', value: '99.97%', icon: 'speed', color: 'text-secondary' },
        ].map((s, i) => (
          <MotionTransformer key={i} className="h-full" intensity={0.7}>
          <div key={i} className="glass-panel rounded-xl p-5 flex flex-col gap-xs min-h-[132px]" data-scroll-item>
            <span className={`material-symbols-outlined ${s.color}`}>{s.icon}</span>
            <span className="font-code-md text-code-md text-on-surface text-lg font-bold">{s.value}</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant text-xs">{s.label}</span>
          </div>
          </MotionTransformer>
        ))}
      </GsapScrollTrigger>

      <GsapScrollTrigger>
      <section>
        <div className="flex justify-between items-end mb-md">
          <h3 className="font-headline-md text-headline-md text-primary-fixed-dim">My Models</h3>
          <a className="text-secondary-container font-label-sm text-label-sm hover:underline" href="#">View All</a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md md:gap-lg">
          {myModels.map((m, i) => (
            <MotionTransformer key={i} className="h-full" intensity={0.8}>
            <div key={i} className="glass-panel rounded-xl p-md flex flex-col gap-sm relative overflow-hidden group" data-scroll-item>
              <div className="absolute inset-0 bg-gradient-to-br from-primary-container/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="w-full h-32 rounded-lg bg-surface-container-high overflow-hidden relative">
                <img alt={m.name} className="w-full h-full object-cover" src={m.img} />
                <div className={`absolute top-2 right-2 px-2 py-1 rounded-full font-label-sm text-label-sm flex items-center gap-1 backdrop-blur-md ${m.status === 'Active' ? 'bg-secondary-container/20 text-secondary-container' : 'bg-surface-container-highest/80 text-on-surface-variant'}`}>
                  <span className={`w-2 h-2 rounded-full ${m.status === 'Active' ? 'bg-secondary-container animate-pulse' : 'bg-outline'}`}></span> {m.status}
                </div>
              </div>
              <h4 className="font-headline-md text-lg text-on-surface">{m.name}</h4>
              <p className="font-code-md text-code-md text-on-surface-variant flex-1">{m.type}</p>
              <div className="flex justify-between items-center border-t border-white/5 pt-sm mt-auto">
                <span className="font-label-sm text-label-sm text-tertiary">{m.version}</span>
                <button className="text-secondary-container hover:text-white transition-colors"><span className="material-symbols-outlined">settings</span></button>
              </div>
            </div>
            </MotionTransformer>
          ))}
          <MotionTransformer className="h-full" intensity={0.8}>
            <Link to="/upload" className="glass-panel rounded-xl p-md flex flex-col gap-sm border-dashed border-white/20 justify-center items-center hover:bg-white/5 transition-colors cursor-pointer min-h-[260px]" data-scroll-item>
              <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center"><span className="material-symbols-outlined text-primary-fixed-dim text-3xl">add</span></div>
              <p className="font-headline-md text-lg text-on-surface-variant">Deploy New Model</p>
            </Link>
          </MotionTransformer>
        </div>
      </section>
      </GsapScrollTrigger>

      <GsapScrollTrigger>
      <section>
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-sm mb-md">
          <h3 className="font-headline-md text-headline-md text-primary-fixed-dim">Transaction History</h3>
          <div className="flex gap-2">
            <VengeanceButton label="Filter" icon="filter_list" compact variant="secondary" />
            <VengeanceButton label="Export" icon="download" compact variant="secondary" />
          </div>
        </div>
        <div className="glass-panel rounded-xl overflow-hidden w-full overflow-x-auto p-sm">
          <table className="w-full text-left border-collapse">
            <thead><tr className="border-b border-white/10 bg-surface-container-lowest/50">
              <th className="py-sm px-md font-label-sm text-label-sm text-tertiary font-semibold uppercase tracking-wider">Date</th>
              <th className="py-sm px-md font-label-sm text-label-sm text-tertiary font-semibold uppercase tracking-wider">Model Hash</th>
              <th className="py-sm px-md font-label-sm text-label-sm text-tertiary font-semibold uppercase tracking-wider">Amount (ETH)</th>
              <th className="py-sm px-md font-label-sm text-label-sm text-tertiary font-semibold uppercase tracking-wider text-right">Status</th>
            </tr></thead>
            <tbody className="font-code-md text-code-md">
              {txs.map((tx, i) => (
                <tr key={i} className={`${i < txs.length - 1 ? 'border-b border-white/5' : ''} hover:bg-white/5 transition-colors`}>
                  <td className="py-sm px-md text-on-surface-variant">{tx.date}</td>
                  <td className="py-sm px-md text-primary truncate max-w-[150px]">{tx.hash}</td>
                  <td className="py-sm px-md text-on-surface">{tx.amount}</td>
                  <td className="py-sm px-md text-right">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-label-sm text-label-sm ${tx.status === 'Successful' ? 'bg-secondary-container/10 text-secondary-container' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                      <span className="material-symbols-outlined text-[14px]">{tx.status === 'Successful' ? 'check_circle' : 'pending'}</span>{tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      </GsapScrollTrigger>
    </div>
  )
}
