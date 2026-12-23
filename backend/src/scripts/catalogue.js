import PDF from "pdfkit";
import fs from "node:fs";
import sharp from "sharp";
const { products, settings } = JSON.parse(
  fs.readFileSync("assets/catalogue.json"),
);
const doc = new PDF({
  autoFirstPage: false,
  margin: 0,
  size: "A4",
  info: { Title: "Phoenix Mouldings | Trade Catalogue" },
});
doc.pipe(fs.createWriteStream("../frontend/public/catalogue.pdf"));
const logo = await sharp("../frontend/public/logo.svg")
  .resize(720)
  .png()
  .toBuffer();
for (let i = 0; i < products.length; i++) {
  const p = products[i],
    cell = i % 9;
  if (!cell) {
    doc.addPage().image(logo, 32, 30, { width: 170 });
    doc
      .fillColor("#d83c15")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text(
        "PRODUCT CATALOGUE    /    " +
          String(1 + Math.floor(i / 9)).padStart(2, "0"),
        370,
        45,
        { align: "right", width: 190 },
      );
    doc.moveTo(32, 78).lineTo(563, 78).strokeColor("#e8ded7").stroke();
    doc
      .fillColor("#423630")
      .font("Helvetica")
      .fontSize(10)
      .text(settings.email, 32, 802)
      .text(settings.phones[0], 386, 802, { align: "right", width: 177 });
  }
  const x = 32 + 180 * (cell % 3),
    y = 98 + Math.floor(cell / 3) * 230,
    f = p.images[0];
  const file =
    "assets/products/" +
    (typeof f === "string" ? f : "drive-" + f.drive + ".jpg");
  const pic = await sharp(file)
    .resize(480, 440, { fit: "inside" })
    .jpeg()
    .toBuffer();
  doc
    .roundedRect(x, y, 168, 148, 8)
    .fill("#f0f0f0")
    .image(pic, x + 4, y + 4, {
      fit: [160, 140],
      align: "center",
      valign: "center",
    });
  doc
    .fillColor("#241e19")
    .font("Helvetica-Bold")
    .fontSize(11)
    .text(p.name, x, y + 156, { width: 166 });
  doc
    .font("Helvetica")
    .fillColor("#a73514")
    .fontSize(9)
    .text(
      [
        p.code,
        p.capacity,
        p.packSize && "Set of " + p.packSize,
        p.category.toUpperCase(),
      ]
        .filter(Boolean)
        .join("  /  "),
      x,
      y + 187,
      { width: 168 },
    );
}
doc.end();
