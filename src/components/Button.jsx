import styles from './Button.module.css'

function Button({ children, className = '', variant = 'primary', ...props }) {
  const classNames = [
    styles.button,
    styles[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button className={classNames} type="button" {...props}>
      {children}
    </button>
  )
}

export function PrimaryButton(props) {
  return <Button variant="primary" {...props} />
}

export function SecondaryButton(props) {
  return <Button variant="secondary" {...props} />
}

export function IconButton({ ariaLabel, className = '', children, ...props }) {
  const classNames = [styles.iconButton, className].filter(Boolean).join(' ')

  return (
    <button className={classNames} type="button" aria-label={ariaLabel} {...props}>
      {children || (
        <svg className={styles.arrowIcon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h13m-5-5 5 5-5 5" />
        </svg>
      )}
    </button>
  )
}

export function DualButtonGroup({ children, className = '', ...props }) {
  const classNames = [styles.dualGroup, className].filter(Boolean).join(' ')

  return (
    <div className={classNames} {...props}>
      {children}
    </div>
  )
}

export default Button
