export const validateURL = (url: string) => {
  const regex = /^(https?:\/\/)?(www\.)?[^\s/$.?#]+\.[^\s]*$/;
  return regex.test(url);
};
