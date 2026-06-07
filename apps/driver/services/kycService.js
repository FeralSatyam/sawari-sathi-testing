import api, { unwrapResponse } from './api';
import { API_ENDPOINTS } from '../constants/api';

export async function getKycStatus() {
  const response = await api.get(API_ENDPOINTS.KYC.STATUS);
  return unwrapResponse(response);
}

export async function uploadDocument(endpoint, uri, fileName, mimeType) {
  const formData = new FormData();
  formData.append('file', {
    uri,
    name: fileName,
    type: mimeType,
  });

  const response = await api.post(endpoint, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return unwrapResponse(response);
}

export async function uploadNid(uri, fileName, mimeType) {
  return uploadDocument(API_ENDPOINTS.KYC.NID, uri, fileName, mimeType);
}

export async function uploadLicence(uri, fileName, mimeType) {
  return uploadDocument(API_ENDPOINTS.KYC.LICENCE, uri, fileName, mimeType);
}

export async function uploadBluebook(uri, fileName, mimeType) {
  return uploadDocument(API_ENDPOINTS.KYC.BLUEBOOK, uri, fileName, mimeType);
}

export async function uploadVehiclePhoto(uri, fileName, mimeType) {
  return uploadDocument(API_ENDPOINTS.KYC.VEHICLE_PHOTO, uri, fileName, mimeType);
}

export async function updateVehicleDetails(vehicleData) {
  const response = await api.post(API_ENDPOINTS.KYC.VEHICLE, vehicleData);
  return unwrapResponse(response);
}
