import { createSlice } from "@reduxjs/toolkit";
import {
  addCompletedInterestModuleId,
  clearCompletedInterestModuleIds,
  getCompletedInterestModuleIds,
  setCompletedInterestModuleIds,
} from "helper-functions/interestModuleIds";

const initialState = {
  selectedCategories: [],
  storeSelectedItems: [],
  storeSelectedItems2: [],
  filterData: [],
  rating_count: 0,
  selectedBrands: [],
  interestId: [],
  existingModuleId: getCompletedInterestModuleIds(),
};

export const categoryIdsSlice = createSlice({
  name: "categoryids",
  initialState,
  reducers: {
    setSelectedCategories: (state, action) => {
      state.selectedCategories = action.payload;
    },
    setStoreSelectedItems: (state, action) => {
      state.storeSelectedItems = action.payload;
    },
    setStoreSelectedItems2: (state, action) => {
      state.storeSelectedItems2 = action.payload;
    },
    setFilterData: (state, action) => {
      state.filterData = action.payload;
    },
    setSelectedBrands: (state, action) => {
      state.selectedBrands = action.payload;
    },
    setRating_Count: (state, action) => {
      state.rating_count = action.payload;
    },
    setInterestId: (state, action) => {
      state.interestId = action.payload;
    },
    setExistingModuleIds: (state, action) => {
      state.existingModuleId = [...state.existingModuleId, action.payload];
      addCompletedInterestModuleId(action.payload);
    },
    syncExistingModuleIds: (state, action) => {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      state.existingModuleId = incoming;
      setCompletedInterestModuleIds(incoming);
    },
    clearExistingModuleIds: (state) => {
      state.existingModuleId = [];
      clearCompletedInterestModuleIds();
    },
  },
});

// Action creators are generated for each case reducer function
export const {
  setInterestId,
  setRating_Count,
  setSelectedCategories,
  setStoreSelectedItems,
  setFilterData,
  setSelectedBrands,
  setStoreSelectedItems2,
  setExistingModuleIds,
  syncExistingModuleIds,
  clearExistingModuleIds,
} = categoryIdsSlice.actions;
export default categoryIdsSlice.reducer;
