import { createSlice } from "@reduxjs/toolkit";

// Prescription images state slice
const prescriptionSlice = createSlice({
  name: "prescription",
  initialState: {
    uploadedImages: [], // Base64/ file objects from upload
    savedImageNames: [], // Names from useGetSavedFiles
    instructions: "",
    isSubmitting: false,
    error: null,
    offerSelection: {
      requestId: null,
      offerId: null,
      selectedAlternativeIds: [],
    },
  },
  reducers: {
    setUploadedImages: (state, action) => {
      state.uploadedImages = action.payload;
    },
    addSavedImage: (state, action) => {
      state.savedImageNames = action.payload;
    },
    setPrescriptionInstructions: (state, action) => {
      state.instructions = action.payload;
    },
    clearPrescriptionState: (state) => {
      state.uploadedImages = [];
      state.savedImageNames = [];
      state.instructions = "";
    },
    setOfferSelection: (state, action) => {
      state.offerSelection = {
        requestId: action.payload?.requestId ?? null,
        offerId: action.payload?.offerId ?? null,
        selectedAlternativeIds: action.payload?.selectedAlternativeIds ?? [],
      };
    },
    clearOfferSelection: (state) => {
      state.offerSelection = {
        requestId: null,
        offerId: null,
        selectedAlternativeIds: [],
      };
    },
  },
});

export const {
  clearPrescriptionState,
  addSavedImage,
  setUploadedImages,
  setPrescriptionInstructions,
  setOfferSelection,
  clearOfferSelection,
} = prescriptionSlice.actions;

export default prescriptionSlice.reducer;
