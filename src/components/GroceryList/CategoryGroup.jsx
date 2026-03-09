import { useState } from 'react';
import { CATEGORY_MAP } from '../../data/categories';
import GroceryItem from './GroceryItem';
import styles from './CategoryGroup.module.css';

export default function CategoryGroup({ categoryId, items, onToggle, onDelete, onUpdate }) {
  const [collapsed, setCollapsed] = useState(false);
  const category = CATEGORY_MAP[categoryId] || { name: categoryId, icon: '📦' };
  const checkedCount = items.filter((i) => i.checked).length;

  return (
    <div className={styles.group}>
      <button className={styles.header} onClick={() => setCollapsed(!collapsed)}>
        <span className={styles.icon}>{category.icon}</span>
        <span className={styles.name}>{category.name}</span>
        <span className={styles.count}>
          {checkedCount}/{items.length}
        </span>
        <span className={`${styles.chevron} ${collapsed ? styles.collapsed : ''}`}>
          ‹
        </span>
      </button>
      {!collapsed && (
        <div className={styles.items}>
          {items.map((item) => (
            <GroceryItem
              key={item.id}
              item={item}
              onToggle={onToggle}
              onDelete={onDelete}
              onUpdate={onUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
