const getFormattedDate = (date: Date): string => {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  const hour = date.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return `${day.toString().padStart(2, "0")}/${month.toString().padStart(2, "0")}/${year} ${hour}`;
};

export const getCurrentFormattedDate = () => getFormattedDate(new Date());
