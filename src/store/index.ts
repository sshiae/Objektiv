import { createContext, useContext } from "react";
import { rootStore } from "./RootStore";

export const RootStoreContext = createContext(rootStore);
export const RootStoreProvider = RootStoreContext.Provider;
export const useStore = () => useContext(RootStoreContext);
