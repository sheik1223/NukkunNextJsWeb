// TEMP: mock request details - replace with the real API response once the endpoint ships
export const MOCK_REQUEST_DETAILS = {
  available: [
    {
      id: "mock-available-1",
      name: "Cetirizine 10mg",
      image_full_url: null,
      price: 8,
      original_price: 20,
      unit: "strip",
    },
    {
      id: "mock-available-2",
      name: "Loratadine 10mg",
      image_full_url: null,
      price: 6.5,
      original_price: 15,
      unit: "strip",
    },
    {
      id: "mock-available-3",
      name: "Fexofenadine 120mg",
      image_full_url: null,
      price: 12,
      original_price: 24,
      unit: "strip",
    },
  ],
  unavailable: [
    {
      id: "mock-unavailable-1",
      name: "Paracetamol 250mg",
      image_full_url: null,
      price: 10,
      original_price: 25,
      unit: "strip",
      alternatives: [],
    },
    {
      id: "mock-unavailable-2",
      name: "Paracetamol 250mg",
      image_full_url: null,
      price: 10,
      original_price: 25,
      unit: "strip",
      alternatives: [
        {
          id: "mock-alternative-2",
          name: "Napa Extend 250mg",
          image_full_url: null,
          price: 20,
          unit: "strip",
        },
      ],
    },
  ],
};
