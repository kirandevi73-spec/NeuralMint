import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../config'
import ForgeExpandableCard from '../components/ForgeExpandableCard'
import GsapScrollTrigger from '../components/GsapScrollTrigger'
import MotionTransformer from '../components/MotionTransformer'
import VengeanceButton from '../components/VengeanceButton'

const categories = ['All', 'Fraud Detection', 'Dark Web', 'Chatbot', 'Healthcare', 'Cybersecurity', 'Marketing']

// Fallback seed data when backend is unavailable
const seedModels = [
  { _id: '1', name: 'Sentinel-X v2.4', category: 'Fraud Detection', description: 'Advanced anomaly detection utilizing multi-layered neural networks to identify high-risk transaction patterns on Layer 2 rollups.', priceETH: '0.15', rating: '4.9', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJbTpV67BicpVIs8sOT__k2EnAEuEBkJh9HexKo6qRhp55dkkp24H50CvoKnn1I25v62XD_VbTcRo-_Fy-6LeDV2CJnsxfMIC98NRZb5SmV_-oSO3ies-K3OtyI7Xl3hGH5SK--Lwxv_reLNEWd7H8SZ-5QIRoeE5sAtcxkweh3OnxWltSOiPYtHC-C6HEXqO7RPkJt9PLXMy9KcrN2fzI8uShKUK2fb_08hHrb1dSjIivxkj2Hc-WjGYDF6Wv2qp8Iwn0ZTNwo2i4', verified: true },
  { _id: '2', name: 'ShadowCrawler LLM', category: 'Dark Web', description: 'Specialized language model fine-tuned on decentralized darknet forums for threat intelligence and vulnerability assessment.', priceETH: '0.85', rating: '4.7', img: '', bgGrad: true },
  { _id: '3', name: 'OmniDialog 7B', category: 'Chatbot', description: 'Highly efficient, uncensored 7-parameter conversational agent optimized for edge devices and localized encrypted communications.', priceETH: '0.05', rating: '4.9', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDW2FWkddK8tyulEBD7UC_ETCz8TrLnad9XFvGA7rlQvZNwNVfKGtKikjTgmdZrVgOvo7_lpHmWHSc2ecJo1_sMtT546YThpM5LFQ-bkednAzeppiC9ULPblKigZHBuC__jdhdalKF7Z-Zh4G8UqaqXqvWLzHBlJN0tgQYNiXiI8z6UL_LSkUfxa_eJAGl776IMyqY1jD8GrF_RyKyYIriXLPq8CS-zjnBq9zwf4iJ1QvoDpc3nboVTC2LKmMGOyvUcEy7wEL23Nt0J', verified: false },
  { _id: '4', name: 'BioScan Vision', category: 'Healthcare', description: 'Computer vision model trained on encrypted medical imaging datasets for secure, privacy-preserving diagnostic assistance.', priceETH: '0.40', rating: '4.5', img: '', iconFallback: 'health_and_safety' },
  { _id: '5', name: 'ThreatNet Intel', category: 'Cybersecurity', description: 'Real-time cyber threat intelligence network monitoring decentralized darknet forums and encrypted channels for IOC extraction.', priceETH: '0.60', rating: '4.8', img: '', iconFallback: 'security' },
  { _id: '6', name: 'PulseSentiment AI', category: 'Marketing', description: 'Sentiment analysis engine processing social media feeds and crypto community channels for market trend prediction.', priceETH: '0.10', rating: '4.3', img: '', iconFallback: 'trending_up' },
]

export default function Marketplace() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [models, setModels] = useState(seedModels)
  const [loading, setLoading] = useState(false)
  const [backendOnline, setBackendOnline] = useState(false)

  // Fetch models from backend API
  useEffect(() => {
    const fetchModels = async () => {
      setLoading(true)
      try {
        const data = await api.getModels(activeCategory, searchQuery)
        if (Array.isArray(data) && data.length > 0) {
          setModels(data)
          setBackendOnline(true)
        } else {
          setModels(seedModels)
          setBackendOnline(false)
        }
      } catch (err) {
        console.warn('Backend unavailable, using seed data:', err.message)
        setModels(seedModels)
        setBackendOnline(false)
      }
      setLoading(false)
    }
    fetchModels()
  }, [activeCategory])

  // Client-side search filter (works for both backend and seed data)
  const filtered = models.filter(m => {
    const matchCat = backendOnline || activeCategory === 'All' || m.category === activeCategory
    const matchSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <>
      {/* Dashboard Header / Search & Filters */}
      <GsapScrollTrigger className="mb-xl" y={28}>
        <div className="flex items-center gap-3 mb-xs">
          <h2 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface">Marketplace</h2>
          {!backendOnline && (
            <span className="bg-surface-container-highest/80 text-on-surface-variant px-2 py-1 rounded-full font-label-sm text-label-sm text-[10px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-outline"></span> Offline Mode
            </span>
          )}
        </div>
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-md max-w-3xl">Discover and deploy decentralized AI models optimized for high-security environments.</p>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-md glass-panel p-3 md:p-4 rounded-xl">
          <div className="relative w-full md:w-96">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
            <input
              className="w-full bg-[#050614] border-b border-white/20 focus:border-secondary-container text-on-surface font-body-md pl-10 pr-4 py-2 rounded-t-DEFAULT outline-none transition-colors"
              placeholder="Search models by name, hash, or provider..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full font-label-sm text-label-sm transition-colors ${
                  activeCategory === cat
                    ? 'bg-secondary-container/20 text-secondary-container border border-secondary-container/50'
                    : 'bg-white/5 text-on-surface-variant border border-white/10 hover:bg-white/10 hover:text-on-surface'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </GsapScrollTrigger>

      <GsapScrollTrigger y={30}>
        <ForgeExpandableCard />
      </GsapScrollTrigger>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <span className="material-symbols-outlined text-[48px] text-primary animate-spin block mb-4">progress_activity</span>
          <p className="font-body-md text-body-md text-on-surface-variant">Loading models from network...</p>
        </div>
      )}

      {/* Grid of AI Models */}
      {!loading && (
        <GsapScrollTrigger className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-md md:gap-gutter mb-xl" stagger={0.08} y={44}>
          {filtered.map(model => (
            <Link to={`/model/${model._id}`} key={model._id} data-scroll-item>
              <MotionTransformer className="h-full" intensity={0.85}>
              <article className="glass-panel rounded-xl overflow-hidden flex flex-col group hover:border-primary/50 transition-colors duration-300 h-full">
                <div className="h-40 sm:h-48 relative overflow-hidden bg-surface-container-lowest">
                  {model.img ? (
                    <img alt={model.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500 group-hover:scale-105" src={model.img} />
                  ) : model.iconFallback ? (
                    <div className="w-full h-full flex items-center justify-center relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-[#0b0c1f] to-[#1d1e32]"></div>
                      <span className="material-symbols-outlined text-[80px] text-primary/40 relative z-10 icon-fill">{model.iconFallback}</span>
                    </div>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0b0c1f] to-[#1d1e32]"></div>
                  )}
                  {model.verified && (
                    <div className="absolute top-3 right-3 bg-secondary-container/90 text-[#002020] px-2 py-1 rounded-sm font-label-sm text-label-sm flex items-center gap-1 backdrop-blur-md">
                      <span className="material-symbols-outlined text-[14px]">verified</span> Verified
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-3">
                    <span className="bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-full font-code-md text-[11px] uppercase tracking-wider">{model.category}</span>
                    <div className="flex items-center text-secondary-container font-label-sm text-label-sm gap-1">
                      <span className="material-symbols-outlined text-[16px] icon-fill">star</span>
                      {model.rating || '—'}
                    </div>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-on-surface mb-2">{model.name}</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2 mb-4 flex-1">{model.description}</p>
                  <div className="border-t border-white/10 pt-4 flex justify-between items-center mt-auto">
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-on-surface-variant mb-1">License/Mo</span>
                      <span className="font-code-md text-code-md text-secondary font-bold">{model.priceETH} ETH</span>
                    </div>
                    <VengeanceButton
                      label="Buy"
                      icon="shopping_cart_checkout"
                      compact
                      onClick={(e) => e.preventDefault()}
                    />
                  </div>
                </div>
              </article>
              </MotionTransformer>
            </Link>
          ))}
        </GsapScrollTrigger>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-20">
          <span className="material-symbols-outlined text-[64px] text-outline mb-4 block">search_off</span>
          <p className="font-headline-md text-headline-md text-on-surface-variant">No models found</p>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2 opacity-60">Try adjusting your search or category filters.</p>
        </div>
      )}
    </>
  )
}
