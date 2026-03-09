import { useMemo, useState, useEffect, useCallback } from 'react';
import { client } from '../../utils/amplifyClient';
import { CATEGORY_MAP } from '../../data/categories';
import Header from '../Layout/Header';
import styles from './BudgetTracker.module.css';

export default function BudgetTracker() {
  const [items, setItems] = useState([]);
  const [budgetSettings, setBudgetSettings] = useState(null);
  const [priceEntries, setPriceEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [itemsResult, settingsResult, pricesResult] = await Promise.all([
        client.models.GroceryItem.list(),
        client.models.BudgetSettings.list(),
        client.models.PriceEntry.list(),
      ]);
      setItems(itemsResult.data);
      setBudgetSettings(settingsResult.data[0] || null);
      setPriceEntries(pricesResult.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const budget = budgetSettings?.budget || 0;

  const stats = useMemo(() => {
    const pricedItems = items.filter((i) => i.price);
    const total = pricedItems.reduce((sum, i) => sum + i.price, 0);
    const checkedTotal = pricedItems
      .filter((i) => i.checked)
      .reduce((sum, i) => sum + i.price, 0);
    const uncheckedTotal = total - checkedTotal;

    const byCategory = {};
    for (const item of pricedItems) {
      if (!byCategory[item.category]) {
        byCategory[item.category] = { total: 0, items: 0 };
      }
      byCategory[item.category].total += item.price;
      byCategory[item.category].items += 1;
    }

    return {
      total,
      checkedTotal,
      uncheckedTotal,
      pricedCount: pricedItems.length,
      totalCount: items.length,
      byCategory,
    };
  }, [items]);

  const budgetRemaining = budget > 0 ? budget - stats.checkedTotal : null;
  const overBudget = budgetRemaining !== null && budgetRemaining < 0;

  async function setBudget(value) {
    const newBudget = parseFloat(value) || 0;
    try {
      if (budgetSettings) {
        const { data: updated } = await client.models.BudgetSettings.update({
          id: budgetSettings.id,
          budget: newBudget,
        });
        setBudgetSettings(updated);
      } else {
        const { data: created } = await client.models.BudgetSettings.create({
          budget: newBudget,
        });
        setBudgetSettings(created);
      }
    } catch (err) {
      console.error('Failed to update budget:', err);
    }
  }

  // Build price history lookup from flat entries
  const priceHistory = useMemo(() => {
    const history = {};
    for (const entry of priceEntries) {
      const key = entry.itemName.toLowerCase();
      if (!history[key]) history[key] = [];
      history[key].push({ price: entry.price, date: entry.date });
    }
    // Sort each item's history by date
    for (const key of Object.keys(history)) {
      history[key].sort((a, b) => a.date.localeCompare(b.date));
    }
    return history;
  }, [priceEntries]);

  async function recordPrices() {
    const today = new Date().toISOString().split('T')[0];
    const newEntries = [];

    for (const item of items) {
      if (!item.price) continue;
      const key = item.name.toLowerCase();
      const existing = priceHistory[key] || [];
      const hasToday = existing.some((p) => p.date === today);
      if (hasToday) continue;

      newEntries.push({
        itemName: item.name.toLowerCase(),
        price: item.price,
        date: today,
      });
    }

    if (newEntries.length === 0) {
      alert('Prices already recorded for today!');
      return;
    }

    try {
      const results = await Promise.all(
        newEntries.map((e) => client.models.PriceEntry.create(e))
      );
      setPriceEntries((prev) => [...prev, ...results.map((r) => r.data)]);
      alert('Prices recorded for today!');
    } catch (err) {
      console.error('Failed to record prices:', err);
    }
  }

  if (loading) {
    return <div className="empty-state"><p>Loading...</p></div>;
  }

  return (
    <div>
      <Header title="Budget" />

      <div className={styles.content}>
        <div className={styles.card}>
          <label className={styles.label}>Trip Budget</label>
          <div className={styles.budgetInput}>
            <span className={styles.dollar}>$</span>
            <input
              type="number"
              step="1"
              min="0"
              value={budget || ''}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Set budget..."
              className={styles.input}
            />
          </div>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Estimated Total</span>
            <span className={styles.statValue}>${stats.total.toFixed(2)}</span>
            <span className={styles.statMeta}>
              {stats.pricedCount}/{stats.totalCount} items priced
            </span>
          </div>

          <div className={styles.statCard}>
            <span className={styles.statLabel}>In Cart</span>
            <span className={`${styles.statValue} ${styles.success}`}>
              ${stats.checkedTotal.toFixed(2)}
            </span>
          </div>

          <div className={styles.statCard}>
            <span className={styles.statLabel}>Still Shopping</span>
            <span className={styles.statValue}>${stats.uncheckedTotal.toFixed(2)}</span>
          </div>

          {budgetRemaining !== null && (
            <div className={`${styles.statCard} ${overBudget ? styles.over : ''}`}>
              <span className={styles.statLabel}>
                {overBudget ? 'Over Budget' : 'Budget Left'}
              </span>
              <span className={`${styles.statValue} ${overBudget ? styles.danger : styles.success}`}>
                ${Math.abs(budgetRemaining).toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {budget > 0 && (
          <div className={styles.progress}>
            <div className={styles.progressBar}>
              <div
                className={`${styles.progressFill} ${overBudget ? styles.progressOver : ''}`}
                style={{ width: `${Math.min(100, (stats.checkedTotal / budget) * 100)}%` }}
              />
            </div>
            <span className={styles.progressLabel}>
              {Math.round((stats.checkedTotal / budget) * 100)}% of budget spent
            </span>
          </div>
        )}

        {Object.keys(stats.byCategory).length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>By Category</h3>
            {Object.entries(stats.byCategory)
              .sort(([, a], [, b]) => b.total - a.total)
              .map(([catId, data]) => {
                const cat = CATEGORY_MAP[catId];
                return (
                  <div key={catId} className={styles.categoryRow}>
                    <span className={styles.catIcon}>{cat?.icon || '📦'}</span>
                    <span className={styles.catName}>{cat?.name || catId}</span>
                    <span className={styles.catCount}>{data.items} items</span>
                    <span className={styles.catTotal}>${data.total.toFixed(2)}</span>
                  </div>
                );
              })}
          </div>
        )}

        {Object.keys(priceHistory).length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Price History</h3>
            {Object.entries(priceHistory)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([itemName, history]) => {
                const latest = history[history.length - 1];
                const previous = history.length > 1 ? history[history.length - 2] : null;
                const trend = previous
                  ? latest.price > previous.price
                    ? 'up'
                    : latest.price < previous.price
                    ? 'down'
                    : 'same'
                  : null;
                return (
                  <div key={itemName} className={styles.historyRow}>
                    <span className={styles.historyName}>{itemName}</span>
                    <span className={styles.historyPrice}>${latest.price.toFixed(2)}</span>
                    {trend && (
                      <span className={`${styles.trend} ${styles[trend]}`}>
                        {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
                      </span>
                    )}
                  </div>
                );
              })}
          </div>
        )}

        {stats.pricedCount > 0 && (
          <div className={styles.recordSection}>
            <button className="btn btn-outline" onClick={recordPrices}>
              Record today&apos;s prices
            </button>
            <p className={styles.recordHint}>
              Save current prices to track changes over time
            </p>
          </div>
        )}

        {stats.pricedCount === 0 && (
          <div className="empty-state">
            <span className="empty-icon">💰</span>
            <p>Add prices to items in your grocery list to track spending and stay on budget.</p>
          </div>
        )}
      </div>
    </div>
  );
}
