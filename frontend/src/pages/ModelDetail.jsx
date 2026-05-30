import { useParams, Link } from 'react-router-dom'
import { useContext, useState, useEffect } from 'react'
import { WalletContext } from '../App'
import { api, aiEngine, CONTRACT_ABI, CONTRACT_ADDRESS, ERC20_TOKEN_ADDRESS, ensureSupportedChain, isConfiguredAddress } from '../config'
import VengeanceButton from '../components/VengeanceButton'

const ERC20_ABI = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
]

const fallbackDB = {
  '1': { name: 'Sentinel-X v2.4', category: 'Fraud Detection', desc: 'A highly optimized, decentralized fraud detection model fine-tuned for anomaly detection on DeFi protocols and Layer 2 rollups.', longDesc: 'Sentinel-X represents a leap in decentralized autonomous auditing. Trained on over 4 terabytes of transaction data, known exploit vectors, and formal verification proofs, it operates across the NeuralMint network providing near-instantaneous pattern analysis.\n\nBy purchasing access, you acquire an immutable license key (NFT) granting you perpetual inference rights on the decentralized node cluster. Data remains encrypted end-to-end.', price: '1.25', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD3GCyY3ZMIvi9n3V5EHAoMFDisHd0jPLpKCflGAEhRbxSJT6iMLyMM_cJAHQlK62i-1s6rrk9-hkuC9zR1ZorA5qhY1iLnDuVBQuVCLYycm-rwyN3w8KfQnRHZVBBN44YPAP0S9OlgmyBZ-ZXXK6FsOMxvB1GIWTzoODn56ZQb5D0U8zmqMmgJewtQTnjZWLpvxnSLdaXRVd2mH3ts5dP8jaNsEq0hyOJv8J-Ijujv0KwEaOTD80w-1Em0YgNAqvWbMcnjnSWuilxQ', aiEndpoint: 'fraud-detection' },
  '2': { name: 'ShadowCrawler LLM', category: 'Dark Web', desc: 'Specialized language model for threat intelligence.', longDesc: 'ShadowCrawler operates as a specialized threat intelligence LLM.\n\nBy purchasing access, you acquire an immutable license key (NFT).', price: '0.85', img: '', aiEndpoint: 'threat-intelligence' },
  '3': { name: 'OmniDialog 7B', category: 'Chatbot', desc: 'Highly efficient conversational agent.', longDesc: 'OmniDialog 7B is optimized for localized encrypted communications.\n\nBy purchasing access, you acquire an immutable license key (NFT).', price: '0.05', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDW2FWkddK8tyulEBD7UC_ETCz8TrLnad9XFvGA7rlQvZNwNVfKGtKikjTgmdZrVgOvo7_lpHmWHSc2ecJo1_sMtT546YThpM5LFQ-bkednAzeppiC9ULPblKigZHBuC__jdhdalKF7Z-Zh4G8UqaqXqvWLzHBlJN0tgQYNiXiI8z6UL_LSkUfxa_eJAGl776IMyqY1jD8GrF_RyKyYIriXLPq8CS-zjnBq9zwf4iJ1QvoDpc3nboVTC2LKmMGOyvUcEy7wEL23Nt0J', aiEndpoint: 'chatbot' },
  '4': { name: 'BioScan Vision', category: 'Healthcare', desc: 'Computer vision for diagnostic assistance.', longDesc: 'BioScan uses encrypted medical imaging.\n\nBy purchasing access, you acquire an immutable license key (NFT).', price: '0.40', img: '', aiEndpoint: 'image-recognition' },
  '5': { name: 'ThreatNet Intel', category: 'Cybersecurity', desc: 'Real-time cyber threat intelligence.', longDesc: 'ThreatNet provides IOC extraction.\n\nBy purchasing access, you acquire an immutable license key (NFT).', price: '0.60', img: '', aiEndpoint: 'threat-intelligence' },
  '6': { name: 'PulseSentiment AI', category: 'Marketing', desc: 'Sentiment analysis for market trends.', longDesc: 'PulseSentiment analyzes crypto community channels.\n\nBy purchasing access, you acquire an immutable license key (NFT).', price: '0.10', img: '', aiEndpoint: 'chatbot' },
}

export default function ModelDetail() {
  const { id } = useParams()
  const { wallet, connectWallet, token } = useContext(WalletContext)
  const [purchasing, setPurchasing] = useState(false)
  const [purchaseStatus, setPurchaseStatus] = useState('')
  const [aiResult, setAiResult] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [model, setModel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [paymentMode, setPaymentMode] = useState('eth')

  useEffect(() => {
    const fetchModel = async () => {
      setLoading(true)
      try {
        const data = await api.getModel(id)
        if (data && !data.error) {
          setModel(data)
        } else {
          setModel(fallbackDB[id] || fallbackDB['1'])
        }
      } catch (err) {
        console.warn('Backend unavailable, using fallback:', err.message)
        setModel(fallbackDB[id] || fallbackDB['1'])
      }
      setLoading(false)
    }
    fetchModel()
  }, [id])

  if (loading) return <div className="text-center py-12 text-on-surface-variant animate-pulse">Loading model details...</div>
  if (!model) return <div className="text-center py-12 text-on-surface-variant">Model not found</div>

  const marketplaceReady = isConfiguredAddress(CONTRACT_ADDRESS)
  const tokenPaymentsReady = isConfiguredAddress(ERC20_TOKEN_ADDRESS)

  const handlePurchase = async () => {
    if (!wallet) return connectWallet()
    setPurchasing(true)
    setPurchaseStatus('Initiating transaction...')
    try {
      // Try smart contract purchase if deployed
      if (CONTRACT_ADDRESS && !/^0x0{40}$/i.test(CONTRACT_ADDRESS)) {
      setPurchaseStatus('Waiting for MetaMask confirmation...')
      await ensureSupportedChain()
      const { ethers } = await import('ethers')
        const provider = new ethers.BrowserProvider(window.ethereum)
        const signer = await provider.getSigner()
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
        
        const contractModelId = model.onChainId || parseInt(id) || 1
        const priceEthStr = model.priceETH?.toString() || model.price || '0.1'
        const priceWei = ethers.parseEther(priceEthStr)
        let tx

        if (paymentMode === 'token' && tokenPaymentsReady) {
          const tokenContract = new ethers.Contract(ERC20_TOKEN_ADDRESS, ERC20_ABI, signer)
          const buyerAddress = await signer.getAddress()
          const allowance = await tokenContract.allowance(buyerAddress, CONTRACT_ADDRESS)
          if (allowance < priceWei) {
            setPurchaseStatus('Approving ERC-20 spending...')
            const approval = await tokenContract.approve(CONTRACT_ADDRESS, priceWei)
            await approval.wait()
          }
          setPurchaseStatus('Purchasing with ERC-20 token...')
          tx = await contract.buyModelWithToken(contractModelId, ERC20_TOKEN_ADDRESS, priceWei)
        } else {
          tx = await contract.buyModel(contractModelId, { value: priceWei })
        }

        setPurchaseStatus('Transaction submitted, waiting for confirmation...')
        await tx.wait()
        setPurchaseStatus('✅ Purchase confirmed on-chain!')
      } else {
        // Simulation mode
        setPurchaseStatus('Simulating purchase (contract not deployed)...')
        await new Promise(r => setTimeout(r, 2000))
        setPurchaseStatus('✅ Purchase simulation complete!')
      }
    } catch (err) {
      if (err.code === 'ACTION_REJECTED') {
        setPurchaseStatus('Transaction rejected by user')
      } else {
        setPurchaseStatus(`❌ Error: ${err.message?.slice(0, 80)}`)
      }
    }
    setPurchasing(false)
    setTimeout(() => setPurchaseStatus(''), 5000)
  }

  const handleProductionPurchase = async () => {
    if (!wallet) return connectWallet()
    if (!marketplaceReady) {
      setPurchaseStatus('Production contract is not configured. Deploy AIMarketplace and set VITE_CONTRACT_ADDRESS.')
      return
    }
    if (!model.onChainId && !Number.isInteger(Number(id))) {
      setPurchaseStatus('This listing is not registered on-chain yet.')
      return
    }
    if (paymentMode === 'token' && !tokenPaymentsReady) {
      setPurchaseStatus('ERC-20 token address is not configured.')
      return
    }

    setPurchasing(true)
    setPurchaseStatus('Waiting for MetaMask confirmation...')

    try {
      const { ethers } = await import('ethers')
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
      const contractModelId = Number(model.onChainId || id)
      const priceEthStr = model.priceETH?.toString() || model.price || '0.1'
      const priceWei = ethers.parseEther(priceEthStr)
      let tx

      if (paymentMode === 'token') {
        const tokenContract = new ethers.Contract(ERC20_TOKEN_ADDRESS, ERC20_ABI, signer)
        const buyerAddress = await signer.getAddress()
        const allowance = await tokenContract.allowance(buyerAddress, CONTRACT_ADDRESS)
        if (allowance < priceWei) {
          setPurchaseStatus('Approving ERC-20 spending...')
          const approval = await tokenContract.approve(CONTRACT_ADDRESS, priceWei)
          await approval.wait()
        }
        setPurchaseStatus('Purchasing with ERC-20 token...')
        tx = await contract.buyModelWithToken(contractModelId, ERC20_TOKEN_ADDRESS, priceWei)
      } else {
        setPurchaseStatus('Purchasing with ETH...')
        tx = await contract.buyModel(contractModelId, { value: priceWei })
      }

      setPurchaseStatus('Transaction submitted, waiting for confirmation...')
      const receipt = await tx.wait()

      if (token && model._id) {
        await api.recordTransaction({
          buyerWallet: wallet,
          modelId: model._id,
          amountETH: Number(priceEthStr),
          txHash: receipt.hash,
        }, token)
      }

      setPurchaseStatus('Purchase confirmed on-chain.')
    } catch (err) {
      if (err.code === 'ACTION_REJECTED') {
        setPurchaseStatus('Transaction rejected by user')
      } else {
        setPurchaseStatus(`Error: ${err.message?.slice(0, 110)}`)
      }
    } finally {
      setPurchasing(false)
      setTimeout(() => setPurchaseStatus(''), 5000)
    }
  }

  const testAiModel = async () => {
    setAiLoading(true)
    setAiResult(null)
    try {
      let result
      switch (model.aiEndpoint) {
        case 'fraud-detection':
          result = await aiEngine.fraudDetection({ amount: 15000, sender: wallet || '0x0', receiver: '0x1', transaction_type: 'transfer' })
          break
        case 'chatbot':
          result = await aiEngine.chatbot('hello, what can you do?')
          break
        case 'image-recognition':
          result = await aiEngine.imageRecognition('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=')
          break
        case 'threat-intelligence':
          result = await aiEngine.threatIntelligence('APT-29 activity report')
          break
        default:
          result = { result: { message: 'AI endpoint not configured' } }
      }
      setAiResult(result)
    } catch (err) {
      setAiResult({ error: 'AI Engine offline — start with: uvicorn main:app --port 8000' })
    }
    setAiLoading(false)
  }

  return (
    <>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-md text-on-surface-variant font-label-sm text-label-sm">
        <Link className="hover:text-secondary-container transition-colors flex items-center gap-1" to="/marketplace">
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>Back to Marketplace
        </Link>
        <span className="opacity-50">/</span>
        <span className="text-primary-fixed">{model.category}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-md mb-lg">
        {/* Left Column */}
        <div className="lg:col-span-8 flex flex-col gap-md">
          {/* Hero Image */}
          <div className="relative w-full h-56 md:h-[400px] rounded-xl overflow-hidden border border-white/10 bg-surface-container-highest group media-3d">
            {model.img ? (
              <img alt="AI Visualization" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-screen" src={model.img} />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#0b0c1f] to-[#1d1e32] flex items-center justify-center">
                <span className="material-symbols-outlined text-[80px] text-primary/30 icon-fill">psychology</span>
              </div>
            )}
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-background/80 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-full">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary-container opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-secondary-container shadow-[0_0_8px_#00FFFF]"></span>
              </span>
              <span className="font-code-md text-code-md text-xs text-secondary-fixed">Online &amp; Verified</span>
            </div>
          </div>

          {/* Model Details */}
          <div className="bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.08)] backdrop-blur-[20px] rounded-xl p-6 relative overflow-hidden box-3d">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -z-10 pointer-events-none"></div>
            <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary-fixed mb-2 tracking-tight">{model.name}</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mb-5">{model.description || model.desc}</p>
            <div className="flex flex-wrap gap-2 mb-5">
              <span className="bg-secondary-container/10 text-secondary-container border border-secondary-container/30 px-3 py-1 rounded-full font-code-md text-code-md text-xs flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">memory</span> Transformer</span>
              <span className="bg-secondary-container/10 text-secondary-container border border-secondary-container/30 px-3 py-1 rounded-full font-code-md text-code-md text-xs flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">dataset</span> 70B Params</span>
              <span className="bg-primary/10 text-primary border border-primary/30 px-3 py-1 rounded-full font-code-md text-code-md text-xs flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">gavel</span> MIT License</span>
            </div>
            <div className="font-body-md text-body-md text-on-surface-variant opacity-90 leading-relaxed">
              {(model.longDesc || model.description || '').split('\n\n').map((p, i) => <p key={i} className={i > 0 ? 'mt-4' : ''}>{p}</p>)}
            </div>
          </div>

          {/* AI Test Section */}
          <div className="bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.08)] backdrop-blur-[12px] rounded-xl p-6 box-3d">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-sm mb-4">
              <h3 className="font-headline-md text-headline-md text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary-container">terminal</span>Live AI Inference
              </h3>
              <VengeanceButton
                label={aiLoading ? 'Running...' : 'Test Model'}
                icon={aiLoading ? 'hourglass_top' : 'play_arrow'}
                compact
                variant="secondary"
                onClick={testAiModel}
                disabled={aiLoading}
              />
            </div>
            {aiResult && (
              <pre className="bg-surface-container-lowest p-4 rounded-lg border border-white/5 font-code-md text-code-md text-xs text-secondary-container overflow-x-auto max-h-[200px]">
                {JSON.stringify(aiResult, null, 2)}
              </pre>
            )}
            {!aiResult && !aiLoading && (
              <p className="font-body-md text-body-md text-on-surface-variant opacity-60">Click "Test Model" to run a live inference query against the AI engine.</p>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 flex flex-col gap-md">
          {/* Purchase Card */}
          <div className="bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] backdrop-blur-[30px] rounded-xl p-6 relative box-3d">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-secondary-container/50 to-transparent"></div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Current License Price</span>
              <span className="material-symbols-outlined text-secondary-container">local_offer</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2 mb-5">
              <span className="font-display-lg-mobile text-display-lg-mobile text-white tracking-tight">{model.priceETH || model.price}</span>
              <span className="font-headline-md text-headline-md text-primary">ETH</span>
              <span className="font-body-md text-body-md text-on-surface-variant ml-2">≈ ${(parseFloat(model.priceETH || model.price || 0) * 3456).toFixed(2)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4 rounded-lg border border-white/10 bg-white/[0.03] p-1">
              <button
                type="button"
                className={`rounded-md px-3 py-2 font-label-sm text-label-sm transition-colors ${paymentMode === 'eth' ? 'bg-secondary-container/20 text-secondary-container' : 'text-on-surface-variant hover:text-white'}`}
                onClick={() => setPaymentMode('eth')}
              >
                ETH
              </button>
              <button
                type="button"
                className={`rounded-md px-3 py-2 font-label-sm text-label-sm transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${paymentMode === 'token' ? 'bg-secondary-container/20 text-secondary-container' : 'text-on-surface-variant hover:text-white'}`}
                onClick={() => setPaymentMode('token')}
                disabled={!tokenPaymentsReady}
              >
                ERC-20
              </button>
            </div>
            <VengeanceButton
              label={purchasing ? 'Processing...' : paymentMode === 'token' ? 'Purchase with Token' : 'Purchase with ETH'}
              icon={purchasing ? 'hourglass_top' : 'shopping_cart_checkout'}
              onClick={handleProductionPurchase}
              disabled={purchasing}
              fullWidth
            />
            {purchaseStatus && (
              <div className="mt-3 font-code-md text-code-md text-xs text-center text-on-surface-variant">{purchaseStatus}</div>
            )}
            <div className="mt-4 flex items-center justify-center gap-2 text-on-surface-variant opacity-70">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              <span className="font-label-sm text-label-sm">Secured via Smart Contract</span>
            </div>
          </div>

          {/* On-Chain Signatures */}
          <div className="bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)] backdrop-blur-[12px] rounded-xl p-6 box-3d">
            <h3 className="font-headline-md text-headline-md text-on-surface text-[18px] border-b border-white/10 pb-3 mb-4">On-Chain Signatures</h3>
            <div className="flex flex-col gap-4">
              <div>
                <span className="block font-label-sm text-label-sm text-on-surface-variant mb-1">IPFS Model Weights Hash</span>
                <div className="bg-surface-container p-3 rounded border border-white/5 flex items-center justify-between">
                  <span className="font-code-md text-code-md text-secondary-container truncate max-w-[200px]">{model.ipfsHash || 'QmYwAPJzv5CZsnA625s3Xf2sm5Dya'}</span>
                  <button className="text-on-surface-variant hover:text-white transition-colors" onClick={() => navigator.clipboard.writeText(model.ipfsHash || 'QmYwAPJzv5CZsnA625s3Xf2sm5Dya')}><span className="material-symbols-outlined text-[18px]">content_copy</span></button>
                </div>
              </div>
              <div>
                <span className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Creator Origin Address</span>
                <div className="bg-surface-container p-3 rounded border border-white/5 flex items-center justify-between">
                  <span className="font-code-md text-code-md text-primary-fixed truncate max-w-[200px]">{model.ownerWallet || '0x9A34c...88F1a'}</span>
                  <button className="text-on-surface-variant hover:text-white transition-colors"><span className="material-symbols-outlined text-[18px]">open_in_new</span></button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="bg-surface-container-low p-3 rounded border border-white/5">
                  <span className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Nodes Active</span>
                  <span className="font-code-md text-code-md text-white">1,204</span>
                </div>
                <div className="bg-surface-container-low p-3 rounded border border-white/5">
                  <span className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Total Mints</span>
                  <span className="font-code-md text-code-md text-white">342</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
