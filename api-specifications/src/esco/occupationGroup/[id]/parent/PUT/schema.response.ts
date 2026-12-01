import { SchemaObject } from "ajv";
import { _baseResponseSchema as OccupationGroupBaseResponseSchema } from "../../../../occupationGroup/_shared/schemas.base";

const _occupationGroupResponseSchema = JSON.parse(JSON.stringify(OccupationGroupBaseResponseSchema));
const requiredRefFields = ["id", "UUID", "code", "preferredLabel", "objectType"];
_occupationGroupResponseSchema.properties.parent.required = requiredRefFields;
_occupationGroupResponseSchema.properties.children.items.required = requiredRefFields;

const SchemaPUTResponse: SchemaObject = {
  $id: "/components/schemas/OccupationGroupParentResponseSchemaPUT",
  anyOf: [_occupationGroupResponseSchema],
};

export default SchemaPUTResponse;
