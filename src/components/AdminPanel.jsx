import { useState } from 'react'
import { PrimaryButton, SecondaryButton } from './Button'
import styles from './AdminPanel.module.css'

function AdminPanel({ settings, onClose, onSave }) {
  const [form, setForm] = useState(() => settings)

  function handleChange(event) {
    const { name, value } = event.target

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSave(form)
  }

  return (
    <div className={styles.overlay} role="presentation">
      <form className={styles.panel} role="dialog" aria-modal="true" onSubmit={handleSubmit}>
        <div className={styles.header}>
          <h2 className={styles.title}>Admin</h2>
          <SecondaryButton onClick={onClose}>Close</SecondaryButton>
        </div>

        <label className={styles.field}>
          <span>Target latitude</span>
          <input
            name="targetLat"
            inputMode="decimal"
            value={form.targetLat}
            onChange={handleChange}
          />
        </label>

        <label className={styles.field}>
          <span>Target longitude</span>
          <input
            name="targetLng"
            inputMode="decimal"
            value={form.targetLng}
            onChange={handleChange}
          />
        </label>

        <label className={styles.field}>
          <span>Smoothing factor</span>
          <input
            name="smoothingFactor"
            inputMode="decimal"
            value={form.smoothingFactor}
            onChange={handleChange}
          />
        </label>

        <label className={styles.field}>
          <span>Outlier threshold</span>
          <input
            name="outlierThreshold"
            inputMode="decimal"
            value={form.outlierThreshold}
            onChange={handleChange}
          />
        </label>

        <PrimaryButton className={styles.save} type="submit">
          Save settings
        </PrimaryButton>
      </form>
    </div>
  )
}

export default AdminPanel
