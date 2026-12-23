export const TYPE_LABELS = {
  contact: "Message",
  quotation: "Quotation",
  whatsapp: "WhatsApp click",
};
export const STATUS_LABELS = {
  new: "New",
  contacted: "Contacted",
  closed: "Closed",
};

export const formatDate = (date) =>
  new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
