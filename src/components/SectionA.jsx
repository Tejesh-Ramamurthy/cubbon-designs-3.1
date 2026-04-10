import styles from './SectionA.module.css'

function SectionA({
  variant = 'logo',
  logo,
  logoAlt = '',
  title,
  radar,
  distanceRow,
  confetti,
  children,
  titleProps,
  className = '',
  ...props
}) {
  const classNames = [
    styles.sectionA,
    styles[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <section className={classNames} {...props}>
      {variant === 'logo' && (
        <div className={styles.wrapper}>
          <div className={styles.logoStage}>
            {logo ? <img className={styles.logoImage} src={logo} alt={logoAlt} /> : children}
          </div>
        </div>
      )}

      {variant === 'navigation' && (
        <>
          {title && (
            <h1 className={styles.title} {...titleProps}>
              {title}
            </h1>
          )}
          <div className={styles.radarSlot}>{radar}</div>
          {distanceRow && <div className={styles.distanceSlot}>{distanceRow}</div>}
          {children}
        </>
      )}

      {variant === 'success' && (
        <>
          {confetti && <div className={styles.confettiSlot}>{confetti}</div>}
          <div className={styles.successText}>{children}</div>
        </>
      )}
    </section>
  )
}

export default SectionA
