import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as rideService from '../services/rideService';

export const toggleOnlineStatus = createAsyncThunk(
  'online/toggleOnlineStatus',
  async (isOnline, { rejectWithValue }) => {
    try {
      return await rideService.updateDriverStatus(isOnline);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateDriverLocation = createAsyncThunk(
  'online/updateDriverLocation',
  async ({ lat, lng, heading }, { rejectWithValue }) => {
    try {
      return await rideService.updateDriverLocation(lat, lng, heading);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  isOnline: false,
  isAvailable: true,
  lastActiveAt: null,
  currentLocation: null,
  isLoading: false,
  error: null,
};

const onlineSlice = createSlice({
  name: 'online',
  initialState,
  reducers: {
    setOnline(state, action) {
      state.isOnline = action.payload;
    },
    setLocation(state, action) {
      state.currentLocation = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(toggleOnlineStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(toggleOnlineStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isOnline = action.payload.isOnline;
        state.isAvailable = action.payload.isAvailable;
        state.lastActiveAt = action.payload.lastActiveAt;
      })
      .addCase(toggleOnlineStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateDriverLocation.fulfilled, (state, action) => {
        if (action.meta?.arg) {
          state.currentLocation = action.meta.arg;
        }
      });
  },
});

export const { setOnline, setLocation, clearError } = onlineSlice.actions;

export default onlineSlice.reducer;
