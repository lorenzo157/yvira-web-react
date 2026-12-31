// Explanation sent by the API when it rejects the data (a text, or a list if several fields are wrong)
export const apiErrorMessage = (error: any, fallback: string): string => {
  const { status, data } = error?.response ?? {};
  if (!data?.message || status >= 500) return fallback;
  return Array.from(new Set([data.message].flat())).join(". ");
};
