const DocumentExtraction = require("./utils/DIE_Service");

module.exports = (srv) => {
  srv.on("getDocumentList", async (req) => {
    const documentExtraction = new DocumentExtraction();
    const response = documentExtraction.getDocumentListing();
    return response;
  });

  srv.on("uploadDocument", async (requestBodyArray) => {
    console.log(requestBodyArray);
    return {
      code: 1,
      message: "juice",
    };
  });
};
