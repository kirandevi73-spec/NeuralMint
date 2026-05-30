import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Suspense, lazy, useState, useEffect, createContext } from 'react'
import XRayHoverRuntime from './components/XRayHoverRuntime'
import { api } from './config'

export const WalletContext = createContext()

const Welcome = lazy(() => import('./pages/Welcome'))
const DashboardLayout = lazy(() => import('./components/DashboardLayout'))
const Marketplace = lazy(() => import('./pages/Marketplace'))
const ModelDetail = lazy(() => import('./pages/ModelDetail'))
const Upload = lazy(() => import('./pages/Upload'))
const Portfolio = lazy(() => import('./pages/Portfolio'))
const AdminPanel = lazy(() => import('./pages/AdminPanel'))
const Docs = lazy(() => import('./pages/Docs'))
const Support = lazy(() => import('./pages/Support'))

function RouteFallback() {
  return (
    <div className="route-loader bg-background text-on-surface font-body-md min-h-screen grid place-items-center">
      <div className="route-loader-pulse" aria-label="Loading NeuralMint" />
    </div>
  )
}

function DashboardRoute({ Page }) {
  return (
    <DashboardLayout>
      <Page />
    </DashboardLayout>
  )
}

function App() {
  const [wallet, setWallet] = useState(null)
  const [balance, setBalance] = useState('0')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [walletConnecting, setWalletConnecting] = useState(false)
  const [walletStatus, setWalletStatus] = useState('')

  const clearWalletSession = () => {
    setWallet(null)
    setBalance('0')
    setUser(null)
    setToken(null)
    setWalletStatus('')
    localStorage.removeItem('jwt_token')
  }

  const updateWalletBalance = async (address) => {
    const bal = await window.ethereum.request({ method: 'eth_getBalance', params: [address, 'latest'] })
    setBalance((parseInt(bal, 16) / 1e18).toFixed(4))
  }

  const completeWalletSession = async (address, { authenticate = true } = {}) => {
    setWallet(address)
    await updateWalletBalance(address)

    if (!authenticate) {
      setUser({ walletAddress: address, role: 'user' })
      return
    }

    try {
      const { nonce } = await api.getNonce(address)
      const message = `Sign this message to authenticate with NeuralMint: ${nonce}`
      const { ethers } = await import('ethers')
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      const signature = await signer.signMessage(message)
      const authResult = await api.authenticateWallet(address, signature, nonce)
      if (authResult.token) {
        setToken(authResult.token)
        setUser(authResult.user)
        localStorage.setItem('jwt_token', authResult.token)
        console.log('JWT authentication successful')
      }
    } catch (authErr) {
      console.warn('Backend auth unavailable, using local-only mode:', authErr.message)
      setUser({ walletAddress: address, role: 'user' })
    }
  }

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('MetaMask is not installed. Please install MetaMask to continue.')
      return
    }
    if (walletConnecting) return

    setWalletConnecting(true)
    setWalletStatus('Opening MetaMask...')

    try {
      try {
        await window.ethereum.request({
          method: 'wallet_revokePermissions',
          params: [{ eth_accounts: {} }],
        })
      } catch (permissionErr) {
        const ignoredCodes = [-32601, -32602, 4100]
        if (!ignoredCodes.includes(permissionErr?.code)) {
          console.warn('MetaMask permission reset skipped:', permissionErr.message)
        }
      }

      try {
        await window.ethereum.request({
          method: 'wallet_requestPermissions',
          params: [{ eth_accounts: {} }],
        })
      } catch (permissionErr) {
        if (permissionErr?.code === 4001) throw permissionErr
        console.warn('MetaMask permission prompt unavailable, requesting accounts directly:', permissionErr.message)
      }

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      const address = accounts[0]
      if (!address) throw new Error('No MetaMask account selected')

      // Option to switch to Sepolia remains disabled so local Hardhat testing still works.
      /*
      const chainId = await window.ethereum.request({ method: 'eth_chainId' })
      if (chainId !== '0xaa36a7') {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0xaa36a7' }]
          })
        } catch (e) { console.warn('Please switch to Sepolia testnet') }
      }
      */

      await completeWalletSession(address)
      setWalletStatus('Wallet connected')
    } catch (err) {
      if (err?.code === 4001) setWalletStatus('MetaMask request cancelled')
      else setWalletStatus('MetaMask connection failed')
      console.error('Wallet connection failed:', err)
    } finally {
      setWalletConnecting(false)
    }
  }

  const disconnectWallet = () => {
    clearWalletSession()
  }

  const truncateAddress = (addr) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  useEffect(() => {
    const savedToken = localStorage.getItem('jwt_token')
    if (savedToken) setToken(savedToken)

    if (window.ethereum) {
      const handleAccountsChanged = async (accounts) => {
        if (accounts.length === 0) {
          clearWalletSession()
          return
        }

        const nextAddress = accounts[0]
        setWallet(nextAddress)
        setToken(null)
        localStorage.removeItem('jwt_token')

        try {
          await updateWalletBalance(nextAddress)
          setUser({ walletAddress: nextAddress, role: 'user' })
          setWalletStatus('MetaMask account changed')
        } catch (err) {
          console.warn('Could not refresh wallet balance:', err.message)
        }
      }

      const handleChainChanged = () => window.location.reload()

      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', handleChainChanged)

      return () => {
        window.ethereum.removeListener?.('accountsChanged', handleAccountsChanged)
        window.ethereum.removeListener?.('chainChanged', handleChainChanged)
      }
    }
  }, [])

  return (
    <WalletContext.Provider value={{ wallet, balance, user, token, walletConnecting, walletStatus, connectWallet, disconnectWallet, truncateAddress }}>
      <XRayHoverRuntime />
      <Router>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/marketplace" element={<DashboardRoute Page={Marketplace} />} />
            <Route path="/model/:id" element={<DashboardRoute Page={ModelDetail} />} />
            <Route path="/upload" element={<DashboardRoute Page={Upload} />} />
            <Route path="/portfolio" element={<DashboardRoute Page={Portfolio} />} />
            <Route path="/admin" element={<DashboardRoute Page={AdminPanel} />} />
            <Route path="/docs" element={<DashboardRoute Page={Docs} />} />
            <Route path="/support" element={<DashboardRoute Page={Support} />} />
          </Routes>
        </Suspense>
      </Router>
    </WalletContext.Provider>
  )
}

export default App
