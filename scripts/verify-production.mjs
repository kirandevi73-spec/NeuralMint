import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const envPath = path.join(rootDir, '.env')

function readEnv(filePath) {
  if (!fs.existsSync(filePath)) return {}
  return Object.fromEntries(
    fs.readFileSync(filePath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => {
        const index = line.indexOf('=')
        return [line.slice(0, index), line.slice(index + 1)]
      })
  )
}

function isAddress(value) {
  return /^0x[a-fA-F0-9]{40}$/.test(value || '') && !/^0x0{40}$/i.test(value || '')
}

function hasValue(env, key) {
  const value = env[key]
  return Boolean(value && !/^your_|^0x0{40}$/i.test(value))
}

function isHttpsUrl(value) {
  return /^https:\/\//i.test(value || '')
}

function isProductionServiceUrl(value) {
  return isHttpsUrl(value) || /^\/(?!\/).+/.test(value || '')
}

function check(name, passed, detail) {
  return { name, passed, detail }
}

const env = readEnv(envPath)
const deploymentFiles = fs.existsSync(path.join(rootDir, 'deployments'))
  ? fs.readdirSync(path.join(rootDir, 'deployments')).filter((file) => file.endsWith('.json'))
  : []

const checks = [
  check('Contract address', isAddress(env.VITE_CONTRACT_ADDRESS || env.CONTRACT_ADDRESS), 'Set by blockchain/scripts/deploy.js'),
  check('JWT secret', hasValue(env, 'JWT_SECRET') && (env.JWT_SECRET || '').length >= 32, 'Use a 32+ character secret'),
  check('AES encryption key', /^[a-fA-F0-9]{64}$/.test(env.ENCRYPTION_KEY || ''), 'Use 32 bytes encoded as 64 hex characters'),
  check('MongoDB URI', hasValue(env, 'MONGODB_URI'), 'Required for users, models, transactions, and reviews'),
  check('Pinata IPFS credentials', hasValue(env, 'PINATA_API_KEY') && hasValue(env, 'PINATA_SECRET_KEY'), 'Required for production IPFS uploads'),
  check('AWS S3 backup credentials', hasValue(env, 'AWS_ACCESS_KEY_ID') && hasValue(env, 'AWS_SECRET_ACCESS_KEY') && hasValue(env, 'S3_BUCKET_NAME'), 'Required for S3 backup storage'),
  check('Ethereum RPC', hasValue(env, 'SEPOLIA_RPC_URL'), 'Required for testnet deployment'),
  check('Allowed chain ids', hasValue(env, 'VITE_ALLOWED_CHAIN_IDS'), 'Set EVM chain ids such as 0xaa36a7'),
  check('HTTPS frontend URL', isHttpsUrl(env.FRONTEND_URL), 'Production frontend must be HTTPS'),
  check('Production backend URL', isProductionServiceUrl(env.VITE_BACKEND_URL || env.BACKEND_URL), 'Use HTTPS or a same-origin Vercel service path such as /backend'),
  check('Production AI engine URL', isProductionServiceUrl(env.VITE_AI_ENGINE_URL || env.AI_ENGINE_URL), 'Use HTTPS or a same-origin Vercel service path such as /ai'),
  check('Deployment artifact', deploymentFiles.length > 0, 'Expected deployments/aimarketplace-<chainId>.json'),
]

console.log('\nNeuralMint production readiness\n')
for (const item of checks) {
  console.log(`${item.passed ? 'PASS' : 'FAIL'} ${item.name} - ${item.detail}`)
}

const failed = checks.filter((item) => !item.passed)
if (failed.length) {
  console.log(`\n${failed.length} production check(s) failed. Fix them before claiming production deployment.`)
  process.exitCode = 1
} else {
  console.log('\nAll production checks passed.')
}
