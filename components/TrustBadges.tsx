'use client'

import { motion } from 'framer-motion'
import BadgeIcon from '@/components/BadgeIcon'
import type { TrustBadgeItem } from '@/lib/productPageDefaults'
import styles from '@/styles/components/TrustBadges.module.css'

type Props = {
  badges: TrustBadgeItem[]
}

export default function TrustBadges({ badges }: Props) {
  if (!badges?.length) return null

  return (
    <section className={styles.section} aria-label="Trust and quality indicators">
      <div className={styles.grid}>
        {badges.map((badge, i) => (
          <motion.div
            key={`${badge.label}-${i}`}
            className={styles.badge}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.07 }}
          >
            <div className={styles.iconWrapper}>
              <BadgeIcon name={badge.icon} />
            </div>
            <div>
              <div className={styles.label}>{badge.label}</div>
              {badge.sublabel && (
                <div className={styles.sublabel}>{badge.sublabel}</div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
