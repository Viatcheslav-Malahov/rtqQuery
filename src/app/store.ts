import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { api } from '../services/api';

export const store = configureStore({
  reducer: {
    // RTK Query кладёт свой срез под ключом reducerPath
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefault) =>
    getDefault().concat(api.middleware),
});

// optional: повторный рефетч при фокусе/ре-онлайне
setupListeners(store.dispatch);

// инференные типы
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
