import styles from './Media.module.css'

function Media({ src, alt = '', className = '', ...props }) {
  const classNames = [styles.media, className].filter(Boolean).join(' ')

  return <img className={classNames} src={src} alt={alt} {...props} />
}

export default Media
