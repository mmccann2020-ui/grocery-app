import { useState } from 'react';
import { parseItems } from '../../utils/parseItems';
import styles from './BulkImport.module.css';

export default function BulkImport({ onImport, onClose }) {
  const [text, setText] = useState('');

  function handleImport() {
    const items = parseItems(text);
    if (items.length === 0) return;
    onImport(items);
    setText('');
    onClose();
  }

  const preview = text.trim() ? parseItems(text) : [];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Bulk Import</h2>
          <button className="btn-icon" onClick={onClose}>×</button>
        </div>

        <p className={styles.hint}>
          Paste your list below — one item per line. Quantities like "2 bananas" are detected automatically.
        </p>

        <textarea
          className={styles.textarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"bananas\n2 gallons milk\neggs\nchicken breast\n3 avocados\npaper towels"}
          rows={8}
          autoFocus
        />

        {preview.length > 0 && (
          <div className={styles.preview}>
            <span className={styles.previewLabel}>{preview.length} items detected:</span>
            <ul className={styles.previewList}>
              {preview.slice(0, 10).map((item, i) => (
                <li key={i}>
                  <span className={styles.previewQty}>{item.quantity}×</span>
                  <span>{item.name}</span>
                </li>
              ))}
              {preview.length > 10 && (
                <li className={styles.more}>...and {preview.length - 10} more</li>
              )}
            </ul>
          </div>
        )}

        <div className={styles.actions}>
          <button
            className="btn btn-primary"
            onClick={handleImport}
            disabled={preview.length === 0}
          >
            Import {preview.length} item{preview.length !== 1 ? 's' : ''}
          </button>
          <button className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
