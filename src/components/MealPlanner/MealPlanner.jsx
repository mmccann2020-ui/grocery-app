import { useState, useMemo } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import Header from '../Layout/Header';
import styles from './MealPlanner.module.css';

const MEALS = ['breakfast', 'lunch', 'dinner'];

function getWeekDates(offset = 0) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay() + offset * 7);
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function dateKey(date) {
  return date.toISOString().split('T')[0];
}

function formatDay(date) {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function MealPlanner() {
  const [mealPlan, setMealPlan] = useLocalStorage('mealPlan', {});
  const [recipes] = useLocalStorage('recipes', []);
  const [groceryItems, setGroceryItems] = useLocalStorage('groceryItems', []);
  const [weekOffset, setWeekOffset] = useState(0);
  const [editing, setEditing] = useState(null); // { date, meal }

  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const today = dateKey(new Date());

  function setMeal(date, meal, value) {
    setMealPlan((prev) => ({
      ...prev,
      [date]: {
        ...prev[date],
        [meal]: value,
      },
    }));
    setEditing(null);
  }

  function clearMeal(date, meal) {
    setMealPlan((prev) => {
      const updated = { ...prev };
      if (updated[date]) {
        const dayPlan = { ...updated[date] };
        delete dayPlan[meal];
        if (Object.keys(dayPlan).length === 0) {
          delete updated[date];
        } else {
          updated[date] = dayPlan;
        }
      }
      return updated;
    });
  }

  function generateGroceryList() {
    const ingredientsMap = new Map();

    for (const date of weekDates) {
      const key = dateKey(date);
      const dayPlan = mealPlan[key];
      if (!dayPlan) continue;

      for (const meal of MEALS) {
        const recipeId = dayPlan[meal];
        if (!recipeId) continue;
        const recipe = recipes.find((r) => r.id === recipeId);
        if (!recipe) continue;

        for (const ing of recipe.ingredients) {
          const name = ing.name.toLowerCase();
          if (ingredientsMap.has(name)) {
            const existing = ingredientsMap.get(name);
            const existingQty = parseFloat(existing.quantity) || 0;
            const newQty = parseFloat(ing.quantity) || 0;
            existing.quantity = (existingQty + newQty).toString();
          } else {
            ingredientsMap.set(name, { ...ing });
          }
        }
      }
    }

    if (ingredientsMap.size === 0) {
      alert('No recipes assigned this week, or recipes have no ingredients.');
      return;
    }

    const newItems = Array.from(ingredientsMap.values()).map((ing) => ({
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      name: ing.name,
      quantity: ing.quantity || '1',
      category: ing.category,
      price: null,
      checked: false,
      dateAdded: new Date().toISOString(),
    }));

    setGroceryItems((prev) => [...newItems, ...prev]);
    alert(`Added ${newItems.length} items to your grocery list!`);
  }

  function copyWeek() {
    const nextWeek = {};
    for (const date of weekDates) {
      const key = dateKey(date);
      if (mealPlan[key]) {
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 7);
        nextWeek[dateKey(nextDate)] = { ...mealPlan[key] };
      }
    }
    setMealPlan((prev) => ({ ...prev, ...nextWeek }));
    setWeekOffset((o) => o + 1);
  }

  const weekHasMeals = weekDates.some((d) => mealPlan[dateKey(d)]);

  return (
    <div>
      <Header
        title="Meal Plan"
        actions={
          <div className={styles.weekNav}>
            <button className="btn-icon" onClick={() => setWeekOffset((o) => o - 1)}>‹</button>
            <button
              className="btn btn-sm btn-outline"
              onClick={() => setWeekOffset(0)}
            >
              This Week
            </button>
            <button className="btn-icon" onClick={() => setWeekOffset((o) => o + 1)}>›</button>
          </div>
        }
      />

      <div className={styles.week}>
        {weekDates.map((date) => {
          const key = dateKey(date);
          const isToday = key === today;
          const dayPlan = mealPlan[key] || {};

          return (
            <div key={key} className={`${styles.day} ${isToday ? styles.today : ''}`}>
              <div className={styles.dayHeader}>
                <span className={styles.dayName}>{formatDay(date)}</span>
                {isToday && <span className={styles.todayBadge}>Today</span>}
              </div>

              {MEALS.map((meal) => {
                const recipeId = dayPlan[meal];
                const recipe = recipeId ? recipes.find((r) => r.id === recipeId) : null;
                const isEditing = editing?.date === key && editing?.meal === meal;

                return (
                  <div key={meal} className={styles.mealSlot}>
                    <span className={styles.mealLabel}>{meal}</span>
                    {isEditing ? (
                      <select
                        autoFocus
                        className={styles.mealSelect}
                        value={recipeId || ''}
                        onChange={(e) => {
                          if (e.target.value) {
                            setMeal(key, meal, e.target.value);
                          } else {
                            clearMeal(key, meal);
                            setEditing(null);
                          }
                        }}
                        onBlur={() => setEditing(null)}
                      >
                        <option value="">-- None --</option>
                        {recipes.map((r) => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    ) : (
                      <button
                        className={styles.mealButton}
                        onClick={() => setEditing({ date: key, meal })}
                      >
                        {recipe ? recipe.name : '+ Add'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {recipes.length === 0 && (
        <div className={styles.hint}>
          Add recipes first in the Recipes tab to assign them to your meal plan.
        </div>
      )}

      {weekHasMeals && (
        <div className={styles.actions}>
          <button className="btn btn-primary" onClick={generateGroceryList}>
            Generate grocery list for this week
          </button>
          <button className="btn btn-outline" onClick={copyWeek}>
            Copy to next week
          </button>
        </div>
      )}
    </div>
  );
}
