import { useState, useEffect, useCallback } from "react";
import { fetchNotifications } from "../api/notifications";

export function useNotifications(params = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // We stringify the params to correctly use it as a dependency
  const paramsString = JSON.stringify(params);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const parsedParams = JSON.parse(paramsString);
        const data = await fetchNotifications(parsedParams);
        if (isMounted) {
          setNotifications(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to fetch notifications");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [paramsString]);

  return { notifications, loading, error };
}

export function useViewedNotifications() {
  const [viewedIds, setViewedIds] = useState(() => {
    const stored = localStorage.getItem('viewed_notifications');
    return stored ? JSON.parse(stored) : [];
  });

  const markAsViewed = useCallback((id) => {
    setViewedIds(prev => {
      if (!prev.includes(id)) {
        const updated = [...prev, id];
        localStorage.setItem('viewed_notifications', JSON.stringify(updated));
        return updated;
      }
      return prev;
    });
  }, []);

  const isViewed = useCallback((id) => {
    return viewedIds.includes(id);
  }, [viewedIds]);

  return { viewedIds, markAsViewed, isViewed };
}
