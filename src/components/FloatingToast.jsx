import styles from './FloatingToast.module.css'

function FloatingToast({
  title,
  text,
  actions,
  children,
  layout = 'row',
  className = '',
  ...props
}) {
  const classNames = [styles.toast, styles[layout], className].filter(Boolean).join(' ')

  return (
    <div className={styles.wrapper}>
      <div className={classNames} {...props}>
        {(title || text) && (
          <div className={styles.copy}>
            {title && <p className={styles.title}>{title}</p>}
            {text && <p className={styles.text}>{text}</p>}
          </div>
        )}
        {actions && <div className={styles.actions}>{actions}</div>}
        {children}
      </div>
    </div>
  )
}

export default FloatingToast
