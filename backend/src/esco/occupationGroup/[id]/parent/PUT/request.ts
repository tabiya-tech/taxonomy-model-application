import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { errorResponse, StatusCodes, STD_ERRORS_RESPONSES } from "server/httpUtils";
import { ajvInstance, ParseValidationError } from "validator";
import { ValidateFunction } from "ajv";
import OccupationGroupAPISpecs from "api-specifications/esco/occupationGroup";
import OccupationGroupParentPUTAPISpecs from "api-specifications/esco/occupationGroup/[id]/parent/PUT";

export function parseAndValidatePUTRequest(
  event: APIGatewayProxyEvent
): OccupationGroupAPISpecs.OccupationGroup.Parent.PUT.Types.Request.Payload | APIGatewayProxyResult {
  const contentType = Object.entries(event.headers ?? {}).find(([key]) => key.toLowerCase() === "content-type")?.[1];
  if (contentType?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return STD_ERRORS_RESPONSES.UNSUPPORTED_MEDIA_TYPE_ERROR;
  }

  if (event.body == null) {
    return STD_ERRORS_RESPONSES.MALFORMED_BODY_ERROR("Body is empty");
  }

  const maxPayloadLength = OccupationGroupParentPUTAPISpecs.Constants.MAX_PUT_PAYLOAD_LENGTH;
  if (event.body.length > maxPayloadLength) {
    return STD_ERRORS_RESPONSES.TOO_LARGE_PAYLOAD_ERROR(`Expected maximum length is ${maxPayloadLength}`);
  }

  let payload: OccupationGroupAPISpecs.OccupationGroup.Parent.PUT.Types.Request.Payload;
  try {
    payload = JSON.parse(event.body);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return STD_ERRORS_RESPONSES.MALFORMED_BODY_ERROR(errorMessage);
  }

  const validateFunction = ajvInstance.getSchema(
    OccupationGroupAPISpecs.OccupationGroup.Parent.PUT.Schemas.Request.Payload.$id as string
  ) as ValidateFunction;

  const isValid = validateFunction(payload);
  if (!isValid) {
    const errorDetail = ParseValidationError(validateFunction.errors);
    const errors = validateFunction.errors ?? [];
    const hasErrorFor = (field: string): boolean =>
      errors.some(
        (error) =>
          error.instancePath === `/${field}` ||
          (error.params as { missingProperty?: string } | undefined)?.missingProperty === field
      );

    // Return the operation-specific codes advertised in the API specification instead of a generic one.
    if (hasErrorFor("id")) {
      return errorResponse(
        StatusCodes.BAD_REQUEST,
        OccupationGroupParentPUTAPISpecs.Enums.Status400.ErrorCodes.INVALID_PARENT_ID,
        "Invalid parent occupation group id",
        errorDetail
      );
    }
    if (hasErrorFor("objectType")) {
      return errorResponse(
        StatusCodes.BAD_REQUEST,
        OccupationGroupParentPUTAPISpecs.Enums.Status400.ErrorCodes.INVALID_PARENT_TYPE,
        "Invalid parent occupation group type",
        errorDetail
      );
    }
    return STD_ERRORS_RESPONSES.INVALID_JSON_SCHEMA_ERROR(errorDetail);
  }

  return payload;
}
