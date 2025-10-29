@protocol: [
    'rest',
    'odata-v4'
]
service DocumentInformationExtractionService @(impl: 'srv/die-service.js') {

    @open
    type dynamic {};


    function getDocumentList()                                           returns dynamic;
    action   uploadDocument(requestBodyArray : dynamic)                                    returns dynamic;


}
