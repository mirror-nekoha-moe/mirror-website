import { createContext, useContext } from 'react';

export const QueueContext = createContext(null);

export const useQueue = () => useContext(QueueContext);