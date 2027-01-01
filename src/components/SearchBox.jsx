import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { getIndex } from "../lib/api.js";
import { artwork, dexNumber, pretty, toSlug } from "../lib/format.js";

function SearchBox() {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef(null);
  const navigate = useNavigate();

  const slug = toSlug(query);
  const matches = slug
    ? index
        .filter((p) => p.name.includes(slug) || String(p.id) === slug)
        .sort((a, b) => b.name.startsWith(slug) - a.name.startsWith(slug))
        .slice(0, 6)
    : [];
  const showList = open && matches.length > 0;

  // Press "/" anywhere to jump to the search field.
  useEffect(() => {
    function onKey(e) {
      if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) {
        e.preventDefault();
        input.current.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function loadSuggestions() {
    // If this fails, searching by exact name or number still works.
    getIndex().then(setIndex, () => {});
  }

  function go(name) {
    if (!name) return;
    navigate(`/pokemon/${encodeURIComponent(name)}`);
    setQuery("");
    setOpen(false);
    setActive(-1);
    input.current.blur();
  }

  function onSubmit(e) {
    e.preventDefault();
    go(showList && active >= 0 ? matches[active].name : slug);
  }

  function onKeyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      const count = matches.length + 1; // one extra slot means "nothing selected"
      setOpen(true);
      setActive((i) => ((i + 1 + step + count) % count) - 1);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <form className="search" role="search" onSubmit={onSubmit}>
      <input
        ref={input}
        type="text"
        name="search"
        placeholder="search"
        aria-label="Search by name or number"
        autoComplete="off"
        role="combobox"
        aria-expanded={showList}
        aria-controls="suggestions"
        aria-activedescendant={showList && active >= 0 ? `suggestion-${active}` : undefined}
        value={query}
        onFocus={() => {
          loadSuggestions();
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
      />
      <button type="submit" className="btn primary">Search</button>
      {showList && (
        <ul id="suggestions" role="listbox" className="suggestions">
          {matches.map((p, i) => (
            <li
              key={p.id}
              id={`suggestion-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown, so the choice lands before the input blurs
              onMouseDown={(e) => {
                e.preventDefault();
                go(p.name);
              }}
            >
              <img src={artwork(p.id)} alt="" width="36" height="36" />
              <span>{pretty(p.name)}</span>
              <small>{dexNumber(p.id)}</small>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

export default SearchBox;
