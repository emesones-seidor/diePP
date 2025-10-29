namespace my.documents;

using {
    cuid,
    managed,
    temporal
} from '@sap/cds/common';

entity DocumentExtractions : cuid, managed {
    documentId:String;
    empresa  : String;
    proveedor    : String;
    moneda    : String;
    importeTotal : Decimal(9,2);
}
