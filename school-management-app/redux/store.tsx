import { configureStore, combineReducers } from "@reduxjs/toolkit";
import {getDataReducer} from "./getData";

const appReducer = combineReducers({
  getData: getDataReducer,
});

const rootReducer = (state, action) => {
  if (action.type === "RESET_APP") {
    state = undefined;
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
});