import { useEffect, useEffectEvent } from "react";

// Run the initial request once per page, even when the loader changes.
function usePageLoad(loadData) {
  const load = useEffectEvent(loadData);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (active) load();
    });

    return () => {
      active = false;
    };
  }, []);
}

export default usePageLoad;
