export function whatsappLink(number, companyName, items = [], customer = {}) {
  const lines = items.map(({ product: p, quantity }, i) =>
    [
      i + 1 + ". " + p.name,
      p.code && "Product Code: " + p.code,
      p.capacity && "Selected Size: " + p.capacity,
      p.packSize && "Pack: " + p.packSize,
      p.variant && "Model: " + p.variant,
      p.colour && "Colour: " + p.colour,
      "Quantity: " + quantity,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  const text = [
    "Hello " + companyName + ",",
    items.length
      ? "I am interested in the following products."
      : "I would like to know more about your products.",
    ...lines,
    customer.name && "Customer Name: " + customer.name,
    customer.phone && "Mobile Number: " + customer.phone,
    customer.city && "City: " + customer.city,
    "Please share wholesale pricing, availability and delivery details.",
  ]
    .filter(Boolean)
    .join("\n\n");
  return "https://wa.me/" + number + "?text=" + encodeURIComponent(text);
}
