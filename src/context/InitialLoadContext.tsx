
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

interface InitialLoadContextType {
  isFirstLoad: boolean;
  setHasLoaded: () => void;
}

const InitialLoadContext = createContext<InitialLoadContextType>({
  isFirstLoad: true,
  setHasLoaded: () => {},
});

export const useInitialLoad = () => useContext(InitialLoadContext);

export const InitialLoadProvider = ({ children }: { children: React.ReactNode }) => {
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  useEffect(() => {
    // Check session storage to see if we've already loaded this session
    const hasLoadedSession = sessionStorage.getItem("hasLoadedDashboard");
    
    if (hasLoadedSession) {
      setIsFirstLoad(false);
    } else {
      // If not, set it after a brief delay (simulation of initial data fetch)
      // The actual components will call setHasLoaded when they are ready
      // But we set a timeout safety net
      const timer = setTimeout(() => {
        setHasLoaded();
      }, 3000); // Max 3 seconds of skeleton
      return () => clearTimeout(timer);
    }
  }, []);

  const setHasLoaded = () => {
    sessionStorage.setItem("hasLoadedDashboard", "true");
    setIsFirstLoad(false);
  };

  return (
    <InitialLoadContext.Provider value={{ isFirstLoad, setHasLoaded }}>
      {children}
    </InitialLoadContext.Provider>
  );
};
