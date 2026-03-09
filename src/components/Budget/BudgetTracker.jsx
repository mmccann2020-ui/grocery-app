import { useMemo } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { CATEGORY_MAP } from '../../data/categories';
import Header from '../Layout/Header';
import styles from './BudgetTracker.module.css';

export default function BudgetTracker() {
  const [items] = useLocalStorage('groceryItems', []);
  const [settings, setSettings] = useLocalStorage('budgetSettings', {
    budget: 0,
    showHistory: false,
  });
  const [priceHistory, setPriceHistory] = useLocalStorage('priceHistory', {});

  const stats = useMemo(() => {
    const pricedItems = items.filter((i) => i.price);
    const total = pricedItems.reduce((sum, i) => sum + i.price, 0);
    const checkedTotal = pricedItems
      .filter((i) => i.checked)
      .reduce((sum, i) => sum + i.price, 0);
    const uncheckedTotal = total - checkedTotal;

    // Group by category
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

  const budgetRemaining = settings.budget > 0 ? settings.budget - stats.checkedTotal : null;
  const overBudget = budgetRemaining !== null && budgetRemaining < 0;

  function setBudget(value) {
    setSettings((prev) => ({ ...prev, budget: parseFloat(value) || 0 }));
  }

  // Track prices for history
  function recordPrices() {
    const today = new Date().toISOString().split('T')[0];
    const newHistory = { ...priceHistory };
    for (const item of items) {
      if (item.price) {
        const key = item.name.toLowerCase();
        if (!newHistory[key]) newHistory[key] = [];
        // Only record if we don't already have today's price
        const hasToday = newHistory[key].some((p) => p.date === today);
        if (!hasToday) {
          newHistory[key].push({ price: item.price, date: today });
          // Keep last 20 entries
          if (newHistory[key].length > 20) {
            newHistory[key] = newHistory[key].slice(-20);
          }
        }
      }
    }
    setPriceHistory(newHistory);
    alert('Prices recorded for today!');
  }

  return (
    <div>
      <Header title="Budget" />

      <div className={styles.content}>
        {/* Budget Setting */}
        <div className={styles.card}>
          <label className={styles.label}>Trip Budget</label>
          <div className={styles.budgetInput}>
            <span className={styles.dollar}>$</span>
            <input
              type="number"
              step="1"
              min="0"
              value={settings.budget || ''}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Set budget..."
              className={styles.input}
            />
          </div>
        </div>

        {/* Summary Cards */}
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

        {/* Progress bar */}
        {settings.budget > 0 && (
          <div className={styles.progress}>
            <div className={styles.progressBar}>
              <div
                className={`${styles.progressFill} ${overBudget ? styles.progressOver : ''}`}
                style={{ width: `${Math.min(100, (stats.checkedTotal / settings.budget) * 100)}%` }}
              />
            </div>
            <span className={styles.progressLabel}>
              {Math.round((stats.checkedTotal / settings.budget) * 100)}% of budget spent
            </span>
          </div>
        )}

        {/* Spending by Category */}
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

        {/* Price History */}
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
              Record today's prices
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
