import { useState, useMemo, useEffect, useCallback } from 'react';
import { client } from '../../utils/amplifyClient';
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
  const [mealEntries, setMealEntries] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [weekOffset, setWeekOffset] = useState(0);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [entriesResult, recipesResult] = await Promise.all([
        client.models.MealPlanEntry.list(),
        client.models.Recipe.list(),
      ]);
      setMealEntries(entriesResult.data);
      setRecipes(recipesResult.data.map((r) => ({
        ...r,
        ingredients: typeof r.ingredients === 'string'
          ? JSON.parse(r.ingredients)
          : r.ingredients || [],
      })));
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Build mealPlan lookup from flat entries: { [date]: { [meal]: recipeId } }
  const mealPlan = useMemo(() => {
    const plan = {};
    for (const entry of mealEntries) {
      if (!plan[entry.date]) plan[entry.date] = {};
      plan[entry.date][entry.meal] = { id: entry.id, recipeId: entry.recipeId };
    }
    return plan;
  }, [mealEntries]);

  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);
  const today = dateKey(new Date());

  async function setMeal(date, meal, recipeId) {
    const existing = mealPlan[date]?.[meal];
    try {
      if (existing) {
        // Update existing entry
        const { data: updated } = await client.models.MealPlanEntry.update({
          id: existing.id,
          recipeId,
        });
        setMealEntries((prev) => prev.map((e) => (e.id === existing.id ? updated : e)));
      } else {
        // Create new entry
        const { data: created } = await client.models.MealPlanEntry.create({
          date,
          meal,
          recipeId,
        });
        setMealEntries((prev) => [...prev, created]);
      }
    } catch (err) {
      console.error('Failed to set meal:', err);
    }
    setEditing(null);
  }

  async function clearMeal(date, meal) {
    const existing = mealPlan[date]?.[meal];
    if (!existing) return;
    try {
      await client.models.MealPlanEntry.delete({ id: existing.id });
      setMealEntries((prev) => prev.filter((e) => e.id !== existing.id));
    } catch (err) {
      console.error('Failed to clear meal:', err);
    }
    setEditing(null);
  }

  async function generateGroceryList() {
    const ingredientsMap = new Map();

    for (const date of weekDates) {
      const key = dateKey(date);
      const dayPlan = mealPlan[key];
      if (!dayPlan) continue;

      for (const meal of MEALS) {
        const entry = dayPlan[meal];
        if (!entry) continue;
        const recipe = recipes.find((r) => r.id === entry.recipeId);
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

    try {
      await Promise.all(
        Array.from(ingredientsMap.values()).map((ing) =>
          client.models.GroceryItem.create({
            name: ing.name,
            quantity: ing.quantity || '1',
            category: ing.category,
            price: null,
            checked: false,
            dateAdded: new Date().toISOString(),
          })
        )
      );
      alert(`Added ${ingredientsMap.size} items to your grocery list!`);
    } catch (err) {
      console.error('Failed to generate grocery list:', err);
    }
  }

  async function copyWeek() {
    const newEntries = [];
    for (const date of weekDates) {
      const key = dateKey(date);
      const dayPlan = mealPlan[key];
      if (!dayPlan) continue;

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 7);
      const nextKey = dateKey(nextDate);

      for (const meal of MEALS) {
        const entry = dayPlan[meal];
        if (!entry) continue;
        // Only create if next week doesn't already have this slot
        if (mealPlan[nextKey]?.[meal]) continue;
        newEntries.push({ date: nextKey, meal, recipeId: entry.recipeId });
      }
    }

    if (newEntries.length > 0) {
      try {
        const results = await Promise.all(
          newEntries.map((e) => client.models.MealPlanEntry.create(e))
        );
        setMealEntries((prev) => [...prev, ...results.map((r) => r.data)]);
      } catch (err) {
        console.error('Failed to copy week:', err);
      }
    }
    setWeekOffset((o) => o + 1);
  }

  const weekHasMeals = weekDates.some((d) => mealPlan[dateKey(d)]);

  if (loading) {
    return <div className="empty-state"><p>Loading...</p></div>;
  }

  return (
    <div>
      <Header
        title="Meal Plan"
        actions={
          <div className={styles.weekNav}>
            <button className="btn-icon" onClick={() => setWeekOffset((o) => o - 1)}>&lsaquo;</button>
            <button
              className="btn btn-sm btn-outline"
              onClick={() => setWeekOffset(0)}
            >
              This Week
            </button>
            <button className="btn-icon" onClick={() => setWeekOffset((o) => o + 1)}>&rsaquo;</button>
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
                const entry = dayPlan[meal];
                const recipe = entry ? recipes.find((r) => r.id === entry.recipeId) : null;
                const isEditing = editing?.date === key && editing?.meal === meal;

                return (
                  <div key={meal} className={styles.mealSlot}>
                    <span className={styles.mealLabel}>{meal}</span>
                    {isEditing ? (
                      <select
                        autoFocus
                        className={styles.mealSelect}
                        value={entry?.recipeId || ''}
                        onChange={(e) => {
                          if (e.target.value) {
                            setMeal(key, meal, e.target.value);
                          } else {
                            clearMeal(key, meal);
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
