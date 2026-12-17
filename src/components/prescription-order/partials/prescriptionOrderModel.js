import { MOCK_REQUEST_DETAILS } from "./request-details/requestDetailsModel";

// TEMP: mock prescription orders — replace with the real API response once the
// endpoint ships. Delete this constant and flip `isMock` off in ../index.js.
const MOCK_PHARMACY = {
  store_name: "Wellness Pharma",
  logo_full_url: null,
  avg_rating: 4.5,
  delivery_charge: 5.99,
  available_items: 3,
  unavailable_items: 2,
  request_details: MOCK_REQUEST_DETAILS,
};

const buildMockResponses = (orderId, count) =>
  Array.from({ length: count }, (_, i) => ({
    ...MOCK_PHARMACY,
    id: `mock-${orderId}-pharmacy-${i + 1}`,
  }));

const buildMockImages = (orderId, count) =>
  Array.from({ length: count }, (_, i) => ({
    id: `mock-${orderId}-image-${i + 1}`,
    image_full_url: null,
  }));

export const MOCK_PRESCRIPTION_ORDERS = [
  {
    id: "mock-order-1",
    created_at: "2025-05-03T16:30:00",
    prescription_images: buildMockImages("order-1", 8),
    pharmacy_responses: buildMockResponses("order-1", 6),
  },
  {
    id: "mock-order-2",
    created_at: "2025-05-03T16:30:00",
    prescription_images: buildMockImages("order-2", 1),
    pharmacy_responses: [],
  },
  {
    id: "mock-order-3",
    created_at: "2025-05-03T16:30:00",
    prescription_images: buildMockImages("order-3", 1),
    pharmacy_responses: buildMockResponses("order-3", 3),
  },
];
