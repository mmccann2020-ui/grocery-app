import { useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import Header from '../Layout/Header';
import RecipeForm from './RecipeForm';
import RecipeDetail from './RecipeDetail';
import styles from './RecipeList.module.css';

export default function RecipeList() {
  const [recipes, setRecipes] = useLocalStorage('recipes', []);
  const [groceryItems, setGroceryItems] = useLocalStorage('groceryItems', []);
  const [view, setView] = useState('list'); // list | add | edit | detail
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [search, setSearch] = useState('');

  function saveRecipe(recipe) {
    setRecipes((prev) => {
      const existing = prev.findIndex((r) => r.id === recipe.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = recipe;
        return updated;
      }
      return [recipe, ...prev];
    });
    setView('list');
    setSelectedRecipe(null);
  }

  function deleteRecipe(id) {
    setRecipes((prev) => prev.filter((r) => r.id !== id));
    setView('list');
    setSelectedRecipe(null);
  }

  function addIngredientsToList(ingredients) {
    const newItems = ingredients.map((ing) => ({
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      name: ing.name,
      quantity: ing.quantity || '1',
      category: ing.category,
      price: null,
      checked: false,
      dateAdded: new Date().toISOString(),
    }));
    setGroceryItems((prev) => [...newItems, ...prev]);
    alert(`Added ${ingredients.length} items to your grocery list!`);
  }

  const filtered = search
    ? recipes.filter(
        (r) =>
          r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.ingredients.some((i) => i.name.toLowerCase().includes(search.toLowerCase()))
      )
    : recipes;

  if (view === 'add' || view === 'edit') {
    return (
      <div>
        <Header title={view === 'edit' ? 'Edit Recipe' : 'New Recipe'} />
        <RecipeForm
          recipe={view === 'edit' ? selectedRecipe : null}
          onSave={saveRecipe}
          onCancel={() => {
            setView('list');
            setSelectedRecipe(null);
          }}
        />
      </div>
    );
  }

  if (view === 'detail' && selectedRecipe) {
    return (
      <div>
        <Header title="Recipe" />
        <RecipeDetail
          recipe={selectedRecipe}
          onEdit={(recipe) => {
            setSelectedRecipe(recipe);
            setView('edit');
          }}
          onDelete={deleteRecipe}
          onAddToList={addIngredientsToList}
          onBack={() => {
            setView('list');
            setSelectedRecipe(null);
          }}
        />
      </div>
    );
  }

  return (
    <div>
      <Header
        title="Recipes"
        actions={
          <button className="btn btn-sm btn-primary" onClick={() => setView('add')}>
            + New
          </button>
        }
      />

      {recipes.length > 2 && (
        <div className={styles.searchBar}>
          <input
            type="text"
            placeholder="Search recipes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {recipes.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📖</span>
          <p>No recipes yet. Add your favorite meals to quickly build grocery lists!</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>No recipes match "{search}"</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filtered.map((recipe) => (
            <button
              key={recipe.id}
              className={styles.card}
              onClick={() => {
                setSelectedRecipe(recipe);
                setView('detail');
              }}
            >
              <span className={styles.cardName}>{recipe.name}</span>
              <span className={styles.cardMeta}>
                {recipe.ingredients.length} ingredients &middot; {recipe.servings} servings
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
