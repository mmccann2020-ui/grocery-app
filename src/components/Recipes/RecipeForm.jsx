import { useState } from 'react';
import { CATEGORIES, guessCategory } from '../../data/categories';
import styles from './RecipeForm.module.css';

const emptyIngredient = { name: '', quantity: '', unit: '', category: '' };

export default function RecipeForm({ recipe, onSave, onCancel }) {
  const [name, setName] = useState(recipe?.name || '');
  const [servings, setServings] = useState(recipe?.servings || 4);
  const [notes, setNotes] = useState(recipe?.notes || '');
  const [ingredients, setIngredients] = useState(
    recipe?.ingredients?.length ? recipe.ingredients : [{ ...emptyIngredient }]
  );

  function updateIngredient(index, field, value) {
    setIngredients((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      if (field === 'name' && !updated[index].category) {
        updated[index].category = guessCategory(value);
      }
      return updated;
    });
  }

  function addIngredient() {
    setIngredients((prev) => [...prev, { ...emptyIngredient }]);
  }

  function removeIngredient(index) {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;

    const validIngredients = ingredients.filter((ing) => ing.name.trim());
    onSave({
      id: recipe?.id || Date.now().toString(),
      name: name.trim(),
      servings: parseInt(servings) || 4,
      notes: notes.trim(),
      ingredients: validIngredients.map((ing) => ({
        ...ing,
        name: ing.name.trim(),
        category: ing.category || guessCategory(ing.name),
      })),
    });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label>Recipe Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Chicken Stir Fry"
          autoFocus
        />
      </div>

      <div className={styles.field}>
        <label>Servings</label>
        <input
          type="number"
          min="1"
          value={servings}
          onChange={(e) => setServings(e.target.value)}
          className={styles.servingsInput}
        />
      </div>

      <div className={styles.field}>
        <label>Ingredients</label>
        {ingredients.map((ing, index) => (
          <div key={index} className={styles.ingredientRow}>
            <input
              value={ing.name}
              onChange={(e) => updateIngredient(index, 'name', e.target.value)}
              placeholder="Item name"
              className={styles.ingName}
            />
            <input
              value={ing.quantity}
              onChange={(e) => updateIngredient(index, 'quantity', e.target.value)}
              placeholder="Qty"
              className={styles.ingQty}
            />
            <input
              value={ing.unit}
              onChange={(e) => updateIngredient(index, 'unit', e.target.value)}
              placeholder="Unit"
              className={styles.ingUnit}
            />
            <select
              value={ing.category}
              onChange={(e) => updateIngredient(index, 'category', e.target.value)}
              className={styles.ingCategory}
            >
              <option value="">Auto</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
            {ingredients.length > 1 && (
              <button
                type="button"
                className={`btn-icon ${styles.removeBtn}`}
                onClick={() => removeIngredient(index)}
              >
                ×
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn btn-sm btn-outline" onClick={addIngredient}>
          + Add Ingredient
        </button>
      </div>

      <div className={styles.field}>
        <label>Notes (optional)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Cooking instructions, tips, etc."
          rows={3}
        />
      </div>

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary">
          {recipe?.id ? 'Update Recipe' : 'Save Recipe'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
