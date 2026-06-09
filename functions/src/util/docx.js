const fs = require("fs");
const docxTemplates = require("docx-templates");

async function template2Docx(templatePath, data = {}) {
  const template = fs.readFileSync(templatePath);
  return docxTemplates.createReport({
    cmdDelimiter: ["{", "}"],
    template,
    data,
  });
}

module.exports = {
  template2Docx,
};
