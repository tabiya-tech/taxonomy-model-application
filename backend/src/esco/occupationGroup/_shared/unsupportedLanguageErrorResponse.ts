import { APIGatewayProxyResult } from "aws-lambda";
import { StatusCodes } from "server/httpUtils";
import { OccupationGroupLanguageValidationError } from "../services/occupationGroup.service.type";

type ErrorResponder<ErrorCode> = (
  statusCode: StatusCodes,
  errorCode: ErrorCode,
  message: string,
  details: string
) => APIGatewayProxyResult;

export function unsupportedLanguageErrorResponse<ErrorCode>(
  respond: ErrorResponder<ErrorCode>,
  errorCode: ErrorCode,
  error: OccupationGroupLanguageValidationError
): APIGatewayProxyResult {
  return respond(
    StatusCodes.BAD_REQUEST,
    errorCode,
    `Field '${error.field}' uses a language not available in this model`,
    `Unsupported language: '${error.language}'`
  );
}
