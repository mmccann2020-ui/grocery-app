import { useState, useEffect, useCallback } from 'react';
import { client } from '../../utils/amplifyClient';
import Header from '../Layout/Header';
import RecipeForm from './RecipeForm';
import RecipeDetail from './RecipeDetail';
import styles from './RecipeList.module.css';

export default function RecipeList() {
  const [recipes, setRecipes] = useState([]);
  const [view, setView] = useState('list');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchRecipes = useCallback(async () => {
    try {
      const { data } = await client.models.Recipe.list();
      // Parse ingredients from JSON
      setRecipes(data.map((r) => ({
        ...r,
        ingredients: typeof r.ingredients === 'string'
          ? JSON.parse(r.ingredients)
          : r.ingredients || [],
      })));
    } catch (err) {
      console.error('Failed to fetch recipes:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  async function saveRecipe(recipe) {
    try {
      const payload = {
        name: recipe.name,
        servings: recipe.servings,
        notes: recipe.notes || '',
        ingredients: JSON.stringify(recipe.ingredients),
      };

      if (recipe.id && recipes.some((r) => r.id === recipe.id)) {
        // Update existing
        const { data: updated } = await client.models.Recipe.update({
          id: recipe.id,
          ...payload,
        });
        const parsed = {
          ...updated,
          ingredients: typeof updated.ingredients === 'string'
            ? JSON.parse(updated.ingredients)
            : updated.ingredients || [],
        };
        setRecipes((prev) => prev.map((r) => (r.id === parsed.id ? parsed : r)));
      } else {
        // Create new
        const { data: created } = await client.models.Recipe.create(payload);
        const parsed = {
          ...created,
          ingredients: typeof created.ingredients === 'string'
            ? JSON.parse(created.ingredients)
            : created.ingredients || [],
        };
        setRecipes((prev) => [parsed, ...prev]);
      }
    } catch (err) {
      console.error('Failed to save recipe:', err);
    }
    setView('list');
    setSelectedRecipe(null);
  }

  async function deleteRecipe(id) {
    try {
      await client.models.Recipe.delete({ id });
      setRecipes((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error('Failed to delete recipe:', err);
    }
    setView('list');
    setSelectedRecipe(null);
  }

  async function addIngredientsToList(ingredients) {
    try {
      await Promise.all(
        ingredients.map((ing) =>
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
      alert(`Added ${ingredients.length} items to your grocery list!`);
    } catch (err) {
      console.error('Failed to add ingredients to list:', err);
    }
  }

  const filtered = search
    ? recipes.filter(
        (r) =>
          r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.ingredients.some((i) => i.name.toLowerCase().includes(search.toLowerCase()))
      )
    : recipes;

  if (loading) {
    return <div className="empty-state"><p>Loading...</p></div>;
  }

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
          <p>No recipes match &quot;{search}&quot;</p>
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
