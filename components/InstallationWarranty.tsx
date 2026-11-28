'use client'

import { motion } from 'framer-motion'
import BadgeIcon from '@/components/BadgeIcon'
import type { InfoCardItem } from '@/lib/productPageDefaults'
import styles from '@/styles/components/InstallationWarranty.module.css'

type Props = {
  cards: InfoCardItem[]
}

function CheckIcon() {
  return (
    <svg className={styles.checkIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

export default function InstallationWarranty({ cards }: Props) {
  if (!cards?.length) return null

  return (
    <section className={styles.section} aria-label="Product information cards">
      <div className={styles.grid}>
        {cards.map((card, index) => (
          <motion.div
            key={`${card.title}-${index}`}
            className={styles.card}
            initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.08 }}
          >
            <div className={styles.cardHead}>
              <div className={styles.iconWrapper}>
                <BadgeIcon name={card.icon || (index === 0 ? 'wrench' : 'shield')} className={styles.icon} />
              </div>
              <h3 className={styles.cardTitle}>{card.title}</h3>
            </div>

            {card.items.length === 1 && card.items[0].length > 120 ? (
              <p className={styles.content}>{card.items[0]}</p>
            ) : (
              <ul className={styles.defaultList}>
                {card.items.map((item, i) => (
                  <li key={i} className={styles.defaultItem}>
                    <CheckIcon />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  )
}
