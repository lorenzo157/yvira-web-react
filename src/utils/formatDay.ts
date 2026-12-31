// The dates of a project are only a day. Converting them to Date would show the day before in some time zones
export const formatDay = (value?: string | null): string => {
  const [year, month, day] = value?.slice(0, 10).split("-") ?? [];
  return day ? `${day}/${month}/${year}` : "—";
};
