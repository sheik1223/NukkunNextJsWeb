export const buildVendorApplicationFormData = (values) => {
  const formData = new FormData();
  formData.append("name", values.name ?? "");
  formData.append("email", values.email ?? "");
  formData.append("password", values.password ?? "");
  formData.append("confirm_password", values.confirm_password ?? "");
  formData.append("phone", values.phone ?? "");
  formData.append("zone_id", values.zone_id ?? "");
  formData.append("address", values.address ?? "");
  formData.append("latitude", values.latitude ?? "");
  formData.append("longitude", values.longitude ?? "");
  if (values.image) formData.append("image", values.image);
  return formData;
};
