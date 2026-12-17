export const appendRepeatOrderFields = (formData, { repeatType, dates }) => {
  formData.append("repeat_type", repeatType);
  formData.append("dates", JSON.stringify(dates ?? []));
};
