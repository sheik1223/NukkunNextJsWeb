const MODULE_LOADERS = {
  grocery: () => import("components/home/module-wise-components/Grocery"),
  pharmacy: () => import("components/home/module-wise-components/pharmacy/Pharmacy"),
  ecommerce: () => import("components/home/module-wise-components/ecommerce"),
  food: () => import("components/home/module-wise-components/food"),
  parcel: () => import("components/home/module-wise-components/parcel/Index"),
  rental: () => import("components/home/module-wise-components/rental/Rental"),
  "ride-share": () => import("components/home/module-wise-components/rideShare"),
  service: () => import("components/home/module-wise-components/service/Service"),
};

export const prefetchModuleComponent = (moduleType) => {
  MODULE_LOADERS[moduleType]?.();
};
