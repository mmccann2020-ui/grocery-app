import { Amplify } from 'aws-amplify';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Layout/Navigation';
import GroceryList from './components/GroceryList/GroceryList';
import MealPlanner from './components/MealPlanner/MealPlanner';
import RecipeList from './components/Recipes/RecipeList';
import BudgetTracker from './components/Budget/BudgetTracker';
import AuthGuard from './components/Auth/AuthGuard';
import outputs from '../amplify_outputs.json';
import './App.css';

Amplify.configure(outputs);

export default function App() {
  return (
    <AuthGuard>
      <div className="app">
        <Routes>
          <Route path="/" element={<GroceryList />} />
          <Route path="/meals" element={<MealPlanner />} />
          <Route path="/recipes" element={<RecipeList />} />
          <Route path="/budget" element={<BudgetTracker />} />
        </Routes>
        <Navigation />
      </div>
    </AuthGuard>
  );
}
