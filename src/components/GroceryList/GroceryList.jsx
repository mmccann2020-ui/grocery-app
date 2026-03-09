import { useMemo, useState, useEffect, useCallback } from 'react';
import { CATEGORIES } from '../../data/categories';
import { client } from '../../utils/amplifyClient';
import Header from '../Layout/Header';
import AddItem from './AddItem';
import BulkImport from './BulkImport';
import ImageImport from './ImageImport';
import CategoryGroup from './CategoryGroup';
import styles from './GroceryList.module.css';

export default function GroceryList() {
  const [items, setItems] = useState([]);
  const [showImport, setShowImport] = useState(false);
  const [showImageImport, setShowImageImport] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchItems = useCallback(async () => {
    try {
      const { data } = await client.models.GroceryItem.list();
      setItems(data);
    } catch (err) {
      console.error('Failed to fetch items:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  async function addItem({ name, quantity, category }) {
    try {
      const { data: newItem } = await client.models.GroceryItem.create({
        name,
        quantity,
        category,
        price: null,
        checked: false,
        dateAdded: new Date().toISOString(),
      });
      setItems((prev) => [newItem, ...prev]);
    } catch (err) {
      console.error('Failed to add item:', err);
    }
  }

  async function toggleItem(id) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    try {
      const { data: updated } = await client.models.GroceryItem.update({
        id,
        checked: !item.checked,
      });
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    } catch (err) {
      console.error('Failed to toggle item:', err);
    }
  }

  async function deleteItem(id) {
    try {
      await client.models.GroceryItem.delete({ id });
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      console.error('Failed to delete item:', err);
    }
  }

  async function updateItem(id, updates) {
    try {
      const { data: updated } = await client.models.GroceryItem.update({
        id,
        ...updates,
      });
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    } catch (err) {
      console.error('Failed to update item:', err);
    }
  }

  async function clearChecked() {
    const checked = items.filter((i) => i.checked);
    try {
      await Promise.all(
        checked.map((i) => client.models.GroceryItem.delete({ id: i.id }))
      );
      setItems((prev) => prev.filter((i) => !i.checked));
    } catch (err) {
      console.error('Failed to clear checked:', err);
    }
  }

  async function clearAll() {
    try {
      await Promise.all(
        items.map((i) => client.models.GroceryItem.delete({ id: i.id }))
      );
      setItems([]);
    } catch (err) {
      console.error('Failed to clear all:', err);
    }
  }

  async function bulkImport(parsedItems) {
    try {
      const results = await Promise.all(
        parsedItems.map((item) =>
          client.models.GroceryItem.create({
            name: item.name,
            quantity: item.quantity,
            category: item.category,
            price: null,
            checked: false,
            dateAdded: new Date().toISOString(),
          })
        )
      );
      const newItems = results.map((r) => r.data);
      setItems((prev) => [...newItems, ...prev]);
    } catch (err) {
      console.error('Failed to bulk import:', err);
    }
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

  if (loading) {
    return <div className="empty-state"><p>Loading...</p></div>;
  }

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
