import styles from './ConfettiLayer.module.css'

const PIECES = Array.from({ length: 18 }, (_, index) => index)

function ConfettiLayer({ className = '', ...props }) {
  const classNames = [styles.confettiLayer, className].filter(Boolean).join(' ')

  return (
    <div className={classNames} aria-hidden="true" {...props}>
      {PIECES.map((piece) => (
        <span key={piece} className={styles.piece} />
      ))}
    </div>
  )
}

export default ConfettiLayer
