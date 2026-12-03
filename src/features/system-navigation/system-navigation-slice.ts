import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type SystemNavigationState = {
  selectedSystemId: string | null;
};

const initialState: SystemNavigationState = {
  selectedSystemId: null,
};

const systemNavigationSlice = createSlice({
  name: "systemNavigation",
  initialState,
  reducers: {
    selectSystem: (state, action: PayloadAction<string | null>) => {
      state.selectedSystemId = action.payload;
    },
    systemSelectionCleared: () => initialState,
  },
});

export const { selectSystem, systemSelectionCleared } =
  systemNavigationSlice.actions;
export const systemNavigationReducer = systemNavigationSlice.reducer;
