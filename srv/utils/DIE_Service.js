require("dotenv").config();
const SapCfAxios = require("sap-cf-axios").default;
const FormData = require("form-data");

const axiosDIE = SapCfAxios(
  process.env.DESTINATION_DOCUMENT_INFORMATION_EXTRACTION
);

class DocumentExtraction {
  getDocumentListing = async () => {
    const url = `/document/jobs`;
    try {
      const oResponse = await axiosDIE({
        method: "GET",
        url: url,
        params: {
          limit: 10,
        },
        headers: {
          "Content-Type": "application/json",
        },
      });

      return oResponse.data;
    } catch (error) {
      return error;
    }
  };
  uploadDocument = async (req) => {
    const form = new FormData();
    const buffer = Buffer.from(req.data, "base64");

    form.append("file", buffer, {
      filename: req.fileName,
      contentType: "application/pdf",
    });

    const options = {
      schemaName: "SAP_invoice_schema",
      clientId: "default",
      documentType: "invoice",
      receivedDate: "2025-04-11",
      enrichment: {
        sender: { top: "5", type: "businessEntity", subtype: "supplier" },
        employee: { type: "employee" },
      },
    };

    const authorization = await this.getToken();
    console.log(authorization);
    form.append("options", JSON.stringify(options));
    let url = "document/jobs";
    let oResponse = null;
    try {
      oResponse = await axiosDIE({
        method: "POST",
        url: url,
        data: form,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: authorization,
        },
      });
    } catch (error) {
      return error;
    }
    return oResponse;
  };

  delayFunction = async (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
  };

  // Uso con async/await
  delay = async (req) => {
    console.log("Inicio");
    await this.delayFunction(req); // espera 2 segundos
    console.log(`Pasaron ${req / 1000} segundos`);
  };
  getDocumentStatus = async (req) => {
    const authorization = await this.getToken();
    console.log(authorization);
    let documentId = req;
    let url = `document/jobs/${documentId}`;
    let oResponse = null;
    try {
      oResponse = await axiosDIE({
        method: "GET",
        url: url,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: authorization,
        },
      });
    } catch (error) {
      return error;
    }
    return oResponse;
  };

  getDocumentExtractions = async (req) => {
    const authorization = await this.getToken();
    console.log(authorization);
    let documentId = "c4e3b308-f022-42d8-aee2-c719a0944e38";
    let url = `document/jobs/${documentId}`;
    let oResponse = null;
    try {
      oResponse = await axiosDIE({
        method: "GET",
        url: url,
        params: {
          extractedValues: true,
        },
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: authorization,
        },
      });
    } catch (error) {
      return error;
    }
    return oResponse;
  };
}

module.exports = DocumentExtraction;
