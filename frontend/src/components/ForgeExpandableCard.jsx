import { useState } from 'react'
import MotionAttractEffect from './MotionAttractEffect'
import VengeanceButton from './VengeanceButton'

const forgeSteps = [
  { icon: 'cloud_upload', label: 'Upload weights', value: 'IPFS hash' },
  { icon: 'contract', label: 'Register contract', value: 'On-chain ID' },
  { icon: 'psychology', label: 'Run inference', value: 'AI engine' },
]

export default function ForgeExpandableCard() {
  const [expanded, setExpanded] = useState(false)

  return (
    <section className={`forge-card glass-panel rounded-xl overflow-hidden mb-lg ${expanded ? 'is-expanded' : ''}`}>
      <button
        type="button"
        className="w-full text-left p-md md:p-lg flex flex-col lg:flex-row lg:items-center justify-between gap-md"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-md">
          <div className="w-14 h-14 rounded-lg bg-primary-container/15 border border-primary/20 flex items-center justify-center shadow-[0_14px_28px_rgba(0,0,0,0.28)]">
            <span className="material-symbols-outlined text-primary-fixed text-3xl icon-fill">auto_awesome_motion</span>
          </div>
          <div>
            <div className="font-code-md text-code-md text-secondary-container text-xs uppercase tracking-wider mb-1">
              Model Forge
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface">Expandable AI Deployment Card</h3>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
              Open the forge to preview the upload, blockchain registration, and live inference workflow.
            </p>
          </div>
        </div>
        <MotionAttractEffect className="self-start lg:self-center" strength={8} scale={1.03}>
          <span className="inline-flex items-center gap-2 bg-secondary-container/10 border border-secondary-container/30 text-secondary-container px-4 py-2 rounded-lg font-label-sm text-label-sm">
            {expanded ? 'Collapse Forge' : 'Expand Forge'}
            <span className={`material-symbols-outlined text-[18px] forge-card-chevron ${expanded ? 'is-open' : ''}`}>
              expand_more
            </span>
          </span>
        </MotionAttractEffect>
      </button>

      {expanded && (
        <div className="forge-expanded-body overflow-hidden">
          <div className="px-md md:px-lg pb-md md:pb-lg grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
              {forgeSteps.map((step) => (
                <div key={step.label} className="box-3d forge-step rounded-xl p-md flex flex-col gap-sm">
                  <span className="material-symbols-outlined text-secondary-container text-3xl">{step.icon}</span>
                  <span className="font-headline-md text-lg text-on-surface">{step.label}</span>
                  <span className="font-code-md text-code-md text-on-surface-variant">{step.value}</span>
                </div>
              ))}
            </div>

            <div className="box-3d rounded-xl p-md flex flex-col gap-md justify-between">
              <div>
                <div className="font-code-md text-code-md text-secondary-container text-xs uppercase tracking-wider mb-2">
                  Forge Status
                </div>
                <div className="grid grid-cols-2 gap-sm">
                  <div className="bg-surface-container-lowest/70 rounded-lg p-sm border border-white/5">
                    <div className="font-code-md text-code-md text-primary-fixed text-lg">3</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant">Pipeline steps</div>
                  </div>
                  <div className="bg-surface-container-lowest/70 rounded-lg p-sm border border-white/5">
                    <div className="font-code-md text-code-md text-secondary-container text-lg">Live</div>
                    <div className="font-label-sm text-label-sm text-on-surface-variant">Motion effect</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-sm">
                <VengeanceButton
                  to="/upload"
                  label="Open Upload"
                  icon="rocket_launch"
                  className="flex-1"
                  fullWidth
                />
                <VengeanceButton
                  to="/portfolio"
                  label="View Profile"
                  icon="dashboard"
                  className="flex-1"
                  variant="secondary"
                  fullWidth
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
