import { useState } from "react";
import Movie from "./components/Movie";

function App() {
  const [movies, setMovies] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getMovies = async (key, query = "") => {
    const path = query ? "search/movie" : "discover/movie";
    const url = new URL("https://api.themoviedb.org/3/" + path);
    url.searchParams.set("api_key", key);
    if (query) url.searchParams.set("query", query);
    else url.searchParams.set("sort_by", "popularity.desc");

    setLoading(true);
    setError("");
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (response.status === 401) {
        setApiKey("");
        setMovies([]);
        setError("Check your TMDB API key and try again.");
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!Array.isArray(data.results)) throw new Error();
      setApiKey(key);
      setMovies(data.results);
      setSearchTerm("");
    } catch {
      setError("Could not load movies. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (loading) return;
    const key = apiKey || event.currentTarget.elements.keyInput.value.trim();
    if (key) getMovies(key, searchTerm.trim());
  };

  return (
    <div className="App">
      <header>
        <form onSubmit={handleSubmit}>
          {apiKey ? (
            <input
              type="search"
              aria-label="Search movies"
              placeholder="Search"
              className="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              disabled={loading}
            />
          ) : (
            <input
              name="keyInput"
              type="password"
              autoComplete="off"
              aria-label="Your TMDB API key (v3)"
              placeholder="Your TMDB API key (v3)"
              className="search"
              required
              disabled={loading}
            />
          )}
          <button type="submit" disabled={loading}>
            {loading ? "Loading…" : apiKey ? "Search" : "Load movies"}
          </button>
        </form>
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="movie-wrapper">
        {movies.map((movie) => <Movie key={movie.id} {...movie} />)}
      </div>
    </div>
  );
}

export default App;
