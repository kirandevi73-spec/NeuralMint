import { useState, useRef, useContext } from 'react'
import { WalletContext } from '../App'
import { api, CONTRACT_ABI, CONTRACT_ADDRESS, ensureSupportedChain, isConfiguredAddress } from '../config'
import GsapScrollTrigger from '../components/GsapScrollTrigger'
import MotionTransformer from '../components/MotionTransformer'
import VengeanceButton from '../components/VengeanceButton'

export default function Upload() {
  const { wallet, connectWallet, token } = useContext(WalletContext)
  const [form, setForm] = useState({ name: '', category: '', description: '', price: '' })
  const [fileName, setFileName] = useState('')
  const [file, setFile] = useState(null)
  const [dragover, setDragover] = useState(false)
  const [deploying, setDeploying] = useState(false)
  const [deployStatus, setDeployStatus] = useState('')
  const fileRef = useRef(null)

  const handleFileSelect = (f) => {
    if (f) {
      setFile(f)
      setFileName(f.name)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!wallet) return connectWallet()
    if (!form.name || !form.category || !form.price) {
      setDeployStatus('Please fill all required fields')
      return
    }

    setDeploying(true)
    setDeployStatus('Initializing deployment...')

    try {
      let storageResult = null
      const fallbackIpfsHash = 'Qm' + Array.from({ length: 44 }, () => 
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 62)]
      ).join('')
      let ipfsHash = fallbackIpfsHash

      if (file) {
        setDeployStatus('Pinning model file to IPFS/S3 storage...')
        try {
          const uploaded = await api.uploadModelFile(file, token)
          if (uploaded?.error) throw new Error(uploaded.details || uploaded.error)
          storageResult = uploaded
          ipfsHash = uploaded.ipfsHash || fallbackIpfsHash
          setDeployStatus(uploaded.ipfsHash ? 'Storage confirmed on IPFS.' : 'Storage confirmed in S3.')
        } catch (storageErr) {
          console.warn('Storage upload fallback:', storageErr.message)
          setDeployStatus('Storage provider unavailable; using demo CID fallback.')
        }
      } else {
        setDeployStatus('No file selected; preparing metadata-only demo CID...')
      }

      // Step 2: Register on smart contract (if deployed)
      let onChainId = null
      if (CONTRACT_ADDRESS && !/^0x0{40}$/i.test(CONTRACT_ADDRESS)) {
        setDeployStatus('Registering on blockchain...')
        try {
          const { ethers } = await import('ethers')
          const provider = new ethers.BrowserProvider(window.ethereum)
          const signer = await provider.getSigner()
          const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
          const priceWei = ethers.parseEther(form.price)
          const tx = await contract.registerModel(form.name, ipfsHash, priceWei)
          setDeployStatus('Waiting for transaction confirmation...')
          const receipt = await tx.wait()
          onChainId = receipt.logs[0]?.topics[1]
          setDeployStatus('On-chain registration confirmed!')
        } catch (contractErr) {
          console.warn('Smart contract registration skipped:', contractErr.message)
          setDeployStatus('On-chain registration skipped (contract not deployed)')
        }
      }

      // Step 3: Register in backend database
      setDeployStatus('Registering in marketplace database...')
      try {
        await api.registerModel({
          name: form.name,
          category: form.category,
          description: form.description,
          priceETH: parseFloat(form.price),
          ipfsHash,
          ipfsGatewayUrl: storageResult?.ipfsGatewayUrl || '',
          fileName: storageResult?.fileName || fileName,
          fileSize: storageResult?.size || file?.size || 0,
          s3Key: storageResult?.s3Key || '',
          storageType: storageResult?.storageType || 'ipfs',
          ownerWallet: wallet,
          onChainId: onChainId ? Number(onChainId) : null,
        }, token)
        setDeployStatus('✅ Model deployed successfully!')
      } catch (apiErr) {
        console.warn('Backend registration skipped:', apiErr.message)
        setDeployStatus('✅ Model deployed! (backend offline — local only)')
      }

      // Reset form after success
      setTimeout(() => {
        setForm({ name: '', category: '', description: '', price: '' })
        setFileName('')
        setFile(null)
        setDeployStatus('')
      }, 3000)
    } catch (err) {
      console.error('Deployment failed:', err)
      setDeployStatus(`❌ Deployment failed: ${err.message}`)
    } finally {
      setDeploying(false)
    }
  }

  const handleProductionSubmit = async (e) => {
    e.preventDefault()
    if (!wallet) return connectWallet()
    if (!token) {
      setDeployStatus('Wallet authentication is required before production upload.')
      return
    }
    if (!isConfiguredAddress(CONTRACT_ADDRESS)) {
      setDeployStatus('Deploy AIMarketplace and set VITE_CONTRACT_ADDRESS before uploading.')
      return
    }
    if (!file) {
      setDeployStatus('A real model file is required for IPFS storage.')
      return
    }
    if (!form.name || !form.category || !form.description || !form.price) {
      setDeployStatus('Please fill all required fields.')
      return
    }

    setDeploying(true)
    setDeployStatus('Pinning model file to IPFS...')

    try {
      const uploaded = await api.uploadModelFile(file, token)
      if (!uploaded.ipfsHash) {
        throw new Error('IPFS hash was not returned. Configure Pinata credentials for production uploads.')
      }

      setDeployStatus('Registering model on-chain...')
      await ensureSupportedChain()
      const { ethers } = await import('ethers')
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
      const priceWei = ethers.parseEther(form.price)
      const tx = await contract.registerModel(form.name, uploaded.ipfsHash, priceWei)
      setDeployStatus('Waiting for blockchain confirmation...')
      const receipt = await tx.wait()

      let onChainId = null
      for (const log of receipt.logs) {
        try {
          const parsed = contract.interface.parseLog(log)
          if (parsed?.name === 'ModelRegistered') {
            onChainId = Number(parsed.args.modelId)
            break
          }
        } catch {
          // Ignore logs emitted by other contracts in the transaction.
        }
      }
      if (!onChainId) throw new Error('ModelRegistered event was not found in the transaction receipt.')

      setDeployStatus('Saving verified marketplace listing...')
      await api.registerModel({
        name: form.name,
        category: form.category,
        description: form.description,
        priceETH: parseFloat(form.price),
        ipfsHash: uploaded.ipfsHash,
        ipfsGatewayUrl: uploaded.ipfsGatewayUrl || '',
        fileName: uploaded.fileName || fileName,
        fileSize: uploaded.size || file.size,
        s3Key: uploaded.s3Key || '',
        storageType: uploaded.storageType || 'ipfs',
        ownerWallet: wallet,
        onChainId,
      }, token)

      setDeployStatus('Model deployed with IPFS storage and on-chain registration.')
      setTimeout(() => {
        setForm({ name: '', category: '', description: '', price: '' })
        setFileName('')
        setFile(null)
        setDeployStatus('')
      }, 3000)
    } catch (err) {
      console.error('Production deployment failed:', err)
      setDeployStatus(`Deployment failed: ${err.message}`)
    } finally {
      setDeploying(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto w-full flex flex-col gap-md md:gap-lg pb-lg">
      <GsapScrollTrigger y={24}>
      <div>
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-primary-fixed mb-xs">Deploy Model</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">Initialize a new algorithmic asset on the decentralized network.</p>
      </div>
      </GsapScrollTrigger>

      <GsapScrollTrigger y={36}>
      <MotionTransformer intensity={0.45} scale={1.005}>
      <div className="glass-panel rounded-xl p-md md:p-lg">
        <form onSubmit={handleProductionSubmit} className="flex flex-col gap-md md:gap-lg">
          {/* Row 1: Model Name & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md md:gap-lg">
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-label-sm text-on-surface-variant mb-xs" htmlFor="model_name">Model Name</label>
              <input className="w-full px-4 py-3 text-on-surface placeholder:text-outline font-body-md bg-[#050614] border-0 border-b border-white/10 focus:border-secondary-container focus:ring-0 focus:shadow-[0_1px_5px_-1px_rgba(0,251,251,0.5)] transition-all outline-none" id="model_name" placeholder="e.g. VisionTransformer-v2" type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-label-sm text-on-surface-variant mb-xs" htmlFor="category">Network Category</label>
              <div className="relative">
                <select className="w-full px-4 py-3 text-on-surface appearance-none font-body-md bg-[#050614] border-0 border-b border-white/10 focus:border-secondary-container focus:ring-0 focus:shadow-[0_1px_5px_-1px_rgba(0,251,251,0.5)] transition-all outline-none cursor-pointer" id="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option disabled value="">Select classification</option>
                  <option value="Natural Language Processing">Natural Language Processing</option>
                  <option value="Computer Vision">Computer Vision</option>
                  <option value="Audio Synthesis">Audio Synthesis</option>
                  <option value="Predictive Analytics">Predictive Analytics</option>
                  <option value="Fraud Detection">Fraud Detection</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Healthcare">Healthcare</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-on-surface-variant">
                  <span className="material-symbols-outlined">expand_more</span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Description */}
          <div className="flex flex-col gap-xs">
            <label className="font-label-sm text-label-sm text-on-surface-variant mb-xs" htmlFor="description">Algorithmic Description</label>
            <textarea className="glass-panel w-full rounded-lg px-4 py-3 text-on-surface placeholder:text-outline font-body-md focus:outline-none focus:border-secondary-container focus:ring-1 focus:ring-secondary-container transition-all" id="description" placeholder="Detail the architecture, training data parameters, and intended use cases..." rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}></textarea>
          </div>

          {/* Row 3: Price */}
          <div className="flex flex-col gap-xs w-full md:w-1/2">
            <label className="font-label-sm text-label-sm text-on-surface-variant mb-xs" htmlFor="price">Deployment Fee (ETH)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-primary" style={{ fontSize: '18px' }}>currency_exchange</span>
              </div>
              <input className="w-full pl-12 pr-4 py-3 text-on-surface placeholder:text-outline font-code-md text-code-md bg-[#050614] border-0 border-b border-white/10 focus:border-secondary-container focus:ring-0 focus:shadow-[0_1px_5px_-1px_rgba(0,251,251,0.5)] transition-all outline-none" id="price" min="0" placeholder="0.05" step="0.001" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
          </div>

          {/* Row 4: File Upload Zone */}
          <div className="flex flex-col gap-sm">
            <label className="font-label-sm text-label-sm text-on-surface-variant mb-xs">Binary / Weights Upload</label>
            <MotionTransformer intensity={0.75} scale={1.01}>
              <div
                className={`border-2 border-dashed rounded-xl p-6 md:p-8 flex flex-col gap-sm items-center justify-center bg-surface-container-lowest/50 hover:bg-white/5 transition-all cursor-pointer group relative overflow-hidden box-3d ${dragover ? 'border-secondary-container bg-secondary-container/5' : 'border-white/20 hover:border-secondary-container'}`}
                onDragOver={(e) => { e.preventDefault(); setDragover(true) }}
                onDragLeave={() => setDragover(false)}
                onDrop={(e) => { e.preventDefault(); setDragover(false); handleFileSelect(e.dataTransfer.files[0]) }}
                onClick={() => fileRef.current?.click()}
              >
                <div className="absolute inset-0 bg-secondary-container/0 group-hover:bg-secondary-container/5 transition-colors duration-300 pointer-events-none"></div>
                <span className="material-symbols-outlined text-display-lg text-outline-variant group-hover:text-secondary-container transition-colors duration-300">{fileName ? 'check_circle' : 'cloud_upload'}</span>
                <p className="font-body-md text-body-md text-on-surface text-center">
                  {fileName || 'Drag and drop model files here'}
                </p>
                <p className="font-label-sm text-label-sm text-on-surface-variant text-center">Supports .onnx, .pt, .h5, .bin (Max 5GB)</p>
                <VengeanceButton
                  label="Browse Files"
                  icon="folder_open"
                  compact
                  variant="secondary"
                  onClick={(e) => {
                    e.stopPropagation()
                    fileRef.current?.click()
                  }}
                />
                <input ref={fileRef} className="hidden" type="file" accept=".onnx,.pt,.h5,.bin,.safetensors" onChange={(e) => handleFileSelect(e.target.files[0])} />
              </div>
            </MotionTransformer>
          </div>

          {/* Deploy Status */}
          {deployStatus && (
            <div className={`glass-panel rounded-lg p-4 flex items-center gap-3 ${deployStatus.includes('❌') ? 'border-error/50' : deployStatus.includes('✅') ? 'border-secondary-container/50' : 'border-primary/30'}`}>
              <span className="material-symbols-outlined text-[20px] animate-pulse">{deploying ? 'sync' : deployStatus.includes('✅') ? 'check_circle' : deployStatus.includes('❌') ? 'error' : 'info'}</span>
              <span className="font-code-md text-code-md text-on-surface">{deployStatus}</span>
            </div>
          )}

          {/* Submit Actions */}
          <div className="flex flex-col sm:flex-row justify-end items-center gap-md border-t border-white/5 pt-lg">
            <button className="font-label-sm text-label-sm text-on-surface-variant hover:text-white transition-colors px-4 py-2 order-2 sm:order-1" type="button" onClick={() => { setForm({ name: '', category: '', description: '', price: '' }); setFileName(''); setDeployStatus('') }}>
              Cancel
            </button>
            <VengeanceButton
              type="submit"
              disabled={deploying}
              className="w-full sm:w-auto order-1 sm:order-2"
              fullWidth
              icon={deploying ? 'hourglass_top' : 'rocket_launch'}
              label={deploying ? 'Deploying...' : 'Deploy to Network'}
            />
          </div>
        </form>
      </div>
      </MotionTransformer>
      </GsapScrollTrigger>
    </div>
  )
}
