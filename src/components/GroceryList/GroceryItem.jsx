import { useState } from 'react';
import { CATEGORIES } from '../../data/categories';
import styles from './GroceryItem.module.css';

export default function GroceryItem({ item, onToggle, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(item.name);
  const [editQty, setEditQty] = useState(item.quantity);
  const [editCategory, setEditCategory] = useState(item.category);
  const [editPrice, setEditPrice] = useState(item.price || '');

  function handleSave() {
    onUpdate(item.id, {
      name: editName.trim() || item.name,
      quantity: editQty.trim() || '1',
      category: editCategory,
      price: editPrice ? parseFloat(editPrice) : null,
    });
    setEditing(false);
  }

  if (editing) {
    return (
      <div className={styles.editForm}>
        <input
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          placeholder="Item name"
          autoFocus
        />
        <div className={styles.editRow}>
          <input
            value={editQty}
            onChange={(e) => setEditQty(e.target.value)}
            placeholder="Qty"
            className={styles.editQty}
          />
          <input
            type="number"
            step="0.01"
            value={editPrice}
            onChange={(e) => setEditPrice(e.target.value)}
            placeholder="Price $"
            className={styles.editPrice}
          />
        </div>
        <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)}>
          {CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
        <div className={styles.editActions}>
          <button className="btn btn-sm btn-primary" onClick={handleSave}>Save</button>
          <button className="btn btn-sm btn-outline" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.item} ${item.checked ? styles.checked : ''}`}>
      <button className={styles.checkbox} onClick={() => onToggle(item.id)}>
        {item.checked ? '✓' : ''}
      </button>
      <div className={styles.info} onClick={() => setEditing(true)}>
        <span className={styles.name}>{item.name}</span>
        <span className={styles.meta}>
          {item.quantity !== '1' && <span className={styles.qty}>{item.quantity}</span>}
          {item.price && <span className={styles.price}>${item.price.toFixed(2)}</span>}
        </span>
      </div>
      <button className={`btn-icon ${styles.deleteBtn}`} onClick={() => onDelete(item.id)}>
        ×
      </button>
    </div>
  );
}
