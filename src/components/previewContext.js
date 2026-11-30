import { createContext, useContext } from 'react';

export const PreviewContext = createContext(null);

export const usePreview = () => useContext(PreviewContext);