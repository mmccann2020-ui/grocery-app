import { useMemo, useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { CATEGORIES, guessCategory } from '../../data/categories';
import Header from '../Layout/Header';
import AddItem from './AddItem';
import BulkImport from './BulkImport';
import ImageImport from './ImageImport';
import CategoryGroup from './CategoryGroup';
import styles from './GroceryList.module.css';

export default function GroceryList() {
  const [items, setItems] = useLocalStorage('groceryItems', []);
  const [showImport, setShowImport] = useState(false);
  const [showImageImport, setShowImageImport] = useState(false);

  function addItem({ name, quantity, category }) {
    const newItem = {
      id: Date.now().toString(),
      name,
      quantity,
      category,
      price: null,
      checked: false,
      dateAdded: new Date().toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);
  }

  function toggleItem(id) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  }

  function deleteItem(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function updateItem(id, updates) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }

  function clearChecked() {
    setItems((prev) => prev.filter((item) => !item.checked));
  }

  function clearAll() {
    setItems([]);
  }

  function bulkImport(parsedItems) {
    const newItems = parsedItems.map((item, i) => ({
      id: Date.now().toString() + i,
      name: item.name,
      quantity: item.quantity,
      category: item.category,
      price: null,
      checked: false,
      dateAdded: new Date().toISOString(),
    }));
    setItems((prev) => [...newItems, ...prev]);
  }

  // Group items by category, sorted by store aisle order
  const grouped = useMemo(() => {
    const unchecked = items.filter((i) => !i.checked);
    const checked = items.filter((i) => i.checked);

    const categoryOrder = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.order]));

    const groups = {};
    for (const item of unchecked) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }

    const sortedGroups = Object.entries(groups).sort(
      ([a], [b]) => (categoryOrder[a] || 99) - (categoryOrder[b] || 99)
    );

    // Add checked items as a separate group at the end
    if (checked.length > 0) {
      sortedGroups.push(['_checked', checked]);
    }

    return sortedGroups;
  }, [items]);

  const totalItems = items.length;
  const checkedItems = items.filter((i) => i.checked).length;
  const estimatedTotal = items
    .filter((i) => i.price)
    .reduce((sum, i) => sum + i.price, 0);

  return (
    <div>
      <Header
        title="Grocery List"
        actions={
          <div className={styles.headerActions}>
            <button className="btn btn-sm btn-outline" onClick={() => setShowImageImport(true)}>
              Scan List
            </button>
            <button className="btn btn-sm btn-outline" onClick={() => setShowImport(true)}>
              Paste List
            </button>
            {checkedItems > 0 && (
              <button className="btn btn-sm btn-outline" onClick={clearChecked}>
                Clear done ({checkedItems})
              </button>
            )}
          </div>
        }
      />

      <AddItem onAdd={addItem} />

      {totalItems > 0 && (
        <div className={styles.stats}>
          <span>{totalItems - checkedItems} items remaining</span>
          {estimatedTotal > 0 && <span>~${estimatedTotal.toFixed(2)}</span>}
        </div>
      )}

      {totalItems === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🛒</span>
          <p>Your grocery list is empty. Add items above to get started!</p>
        </div>
      ) : (
        <div className={styles.list}>
          {grouped.map(([categoryId, categoryItems]) => (
            <CategoryGroup
              key={categoryId}
              categoryId={categoryId === '_checked' ? 'done' : categoryId}
              items={categoryItems}
              onToggle={toggleItem}
              onDelete={deleteItem}
              onUpdate={updateItem}
            />
          ))}
        </div>
      )}

      {totalItems > 3 && (
        <div className={styles.footer}>
          <button className="btn btn-sm btn-outline" onClick={clearAll}>
            Clear entire list
          </button>
        </div>
      )}

      {showImport && (
        <BulkImport
          onImport={bulkImport}
          onClose={() => setShowImport(false)}
        />
      )}

      {showImageImport && (
        <ImageImport
          onImport={bulkImport}
          onClose={() => setShowImageImport(false)}
        />
      )}
    </div>
  );
}
