export type TrustBadgeItem = {
  label: string
  sublabel?: string | null
  icon?: string | null
}

export type InfoCardItem = {
  title: string
  icon?: string | null
  items: string[]
}

/** Hardcoded fallback — used until Product Page Defaults doc exists in Sanity */
export const FALLBACK_TRUST_BADGES: TrustBadgeItem[] = [
  { label: 'Customizable Options', sublabel: 'Built To Spec', icon: 'settings' },
  { label: 'Commercial Grade', sublabel: 'Heavy Duty Build', icon: 'star' },
  { label: '5-Year Warranty', sublabel: 'Full Coverage', icon: 'check-circle' },
  { label: 'Expert Support', sublabel: '24/7 Available', icon: 'heart' },
  { label: 'Global Shipping', sublabel: 'Worldwide Delivery', icon: 'globe' },
  { label: 'Pro Installation', sublabel: 'Expert Setup', icon: 'tool' },
]

export const FALLBACK_INFO_CARDS: InfoCardItem[] = [
  {
    title: 'Installation',
    icon: 'wrench',
    items: [
      'Requires minimum 3m × 3m floor space',
      'Professional installation recommended',
      'Rubber flooring protection advised',
      'Assembly time: approximately 2–4 hours',
      'Technical specifications provided on request',
    ],
  },
  {
    title: 'Warranty',
    icon: 'shield',
    items: [
      '5-year warranty on frame and welds',
      '2-year warranty on cables and pulleys',
      '1-year warranty on upholstery and pads',
      'Lifetime warranty on structural components',
      'On-site service available in most regions',
    ],
  },
]

export function resolveTrustBadges(opts: {
  hide?: boolean | null
  productBadges?: TrustBadgeItem[] | null
  globalBadges?: TrustBadgeItem[] | null
}): TrustBadgeItem[] | null {
  // Product-level override always wins and shows (even if hide was toggled by mistake)
  if (opts.productBadges && opts.productBadges.length > 0) {
    return opts.productBadges.filter(b => b?.label)
  }
  if (opts.hide) return null
  if (opts.globalBadges && opts.globalBadges.length > 0) {
    return opts.globalBadges.filter(b => b?.label)
  }
  return FALLBACK_TRUST_BADGES
}

export function resolveInfoCards(opts: {
  hide?: boolean | null
  productCards?: InfoCardItem[] | null
  globalCards?: InfoCardItem[] | null
  /** Legacy plain-text fields */
  installationText?: string | null
  warrantyText?: string | null
}): InfoCardItem[] | null {
  // Product-level Info Cards (Override) always show when present
  if (opts.productCards && opts.productCards.length > 0) {
    return opts.productCards
      .filter(c => c?.title)
      .map(c => ({
        title: c.title,
        icon: c.icon,
        items: (c.items || []).filter(Boolean),
      }))
  }

  if (opts.hide) return null

  if (opts.globalCards && opts.globalCards.length > 0) {
    return opts.globalCards
      .filter(c => c?.title)
      .map(c => ({
        title: c.title,
        icon: c.icon,
        items: (c.items || []).filter(Boolean),
      }))
  }

  // Legacy: if old text fields exist, show as single-paragraph cards
  if (opts.installationText || opts.warrantyText) {
    const cards: InfoCardItem[] = []
    if (opts.installationText) {
      cards.push({ title: 'Installation', icon: 'wrench', items: [opts.installationText] })
    }
    if (opts.warrantyText) {
      cards.push({ title: 'Warranty', icon: 'shield', items: [opts.warrantyText] })
    }
    return cards
  }

  return FALLBACK_INFO_CARDS
}
