import { useState } from 'react';
import { CATEGORY_MAP } from '../../data/categories';
import styles from './RecipeDetail.module.css';

export default function RecipeDetail({ recipe, onEdit, onDelete, onAddToList, onBack }) {
  const [scale, setScale] = useState(recipe.servings);

  const scaleFactor = scale / recipe.servings;

  function scaleQuantity(qty) {
    if (!qty) return '';
    const num = parseFloat(qty);
    if (isNaN(num)) return qty;
    const scaled = num * scaleFactor;
    return scaled % 1 === 0 ? scaled.toString() : scaled.toFixed(1);
  }

  function handleAddToList() {
    const scaledIngredients = recipe.ingredients.map((ing) => ({
      ...ing,
      quantity: scaleQuantity(ing.quantity) || '1',
    }));
    onAddToList(scaledIngredients);
  }

  return (
    <div className={styles.detail}>
      <button className={styles.backBtn} onClick={onBack}>
        &larr; Back to recipes
      </button>

      <h2 className={styles.name}>{recipe.name}</h2>

      <div className={styles.servings}>
        <label>Servings:</label>
        <button
          className="btn btn-sm btn-outline"
          onClick={() => setScale((s) => Math.max(1, s - 1))}
        >
          -
        </button>
        <span className={styles.servingCount}>{scale}</span>
        <button
          className="btn btn-sm btn-outline"
          onClick={() => setScale((s) => s + 1)}
        >
          +
        </button>
        {scale !== recipe.servings && (
          <button
            className="btn btn-sm btn-outline"
            onClick={() => setScale(recipe.servings)}
          >
            Reset
          </button>
        )}
      </div>

      <div className={styles.section}>
        <h3>Ingredients</h3>
        <ul className={styles.ingredients}>
          {recipe.ingredients.map((ing, i) => {
            const cat = CATEGORY_MAP[ing.category];
            return (
              <li key={i} className={styles.ingredient}>
                <span className={styles.ingIcon}>{cat?.icon || '📦'}</span>
                <span className={styles.ingText}>
                  {scaleQuantity(ing.quantity)} {ing.unit} {ing.name}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {recipe.notes && (
        <div className={styles.section}>
          <h3>Notes</h3>
          <p className={styles.notes}>{recipe.notes}</p>
        </div>
      )}

      <div className={styles.actions}>
        <button className="btn btn-primary" onClick={handleAddToList}>
          Add ingredients to list
        </button>
        <button className="btn btn-outline" onClick={() => onEdit(recipe)}>
          Edit
        </button>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(recipe.id)}>
          Delete
        </button>
      </div>
    </div>
  );
}
