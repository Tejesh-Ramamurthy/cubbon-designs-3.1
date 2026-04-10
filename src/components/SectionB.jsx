import styles from './SectionB.module.css'

function SectionB({ children, className = '', ...props }) {
  const classNames = [styles.sectionB, className].filter(Boolean).join(' ')

  return (
    <section className={classNames} {...props}>
      {children}
    </section>
  )
}

export default SectionB
