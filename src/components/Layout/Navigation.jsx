import { NavLink } from 'react-router-dom';
import styles from './Navigation.module.css';

export default function Navigation() {
  return (
    <nav className={styles.nav}>
      <NavLink to="/" className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ''}`} end>
        <span className={styles.icon}>🛒</span>
        <span className={styles.label}>List</span>
      </NavLink>
      <NavLink to="/meals" className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ''}`}>
        <span className={styles.icon}>📅</span>
        <span className={styles.label}>Meals</span>
      </NavLink>
      <NavLink to="/recipes" className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ''}`}>
        <span className={styles.icon}>📖</span>
        <span className={styles.label}>Recipes</span>
      </NavLink>
      <NavLink to="/budget" className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ''}`}>
        <span className={styles.icon}>💰</span>
        <span className={styles.label}>Budget</span>
      </NavLink>
    </nav>
  );
}
