export const RATING_LABELS = ["Poor", "Fair", "Average", "Good", "Excellent"];

export const REVIEW_VARIANTS = {
  store: {
    title: "Rate Your Store",
    heading: "How was your experience with this store?",
    description: "Your feedback helps this store improve its service.",
    imageRadius: "50%",
    strongCaption: false,
  },
  deliveryman: {
    title: "Rate Your Deliveryman",
    heading: "How was your delivery experience?",
    description: "Your feedback helps improve the delivery experience.",
    imageRadius: "50%",
    strongCaption: false,
  },
  order: {
    title: "Rate Your Order",
    heading: "How was the item?",
    description: "Submit your valuable feedback for the items",
    imageRadius: "8px",
    strongCaption: true,
  },
  service: {
    title: "Rate Your Service",
    heading: "How was the service?",
    description: "Submit your valuable feedback for the services",
    imageRadius: "8px",
    strongCaption: false,
  },
  vehicle: {
    title: "Rate Your Vehicle",
    heading: "How was the vehicle?",
    description: "Submit your valuable feedback for the vehicles",
    imageRadius: "8px",
    strongCaption: false,
  },
};

export const getReviewVariants = (moduleType) =>
  moduleType === "pharmacy" ? ["store", "deliveryman"] : ["order", "deliveryman"];
