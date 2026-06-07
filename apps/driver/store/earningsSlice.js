import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as earningsService from '../services/earningsService';

export const fetchEarnings = createAsyncThunk(
  'earnings/fetchEarnings',
  async (period = 'today', { rejectWithValue }) => {
    try {
      return await earningsService.getEarnings(period);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  today: null,
  week: null,
  month: null,
  selectedPeriod: 'today',
  isLoading: false,
  error: null,
};

const earningsSlice = createSlice({
  name: 'earnings',
  initialState,
  reducers: {
    setSelectedPeriod(state, action) {
      state.selectedPeriod = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEarnings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEarnings.fulfilled, (state, action) => {
        state.isLoading = false;
        const period = action.meta.arg || 'today';
        state[period] = action.payload;
      })
      .addCase(fetchEarnings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setSelectedPeriod, clearError } = earningsSlice.actions;

export default earningsSlice.reducer;
