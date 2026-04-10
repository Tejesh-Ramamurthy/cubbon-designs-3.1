import { SecondaryButton } from './Button'
import styles from './DistanceRow.module.css'

function DistanceRow({
  label = 'Distance',
  distance,
  actionLabel,
  onAction,
  className = '',
  ...props
}) {
  const classNames = [styles.distanceRow, className].filter(Boolean).join(' ')

  return (
    <div className={classNames} {...props}>
      <div className={styles.copy}>
        <span className={styles.label}>{label}</span>
        {distance && <span className={styles.distance}>{distance}</span>}
      </div>
      {actionLabel && (
        <SecondaryButton className={styles.action} onClick={onAction}>
          {actionLabel}
        </SecondaryButton>
      )}
    </div>
  )
}

export default DistanceRow
