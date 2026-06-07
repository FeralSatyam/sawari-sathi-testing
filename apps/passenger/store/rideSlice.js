import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as rideService from '../services/rideService';

export const requestRide = createAsyncThunk(
  'ride/requestRide',
  async (payload, { rejectWithValue }) => {
    try {
      return await rideService.requestRide(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const cancelRide = createAsyncThunk(
  'ride/cancelRide',
  async ({ rideId, reason }, { rejectWithValue }) => {
    try {
      return await rideService.cancelRide(rideId, reason);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchFareEstimate = createAsyncThunk(
  'ride/fetchFareEstimate',
  async (params, { rejectWithValue }) => {
    try {
      return await rideService.getFareEstimate(params);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchRideHistory = createAsyncThunk(
  'ride/fetchRideHistory',
  async (page = 1, { rejectWithValue }) => {
    try {
      return await rideService.getRideHistory(page);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchNearbyDrivers = createAsyncThunk(
  'ride/fetchNearbyDrivers',
  async ({ lat, lng }, { rejectWithValue }) => {
    try {
      return await rideService.getNearbyDrivers(lat, lng);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  currentRide: null,
  rideStatus: 'idle',
  matchedDriver: null,
  pickup: null,
  destination: null,
  fareEstimate: null,
  rideType: 'bike',
  paymentMethod: 'cash',
  surgeMultiplier: 1,
  nearbyDrivers: [],
  rideHistory: [],
  historyPagination: { page: 1, totalPages: 1, total: 0 },
  recentDestinations: [],
  isLoading: false,
  error: null,
};

const rideSlice = createSlice({
  name: 'ride',
  initialState,
  reducers: {
    setPickup(state, action) {
      state.pickup = action.payload;
    },
    setDestination(state, action) {
      state.destination = action.payload;
      if (action.payload?.address) {
        const exists = state.recentDestinations.some(
          (d) => d.lat === action.payload.lat && d.lng === action.payload.lng
        );
        if (!exists) {
          state.recentDestinations = [
            action.payload,
            ...state.recentDestinations.slice(0, 2),
          ];
        }
      }
    },
    setRideType(state, action) {
      state.rideType = action.payload;
    },
    setPaymentMethod(state, action) {
      state.paymentMethod = action.payload;
    },
    setMatchedDriver(state, action) {
      state.matchedDriver = action.payload;
      state.rideStatus = 'matched';
    },
    updateRideStatus(state, action) {
      state.rideStatus = action.payload;
      if (state.currentRide) {
        state.currentRide.status = action.payload;
      }
    },
    setCurrentRide(state, action) {
      state.currentRide = action.payload;
      if (action.payload?.status) {
        state.rideStatus = action.payload.status;
      }
    },
    updateNearbyDrivers(state, action) {
      state.nearbyDrivers = action.payload;
    },
    setSurgeMultiplier(state, action) {
      state.surgeMultiplier = action.payload;
    },
    clearRide(state) {
      state.currentRide = null;
      state.rideStatus = 'idle';
      state.matchedDriver = null;
      state.fareEstimate = null;
      state.error = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(requestRide.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.rideStatus = 'searching';
      })
      .addCase(requestRide.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentRide = {
          _id: action.payload.tripId,
          finalFare: action.payload.fare,
          boardingOtp: action.payload.boardingOtp,
          status: 'searching',
          pickup: state.pickup,
          destination: state.destination,
          rideType: state.rideType,
          paymentMethod: state.paymentMethod,
        };
        state.rideStatus = 'searching';
      })
      .addCase(requestRide.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.rideStatus = 'idle';
      })
      .addCase(cancelRide.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(cancelRide.fulfilled, (state) => {
        state.isLoading = false;
        state.rideStatus = 'idle';
        state.currentRide = null;
        state.matchedDriver = null;
      })
      .addCase(cancelRide.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchFareEstimate.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFareEstimate.fulfilled, (state, action) => {
        state.isLoading = false;
        state.fareEstimate = action.payload;
        state.surgeMultiplier = action.payload.surgeMultiplier ?? 1;
      })
      .addCase(fetchFareEstimate.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchRideHistory.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchRideHistory.fulfilled, (state, action) => {
        state.isLoading = false;
        const { trips, pagination } = action.payload;
        if (pagination?.page > 1) {
          state.rideHistory = [...state.rideHistory, ...trips];
        } else {
          state.rideHistory = trips;
        }
        state.historyPagination = pagination;
      })
      .addCase(fetchRideHistory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchNearbyDrivers.fulfilled, (state, action) => {
        state.nearbyDrivers = action.payload;
      });
  },
});

export const {
  setPickup,
  setDestination,
  setRideType,
  setPaymentMethod,
  setMatchedDriver,
  updateRideStatus,
  setCurrentRide,
  updateNearbyDrivers,
  setSurgeMultiplier,
  clearRide,
  clearError,
} = rideSlice.actions;

export default rideSlice.reducer;
