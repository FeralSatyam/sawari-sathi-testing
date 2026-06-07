import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentLocation: null,
  heading: 0,
  accuracy: null,
  isTracking: false,
  driverLocation: null,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setCurrentLocation(state, action) {
      state.currentLocation = action.payload;
      if (action.payload?.heading != null) {
        state.heading = action.payload.heading;
      }
      if (action.payload?.accuracy != null) {
        state.accuracy = action.payload.accuracy;
      }
    },
    setDriverLocation(state, action) {
      state.driverLocation = action.payload;
    },
    setTracking(state, action) {
      state.isTracking = action.payload;
    },
    clearDriverLocation(state) {
      state.driverLocation = null;
    },
  },
});

export const {
  setCurrentLocation,
  setDriverLocation,
  setTracking,
  clearDriverLocation,
} = locationSlice.actions;

export default locationSlice.reducer;
