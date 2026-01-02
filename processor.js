import PizZip from "pizzip";
import { Buffer } from "buffer";

export function processDocxFile(base64Content) {
  const buffer = Buffer.from(base64Content, "base64");
  const zip = new PizZip(buffer);

  const documentXmlPath = "word/document.xml";
  const documentXml = zip.file(documentXmlPath)?.asText();

  if (!documentXml) {
    throw new Error("Invalid DOCX file");
  }

  const wtRegex = /<w:t(?: [^>]*)?>([\s\S]*?)<\/w:t>/g;

  const newDocumentXml = documentXml.replace(wtRegex, (match, textContent) => {

    // 🔹 Rule 1: 10KT Studded Ring
    const krgMatch = textContent.match(
      /(\d+[\s\t]+)?KRG[A-Z0-9]*?(\d{4})[A-Z]?\s*\//i
    );
// 🔹 Rule 1: 14KT Studded Ring
/(\d+[\s\t]+)?KAX[A-Z0-9]*\s*\/\s*U/i
  );
  
    if (krgMatch) {
      const srNo = krgMatch[1] || "";
      const digits = krgMatch[2];
      const caratValue = parseInt(digits, 10) / 100;

      const newText = `${srNo}10KT Gold Stud Ring ${caratValue.toFixed(2)}ct`;
      const openTag = match.substring(0, match.indexOf(">") + 1);

      return `${openTag}${newText}</w:t>`;
    }

    // 🔹 Rule 2: 14KT Plain Ring
    const kaxMatch = textContent.match(
      /(\d+[\s\t]+)?KAX[A-Z0-9]*\s*\//i
    );

    if (kaxMatch) {
      const srNo = kaxMatch[1] || "";
      const newText = `${srNo}14KT Gold Plain Ring`;
      const openTag = match.substring(0, match.indexOf(">") + 1);

      return `${openTag}${newText}</w:t>`;
    }

    return match;
  });

  zip.file(documentXmlPath, newDocumentXml);
  return zip.generate({ type: "base64" });
}
