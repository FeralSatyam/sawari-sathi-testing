import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as rideService from '../services/rideService';

export const acceptRide = createAsyncThunk(
  'trip/acceptRide',
  async (tripId, { rejectWithValue }) => {
    try {
      return await rideService.acceptRide(tripId);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const declineRide = createAsyncThunk(
  'trip/declineRide',
  async (tripId, { rejectWithValue }) => {
    try {
      return await rideService.declineRide(tripId);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const verifyBoardingOtp = createAsyncThunk(
  'trip/verifyBoardingOtp',
  async ({ tripId, otp }, { rejectWithValue }) => {
    try {
      return await rideService.verifyBoardingOtp(tripId, otp);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateTripStatus = createAsyncThunk(
  'trip/updateTripStatus',
  async ({ tripId, status }, { rejectWithValue }) => {
    try {
      return await rideService.updateTripStatus(tripId, status);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  currentTrip: null,
  incomingRequest: null,
  tripStatus: 'idle',
  passenger: null,
  isLoading: false,
  error: null,
};

const tripSlice = createSlice({
  name: 'trip',
  initialState,
  reducers: {
    setIncomingRequest(state, action) {
      state.incomingRequest = action.payload;
    },
    clearIncomingRequest(state) {
      state.incomingRequest = null;
    },
    setCurrentTrip(state, action) {
      state.currentTrip = action.payload;
      if (action.payload?.status) {
        state.tripStatus = action.payload.status;
      }
    },
    setPassenger(state, action) {
      state.passenger = action.payload;
    },
    updateStatus(state, action) {
      state.tripStatus = action.payload;
      if (state.currentTrip) {
        state.currentTrip.status = action.payload;
      }
    },
    clearTrip(state) {
      state.currentTrip = null;
      state.incomingRequest = null;
      state.tripStatus = 'idle';
      state.passenger = null;
      state.error = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(acceptRide.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(acceptRide.fulfilled, (state, action) => {
        state.isLoading = false;
        state.incomingRequest = null;
        state.currentTrip = action.payload.trip;
        state.passenger = action.payload.passengerDetails ?? null;
        state.tripStatus = 'matched';
      })
      .addCase(acceptRide.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(declineRide.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(declineRide.fulfilled, (state) => {
        state.isLoading = false;
        state.incomingRequest = null;
      })
      .addCase(declineRide.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(verifyBoardingOtp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyBoardingOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTrip = action.payload.trip;
        state.tripStatus = 'in_progress';
      })
      .addCase(verifyBoardingOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateTripStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateTripStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTrip = action.payload.trip;
        state.tripStatus = action.payload.trip?.status ?? state.tripStatus;
      })
      .addCase(updateTripStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setIncomingRequest,
  clearIncomingRequest,
  setCurrentTrip,
  setPassenger,
  updateStatus,
  clearTrip,
  clearError,
} = tripSlice.actions;

export default tripSlice.reducer;
