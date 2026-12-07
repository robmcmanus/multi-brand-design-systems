import React from 'react'
import { cx } from '../../utils/cx'
import { Tag } from '../Tag'
import styles from './Card.module.css'

export type CardVariant = 'movie' | 'cinema' | 'session'

export interface CardTime {
  /** Text shown in the tag, e.g. "HOYTS Eastland @ 8:30pm" or "Tue 7:00pm" */
  label: string
  /** Cinema only: the time the action applies to */
  selected?: boolean
  /** Cinema only: shown struck through and can't be picked */
  soldOut?: boolean
}

export interface CardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /**
   * `movie`: a film with synopsis and its next sessions.
   * `cinema`: one cinema with selectable session times.
   * `session`: one session, with its time beside the cinema.
   */
  variant?: CardVariant
  /** Film or cinema name */
  title: React.ReactNode
  /** Movie: genre / year / rating. Cinema and session: address · distance */
  meta?: React.ReactNode
  /** Movie only. Cut off after three lines. */
  synopsis?: React.ReactNode
  /** Movie only: the label above the times */
  timesLabel?: string
  /** Movie and cinema */
  times?: CardTime[]
  /** Cinema only: called when a time is picked */
  onTimeSelect?: (time: CardTime, index: number) => void
  /** Cinema only: e.g. "+4 more". Hidden when not set. */
  moreLabel?: string
  /** Cinema only */
  onMore?: () => void
  /** Session only: e.g. "8:30pm" */
  sessionTime?: React.ReactNode
  /** Session only: strikes through the time */
  soldOut?: boolean
  /** Usually a full-width Button: "Let's watch" or "Buy tickets" */
  action?: React.ReactNode
  /** Heading level for the title. Default 3. */
  headingLevel?: 2 | 3 | 4
}

/**
 * Card for the movie app. One surface (component/card tokens) with three layouts,
 * matching the Card component set in Figma: Movie, Cinema and Session.
 */
export const Card = React.forwardRef<HTMLElement, CardProps>(
  (
    {
      variant = 'movie',
      title,
      meta,
      synopsis,
      timesLabel = 'Showing at',
      times = [],
      onTimeSelect,
      moreLabel,
      onMore,
      sessionTime,
      soldOut = false,
      action,
      headingLevel = 3,
      className,
      ...props
    },
    ref
  ) => {
    const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4'
    const heading = (
      <div className={styles.heading}>
        <Heading className={variant === 'movie' ? styles.movieTitle : styles.title}>{title}</Heading>
        {meta && <p className={variant === 'movie' ? styles.movieMeta : styles.meta}>{meta}</p>}
      </div>
    )

    return (
      <article ref={ref} className={cx(styles.card, className)} {...props}>
        {variant === 'session' ? (
          <div className={styles.sessionRow}>
            {heading}
            {sessionTime && (
              <p className={cx(styles.sessionTime, soldOut && styles.struck)}>
                {sessionTime}
                {soldOut && <span className={styles.visuallyHidden}>, sold out</span>}
              </p>
            )}
          </div>
        ) : (
          heading
        )}

        {variant === 'movie' && synopsis && <p className={styles.synopsis}>{synopsis}</p>}

        {variant === 'movie' && times.length > 0 && (
          <div className={styles.showing}>
            <p className={styles.overline}>{timesLabel}</p>
            <ul className={styles.times}>
              {times.map((t) => (
                <li key={t.label}>
                  <Tag size="md">{t.label}</Tag>
                </li>
              ))}
            </ul>
          </div>
        )}

        {variant === 'cinema' && (times.length > 0 || moreLabel) && (
          <ul className={styles.times}>
            {times.map((t, i) => (
              <li key={t.label}>
                <Tag
                  size="md"
                  selected={t.selected}
                  disabled={t.soldOut}
                  className={cx(t.soldOut && styles.soldOut)}
                  aria-label={t.soldOut ? `${t.label}, sold out` : undefined}
                  onClick={() => onTimeSelect?.(t, i)}
                >
                  {t.label}
                </Tag>
              </li>
            ))}
            {moreLabel && (
              <li>
                <button type="button" className={styles.more} onClick={onMore}>
                  {moreLabel}
                </button>
              </li>
            )}
          </ul>
        )}

        {action && <div className={styles.action}>{action}</div>}
      </article>
    )
  }
)

Card.displayName = 'Card'
