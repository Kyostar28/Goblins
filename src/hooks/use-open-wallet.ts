import { createContext, useContext } from "react";

/** Lets any game screen open the shared wallet modal. */
export const WalletModalContext = createContext<() => void>(() => {});

export function useOpenWallet() {
  return useContext(WalletModalContext);
}
