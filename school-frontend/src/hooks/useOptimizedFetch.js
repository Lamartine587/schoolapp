import { useState, useEffect, useRef } from 'react';

export const useOptimizedFetch = (fetchFunction, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const cacheKey = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const result = await fetchFunction();
        setData(result);
        
        // Cache the result
        cacheKey.current = JSON.stringify(dependencies);
        sessionStorage.setItem(cacheKey.current, JSON.stringify(result));
        
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    // Check cache first
    const currentCacheKey = JSON.stringify(dependencies);
    const cachedData = sessionStorage.getItem(currentCacheKey);
    
    if (cachedData) {
      setData(JSON.parse(cachedData));
      setLoading(false);
    } else {
      fetchData();
    }
  }, dependencies);

  return { data, loading, error };
};