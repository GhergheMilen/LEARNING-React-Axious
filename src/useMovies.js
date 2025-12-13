import { useState, useEffect } from "react";
import axios from "axios";

const MY_API_KEY = process.env.REACT_APP_MY_API_KEY;
export default function useMovies(query) {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function fetchMovies() {
      setIsLoading(true);
      setError("");
      try {
        const res = await axios.get(
          `http://www.omdbapi.com/?apikey=${MY_API_KEY}&s=${query}`,
          { signal: controller.signal }
        );
        if (res.data.Response === "False") {
          throw new Error("Movie not found");
        }
        if (res.data.Search) {
          setMovies(res.data.Search);
          setError("");
        }
        setIsLoading(false);
      } catch (err) {
        if (axios.isCancel(err)) {
          // console.log("⚠ ABORT FETCHING DATA: ", err);
          return;
        }
        console.log("❌ ERROR AT FETCHING DATA: ", err);
        setError(err.message);
        setIsLoading(false);
      }
    }

    if (query.length < 3) {
      setMovies([]);
      setError("");
      return;
    }
    fetchMovies();
    return () => {
      controller.abort();
    };
  }, [query]);
  return { movies, isLoading, error };
}
