export default function SplineBackground() {
  return (
    <div className="neural-chain-background" aria-hidden="true">
      <div className="neural-chain-grid" />
      <div className="neural-chain-orbit neural-chain-orbit-outer" />
      <div className="neural-chain-orbit neural-chain-orbit-inner" />
      <div className="neural-chain-core">
        <div className="neural-chain-cube neural-chain-cube-a" />
        <div className="neural-chain-cube neural-chain-cube-b" />
        <div className="neural-chain-cube neural-chain-cube-c" />
        <div className="neural-chain-node neural-chain-node-a" />
        <div className="neural-chain-node neural-chain-node-b" />
        <div className="neural-chain-node neural-chain-node-c" />
        <div className="neural-chain-node neural-chain-node-d" />
      </div>
      <div className="neural-chain-ledger">
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}
