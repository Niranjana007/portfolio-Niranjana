import { createContext, useContext } from 'react';

/** Seconds the hero should wait so its entrance plays after the loader curtain lifts. */
export const IntroDelayContext = createContext(0);
export const useIntroDelay = () => useContext(IntroDelayContext);
