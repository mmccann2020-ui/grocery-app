import { useState, useRef, useEffect } from 'react';
import { CATEGORIES, guessCategory, getCommonItemNames } from '../../data/categories';
import styles from './AddItem.module.css';

const commonItems = getCommonItemNames();

export default function AddItem({ onAdd }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  useEffect(() => {
    if (name.length >= 2) {
      const lower = name.toLowerCase();
      const matches = commonItems
        .filter((item) => item.includes(lower))
        .slice(0, 6);
      setSuggestions(matches);
      setShowSuggestions(matches.length > 0);
      setSelectedIndex(-1);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [name]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;

    const itemCategory = category || guessCategory(name);
    onAdd({
      name: name.trim(),
      quantity: quantity.trim() || '1',
      category: itemCategory,
    });

    setName('');
    setQuantity('');
    setCategory('');
    setSuggestions([]);
    setShowSuggestions(false);
    inputRef.current?.focus();
  }

  function selectSuggestion(item) {
    setName(item);
    setCategory(guessCategory(item));
    setShowSuggestions(false);
    inputRef.current?.focus();
  }

  function handleKeyDown(e) {
    if (!showSuggestions) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      selectSuggestion(suggestions[selectedIndex]);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.inputRow}>
        <div className={styles.nameWrapper}>
          <input
            ref={inputRef}
            type="text"
            placeholder="Add an item..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            className={styles.nameInput}
          />
          {showSuggestions && (
            <ul className={styles.suggestions} ref={suggestionsRef}>
              {suggestions.map((item, i) => (
                <li
                  key={item}
                  className={`${styles.suggestion} ${i === selectedIndex ? styles.selected : ''}`}
                  onMouseDown={() => selectSuggestion(item)}
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
        <input
          type="text"
          placeholder="Qty"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className={styles.qtyInput}
        />
        <button type="submit" className={`btn btn-primary ${styles.addBtn}`}>
          +
        </button>
      </div>
      <div className={styles.categoryRow}>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={styles.categorySelect}
        >
          <option value="">Auto-detect aisle</option>
          {CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
      </div>
    </form>
  );
}
