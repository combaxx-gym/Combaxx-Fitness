'use client'

import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from '@/styles/components/ProductHighlights.module.css'

export interface SpecRow {
  dimension?: string
  inches?: string
  centimetres?: string
}

interface SpecItem {
  key?: string
  value?: string
}

interface SpecCategory {
  category?: string
  items?: SpecItem[]
}

interface Props {
  bestFor?: string[]
  features?: string[]
  specRows?: SpecRow[]
  specifications?: SpecCategory[]
  flatSpecs?: SpecItem[]
}

type TabId = 'features' | 'specs'

const TAB_META: Record<TabId, { label: string; short: string }> = {
  features: { label: 'Key Features', short: 'Features' },
  specs: { label: 'Specifications', short: 'Specs' },
}

function CheckIcon() {
  return (
    <svg className={styles.checkIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
      <path d="M8 12.5l2.5 2.5L16 9.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg className={styles.panelIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M9 6h11M9 12h11M9 18h11" strokeLinecap="round" />
      <circle cx="4" cy="6" r="1.25" fill="currentColor" stroke="none" />
      <circle cx="4" cy="12" r="1.25" fill="currentColor" stroke="none" />
      <circle cx="4" cy="18" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  )
}

function TargetIcon() {
  return (
    <svg className={styles.panelIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

function SpecIcon() {
  return (
    <svg className={styles.panelIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" strokeLinecap="round" />
    </svg>
  )
}

function normalizeSpecRows(
  specRows?: SpecRow[] | null,
  specifications?: SpecCategory[] | null,
  flatSpecs?: SpecItem[] | null,
): SpecRow[] {
  const fromNew = (specRows || [])
    .map(row => ({
      dimension: (row.dimension || '').trim(),
      inches: (row.inches || '').trim(),
      centimetres: (row.centimetres || '').trim(),
    }))
    .filter(row => row.dimension || row.inches || row.centimetres)

  if (fromNew.length) return fromNew

  const fromCategories = (specifications || []).flatMap(cat =>
    (cat.items || []).map(item => ({
      dimension: (item.key || '').trim(),
      inches: (item.value || '').trim(),
      centimetres: '',
    }))
  ).filter(row => row.dimension || row.inches)

  if (fromCategories.length) return fromCategories

  return (flatSpecs || [])
    .map(item => ({
      dimension: (item.key || '').trim(),
      inches: (item.value || '').trim(),
      centimetres: '',
    }))
    .filter(row => row.dimension || row.inches)
}

export default function ProductHighlights({
  bestFor = [],
  features = [],
  specRows,
  specifications,
  flatSpecs,
}: Props) {
  const cleanBestFor = (bestFor || []).map(s => (s || '').trim()).filter(Boolean)
  const cleanFeatures = (features || []).map(s => (s || '').trim()).filter(Boolean).slice(0, 8)
  const rows = useMemo(
    () => normalizeSpecRows(specRows, specifications, flatSpecs),
    [specRows, specifications, flatSpecs],
  )
  const hasFeaturesTab = cleanFeatures.length > 0 || cleanBestFor.length > 0
  const hasSpecs = rows.length > 0
  const showCmColumn = rows.some(row => Boolean(row.centimetres))

  const availableTabs = useMemo(() => {
    const tabs: TabId[] = []
    if (hasFeaturesTab) tabs.push('features')
    if (hasSpecs) tabs.push('specs')
    return tabs
  }, [hasFeaturesTab, hasSpecs])

  const [activeTab, setActiveTab] = useState<TabId | null>(null)

  const currentTab = activeTab && availableTabs.includes(activeTab)
    ? activeTab
    : availableTabs[0]

  if (!availableTabs.length || !currentTab) return null

  return (
    <section className={styles.section} aria-labelledby="highlights-heading">
      <div className={styles.header}>
        <span className={styles.badge}>Product Snapshot</span>
        <h2 className={styles.title} id="highlights-heading">Overview</h2>
        <p className={styles.subtitle}>
          Key strengths, ideal use, and technical details — in one place.
        </p>
      </div>

      <div className={styles.shell}>
        <div
          className={styles.tabs}
          data-count={availableTabs.length}
          role="tablist"
          aria-label="Product overview"
        >
          {availableTabs.map(id => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={currentTab === id}
              aria-controls={`highlight-panel-${id}`}
              id={`highlight-tab-${id}`}
              className={`${styles.tab} ${currentTab === id ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <span className={styles.tabLabel}>{TAB_META[id].label}</span>
              <span className={styles.tabLabelShort}>{TAB_META[id].short}</span>
            </button>
          ))}
        </div>

        <div className={styles.panelWrap}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              id={`highlight-panel-${currentTab}`}
              role="tabpanel"
              aria-labelledby={`highlight-tab-${currentTab}`}
              className={styles.panel}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              {currentTab === 'features' && (
                <div className={styles.featuresLayout}>
                  {cleanFeatures.length > 0 && (
                    <div className={styles.block}>
                      <div className={styles.panelHead}>
                        <ListIcon />
                        <div>
                          <h3 className={styles.panelTitle}>Key Features</h3>
                          <p className={styles.panelHint}>What stands out on the floor</p>
                        </div>
                      </div>
                      <ul className={styles.featureList}>
                        {cleanFeatures.map((feature, i) => (
                          <motion.li
                            key={`${feature}-${i}`}
                            className={styles.featureItem}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.04, duration: 0.25 }}
                          >
                            <CheckIcon />
                            <span>{feature}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {cleanBestFor.length > 0 && (
                    <div className={styles.block}>
                      <div className={styles.panelHead}>
                        <TargetIcon />
                        <div>
                          <h3 className={styles.panelTitle}>Best For</h3>
                          <p className={styles.panelHint}>Ideal environments and training setups</p>
                        </div>
                      </div>
                      <ul className={styles.tagGrid}>
                        {cleanBestFor.map((item, i) => (
                          <motion.li
                            key={`${item}-${i}`}
                            className={styles.tag}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04, duration: 0.25 }}
                          >
                            <span className={styles.tagIndex}>{String(i + 1).padStart(2, '0')}</span>
                            <span className={styles.tagText}>{item}</span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {currentTab === 'specs' && (
                <>
                  <div className={styles.panelHead}>
                    <SpecIcon />
                    <div>
                      <h3 className={styles.panelTitle}>Specifications</h3>
                      <p className={styles.panelHint}>Technical details at a glance</p>
                    </div>
                  </div>

                  <div
                    className={styles.dimTable}
                    role="table"
                    aria-label="Product specifications"
                    data-cols={showCmColumn ? '3' : '2'}
                  >
                    <div className={styles.dimHead} role="row">
                      <span role="columnheader">Dimension</span>
                      <span role="columnheader">Inches</span>
                      {showCmColumn && <span role="columnheader">Centimetres</span>}
                    </div>
                    {rows.map((row, i) => (
                      <div key={i} className={styles.dimRow} role="row">
                        <span className={styles.dimName} role="cell">{row.dimension}</span>
                        <span className={styles.dimInches} role="cell">{row.inches}</span>
                        {showCmColumn && (
                          <span className={styles.dimCm} role="cell">{row.centimetres || '—'}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
