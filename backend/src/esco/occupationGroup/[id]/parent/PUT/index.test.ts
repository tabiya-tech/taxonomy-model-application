import "_test_utilities/consoleMock";

import { APIGatewayProxyEvent } from "aws-lambda";
import OccupationGroupAPISpecs from "api-specifications/esco/occupationGroup";
import OccupationGroupParentPUTAPISpecs from "api-specifications/esco/occupationGroup/[id]/parent/PUT";
import ErrorAPISpecs from "api-specifications/error";
import * as authenticatorModule from "auth/authorizer";
import * as responseModule from "./response";
import { OccupationGroupParentPUTController, handler } from "./index";
import { getServiceRegistry, ServiceRegistry } from "server/serviceRegistry/serviceRegistry";
import { HTTP_VERBS, StatusCodes, STD_ERRORS_RESPONSES } from "server/httpUtils";
import { IOccupationGroupService } from "esco/occupationGroup/services/occupationGroup.service.type";
import {
  OccupationGroupModelValidationError,
  SetOccupationGroupParentError,
  SetOccupationGroupParentErrorCode,
} from "esco/occupationGroup/services/occupationGroup.service.type";
import { ModelForOccupationGroupValidationErrorCode } from "esco/occupationGroup/_shared/OccupationGroup.types";
import { usersRequestContext } from "_test_utilities/dataModel";
import * as config from "server/config/config";
import { ObjectTypes } from "esco/common/objectTypes";
import { getMockStringId } from "_test_utilities/mockMongoId";
import { getIOccupationGroupMockData } from "esco/occupationGroup/_shared/testDataHelper";

jest.mock("server/serviceRegistry/serviceRegistry");
jest.mock("./response");
jest.mock("validator", () => ({
  ajvInstance: {
    getSchema: jest.fn(),
  },
  ParseValidationError: jest.fn().mockReturnValue("validation error"),
}));

const mockGetServiceRegistry = jest.mocked(getServiceRegistry);
const mockTransform = jest.mocked(responseModule.transformParent);
const checkRole = jest.spyOn(authenticatorModule, "checkRole");
checkRole.mockResolvedValue(true);

describe("OccupationGroupParentPUTController", () => {
  const getResourcesBaseUrlSpy = jest.spyOn(config, "getResourcesBaseUrl");

  function getMockGetSchema() {
    return jest.requireMock("validator").ajvInstance.getSchema as jest.Mock;
  }

  function buildValidEvent(overrides: Partial<APIGatewayProxyEvent> = {}): APIGatewayProxyEvent {
    const modelId = getMockStringId(1);
    const id = getMockStringId(2);
    return {
      httpMethod: HTTP_VERBS.PUT,
      path: `/models/${modelId}/occupationGroups/${id}/parent`,
      pathParameters: { modelId, id },
      headers: { "Content-Type": "application/json" },
      requestContext: usersRequestContext.REGISTED_USER,
      body: JSON.stringify({
        id: getMockStringId(3),
        objectType: OccupationGroupParentPUTAPISpecs.Enums.ObjectTypes.ISCOGroup,
      }),
      ...overrides,
    } as unknown as APIGatewayProxyEvent;
  }

  beforeEach(() => {
    jest.clearAllMocks();
    checkRole.mockResolvedValue(true);
    getResourcesBaseUrlSpy.mockReturnValue("https://resources.example.com");
    getMockGetSchema().mockReturnValue(jest.fn().mockReturnValue(true) as never);

    const mockServiceRegistry = {
      occupationGroup: {
        create: jest.fn(),
        setParent: jest.fn(),
        findById: jest.fn(),
        findParent: jest.fn(),
        findPaginated: jest.fn(),
        searchPaginated: jest.fn(),
        validateModelForOccupationGroup: jest.fn(),
        findChildren: jest.fn(),
        getHistory: jest.fn(),
        update: jest.fn(),
        patch: jest.fn(),
      } as IOccupationGroupService,
    } as unknown as ServiceRegistry;
    mockGetServiceRegistry.mockReturnValue(mockServiceRegistry);
  });

  describe("Security tests", () => {
    test("should respond with FORBIDDEN status code if a user is not a model manager", async () => {
      checkRole.mockResolvedValue(false);
      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.FORBIDDEN);
    });
  });

  describe("Route validation tests", () => {
    test("should respond with BAD_REQUEST when route path does not match", async () => {
      const event = buildValidEvent({ path: "/invalid/route", pathParameters: {} });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      expect(JSON.parse(actualResponse.body)).toEqual({
        errorCode: ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA,
        message: "Route did not match",
        details: "",
      });
    });

    test("should respond with BAD_REQUEST when event path is undefined", async () => {
      const { path: _, ...eventWithoutPath } = buildValidEvent();
      const actualResponse = await new OccupationGroupParentPUTController().put(
        eventWithoutPath as APIGatewayProxyEvent
      );
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      expect(JSON.parse(actualResponse.body)).toEqual({
        errorCode: ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA,
        message: "Route did not match",
        details: "",
      });
    });

    test("should respond with BAD_REQUEST when path parameters fail ajv validation", async () => {
      const pathParamSchemaId = OccupationGroupAPISpecs.OccupationGroup.Schemas.Request.Param.Payload.$id as string;
      const bodySchemaId = OccupationGroupAPISpecs.OccupationGroup.Parent.PUT.Schemas.Request.Payload.$id as string;
      getMockGetSchema().mockImplementation(
        (schemaId: string) => jest.fn().mockReturnValue(schemaId === pathParamSchemaId ? false : true) as never
      );

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());

      expect(getMockGetSchema()).toHaveBeenCalledWith(pathParamSchemaId);
      expect(getMockGetSchema()).not.toHaveBeenCalledWith(bodySchemaId);
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
    });

    test("should respond with INVALID_OCCUPATION_GROUP_ID when the child id in the path is malformed", async () => {
      const modelId = getMockStringId(1);
      getMockGetSchema().mockImplementation(
        (schemaId: string) =>
          jest
            .fn()
            .mockReturnValue(
              schemaId === OccupationGroupAPISpecs.OccupationGroup.Schemas.Request.Param.Payload.$id ? false : true
            ) as never
      );

      const actualResponse = await new OccupationGroupParentPUTController().put(
        buildValidEvent({
          path: `/models/${modelId}/occupationGroups/not-an-object-id/parent`,
          pathParameters: { modelId, id: "not-an-object-id" },
        })
      );

      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      expect(JSON.parse(actualResponse.body).errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status400.ErrorCodes.INVALID_OCCUPATION_GROUP_ID
      );
    });
  });

  describe("Request body validation tests", () => {
    test("should respond with UNSUPPORTED_MEDIA_TYPE if Content-Type is missing", async () => {
      const event = buildValidEvent({ headers: {} });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse).toEqual(STD_ERRORS_RESPONSES.UNSUPPORTED_MEDIA_TYPE_ERROR);
    });

    test("should respond with UNSUPPORTED_MEDIA_TYPE if headers are undefined", async () => {
      const event = buildValidEvent({ headers: undefined });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse).toEqual(STD_ERRORS_RESPONSES.UNSUPPORTED_MEDIA_TYPE_ERROR);
    });

    test("should respond with UNSUPPORTED_MEDIA_TYPE if Content-Type is not application/json", async () => {
      const event = buildValidEvent({ headers: { "Content-Type": "text/html" } });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse).toEqual(STD_ERRORS_RESPONSES.UNSUPPORTED_MEDIA_TYPE_ERROR);
    });

    test("should respond with UNSUPPORTED_MEDIA_TYPE if Content-Type is a subtype like application/json-patch+json", async () => {
      const event = buildValidEvent({ headers: { "Content-Type": "application/json-patch+json" } });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse).toEqual(STD_ERRORS_RESPONSES.UNSUPPORTED_MEDIA_TYPE_ERROR);
    });

    test("should accept Content-Type with lowercase header name", async () => {
      const event = buildValidEvent({
        headers: { "content-type": "application/json" },
      });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse.statusCode).toEqual(StatusCodes.OK);
    });

    test("should accept Content-Type with parameters like charset", async () => {
      const event = buildValidEvent({
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse.statusCode).toEqual(StatusCodes.OK);
    });

    test("should respond with BAD_REQUEST if body is null", async () => {
      const event = buildValidEvent({ body: null as unknown as string });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    });

    test("should respond with BAD_REQUEST if body is empty string", async () => {
      const event = buildValidEvent({ body: "" });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    });

    test("should respond with BAD_REQUEST if body is malformed JSON", async () => {
      const event = buildValidEvent({ body: "{" });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.MALFORMED_BODY);
    });

    test("should respond with REQUEST_TOO_LONG if body exceeds max payload length", async () => {
      const largeBody = "a".repeat(OccupationGroupParentPUTAPISpecs.Constants.MAX_PUT_PAYLOAD_LENGTH + 1);
      const event = buildValidEvent({ body: largeBody });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse.statusCode).toEqual(StatusCodes.TOO_LARGE_PAYLOAD);
    });

    test("should respond with BAD_REQUEST when JSON.parse throws a non-Error value", async () => {
      jest.spyOn(JSON, "parse").mockImplementationOnce(() => {
        throw "string parse error";
      });
      const event = buildValidEvent();
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.MALFORMED_BODY);
    });

    test("should respond with BAD_REQUEST if request body does not conform to schema", async () => {
      const pathParamSchemaId = OccupationGroupAPISpecs.OccupationGroup.Schemas.Request.Param.Payload.$id as string;
      const bodySchemaId = OccupationGroupAPISpecs.OccupationGroup.Parent.PUT.Schemas.Request.Payload.$id as string;
      getMockGetSchema().mockImplementation((schemaId: string) => {
        return jest.fn().mockReturnValue(schemaId === pathParamSchemaId) as never;
      });

      const event = buildValidEvent({
        body: JSON.stringify({ foo: "bar" }),
      });
      const actualResponse = await new OccupationGroupParentPUTController().put(event);
      expect(getMockGetSchema()).toHaveBeenCalledWith(pathParamSchemaId);
      expect(getMockGetSchema()).toHaveBeenCalledWith(bodySchemaId);
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
      expect(body.details).toEqual("validation error");
    });

    function mockBodyValidationErrors(errors: object[]): void {
      const bodySchemaId = OccupationGroupAPISpecs.OccupationGroup.Parent.PUT.Schemas.Request.Payload.$id as string;
      const bodyValidator = Object.assign(jest.fn().mockReturnValue(false), { errors });
      getMockGetSchema().mockImplementation(
        (schemaId: string) => (schemaId === bodySchemaId ? bodyValidator : jest.fn().mockReturnValue(true)) as never
      );
    }

    test("should respond with INVALID_PARENT_ID when the parent id in the body is invalid", async () => {
      mockBodyValidationErrors([{ instancePath: "/id", keyword: "pattern", message: "must match pattern" }]);

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());

      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      expect(JSON.parse(actualResponse.body).errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status400.ErrorCodes.INVALID_PARENT_ID
      );
    });

    test("should respond with INVALID_PARENT_TYPE when objectType in the body is invalid", async () => {
      mockBodyValidationErrors([{ instancePath: "/objectType", keyword: "enum", message: "must be an allowed value" }]);

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());

      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      expect(JSON.parse(actualResponse.body).errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status400.ErrorCodes.INVALID_PARENT_TYPE
      );
    });

    test("should respond with INVALID_PARENT_TYPE when objectType is missing", async () => {
      mockBodyValidationErrors([
        { instancePath: "", keyword: "required", params: { missingProperty: "objectType" }, message: "required" },
      ]);

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());

      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      expect(JSON.parse(actualResponse.body).errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status400.ErrorCodes.INVALID_PARENT_TYPE
      );
    });
  });

  describe("Model validation error handling", () => {
    test("should respond with NOT_FOUND when model is not found by ID", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest
        .fn()
        .mockRejectedValue(
          new OccupationGroupModelValidationError(ModelForOccupationGroupValidationErrorCode.MODEL_NOT_FOUND_BY_ID)
        );

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.NOT_FOUND);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(OccupationGroupParentPUTAPISpecs.Enums.Status404.ErrorCodes.MODEL_NOT_FOUND);
      expect(body.details).toEqual(`No model found with id: ${getMockStringId(1)}`);
    });

    test("should respond with INTERNAL_SERVER_ERROR when DB fails fetching model", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest
        .fn()
        .mockRejectedValue(
          new OccupationGroupModelValidationError(ModelForOccupationGroupValidationErrorCode.FAILED_TO_FETCH_FROM_DB)
        );

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status500.ErrorCodes.DB_FAILED_TO_UPDATE_OCCUPATION_GROUP_PARENT
      );
    });

    test("should respond with BAD_REQUEST when model is released", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest
        .fn()
        .mockRejectedValue(
          new OccupationGroupModelValidationError(ModelForOccupationGroupValidationErrorCode.MODEL_IS_RELEASED)
        );

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(OccupationGroupParentPUTAPISpecs.Enums.Status400.ErrorCodes.MODEL_IS_RELEASED);
    });

    test("should respond with INTERNAL_SERVER_ERROR for unhandled ModelForOccupationGroupValidationErrorCode", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest
        .fn()
        .mockRejectedValue(new OccupationGroupModelValidationError(99 as ModelForOccupationGroupValidationErrorCode));

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status500.ErrorCodes.DB_FAILED_TO_UPDATE_OCCUPATION_GROUP_PARENT
      );
    });
  });

  describe("Occupation group lookup tests", () => {
    test("should respond with NOT_FOUND when child occupation group is not found", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest
        .fn()
        .mockRejectedValue(new SetOccupationGroupParentError(SetOccupationGroupParentErrorCode.CHILD_NOT_FOUND));

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.NOT_FOUND);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status404.ErrorCodes.OCCUPATION_GROUP_NOT_FOUND
      );
    });

    test("should respond with NOT_FOUND when parent occupation group is not found", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest
        .fn()
        .mockRejectedValue(new SetOccupationGroupParentError(SetOccupationGroupParentErrorCode.PARENT_NOT_FOUND));

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.NOT_FOUND);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(OccupationGroupParentPUTAPISpecs.Enums.Status404.ErrorCodes.PARENT_NOT_FOUND);
    });

    test("should respond with BAD_REQUEST when parent and child codes are inconsistent", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest
        .fn()
        .mockRejectedValue(
          new SetOccupationGroupParentError(SetOccupationGroupParentErrorCode.PARENT_CHILD_CODE_INCONSISTENT)
        );

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status400.ErrorCodes.PARENT_CHILD_CODE_INCONSISTENT
      );
    });

    test("should respond with INTERNAL_SERVER_ERROR for unknown SetOccupationGroupParentError code", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest
        .fn()
        .mockRejectedValue(new SetOccupationGroupParentError(99 as SetOccupationGroupParentErrorCode));

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status500.ErrorCodes.DB_FAILED_TO_UPDATE_OCCUPATION_GROUP_PARENT
      );
    });
  });

  describe("Success path", () => {
    test("should respond with OK status code and transformed parent for valid input with ISCOGroup parent", async () => {
      const givenParentId = getMockStringId(3);
      const givenChildId = getMockStringId(2);
      const givenModelId = getMockStringId(1);

      const parentOccupationGroup = getIOccupationGroupMockData(2);
      parentOccupationGroup.id = givenParentId;

      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest.fn().mockResolvedValue(parentOccupationGroup);

      const transformedValue = { id: givenParentId, transformed: true };
      mockTransform.mockReturnValue(transformedValue as never);

      const event = buildValidEvent({
        body: JSON.stringify({
          id: givenParentId,
          objectType: OccupationGroupParentPUTAPISpecs.Enums.ObjectTypes.ISCOGroup,
        }),
      });

      const actualResponse = await new OccupationGroupParentPUTController().put(event);

      expect(actualResponse.statusCode).toEqual(StatusCodes.OK);
      expect(mockServiceRegistry.occupationGroup.setParent).toHaveBeenCalledWith({
        childId: givenChildId,
        parentId: givenParentId,
        parentType: ObjectTypes.ISCOGroup,
        modelId: givenModelId,
      });
      expect(mockTransform).toHaveBeenCalledWith(parentOccupationGroup, "https://resources.example.com");
      expect(JSON.parse(actualResponse.body)).toEqual(transformedValue);
    });

    test("should call setParent with LocalGroup parentType when objectType is LocalGroup", async () => {
      const givenParentId = getMockStringId(3);
      const givenChildId = getMockStringId(2);
      const givenModelId = getMockStringId(1);

      const parentOccupationGroup = getIOccupationGroupMockData(2);
      parentOccupationGroup.id = givenParentId;

      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest.fn().mockResolvedValue(parentOccupationGroup);

      const transformedValue = { id: givenParentId, transformed: true };
      mockTransform.mockReturnValue(transformedValue as never);

      const event = buildValidEvent({
        body: JSON.stringify({
          id: givenParentId,
          objectType: OccupationGroupParentPUTAPISpecs.Enums.ObjectTypes.LocalGroup,
        }),
      });

      const actualResponse = await new OccupationGroupParentPUTController().put(event);

      expect(actualResponse.statusCode).toEqual(StatusCodes.OK);
      expect(mockServiceRegistry.occupationGroup.setParent).toHaveBeenCalledWith({
        childId: givenChildId,
        parentId: givenParentId,
        parentType: ObjectTypes.LocalGroup,
        modelId: givenModelId,
      });
    });
  });

  describe("Handler export", () => {
    test("handler should delegate to the controller put method", async () => {
      const expectedResponse = { statusCode: StatusCodes.OK, body: JSON.stringify({ id: "parent-id" }) };
      const putSpy = jest
        .spyOn(OccupationGroupParentPUTController.prototype, "put")
        .mockResolvedValueOnce(expectedResponse as never);

      const event = buildValidEvent();
      const actualResponse = await handler(event);

      expect(putSpy).toHaveBeenCalledTimes(1);
      expect(putSpy).toHaveBeenCalledWith(event);
      expect(actualResponse).toEqual(expectedResponse);
      putSpy.mockRestore();
    });
  });

  describe("Error handling", () => {
    test("should respond with INTERNAL_SERVER_ERROR when setParent throws a generic error", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest.fn().mockRejectedValue(new Error("DB failure"));

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
      const body = JSON.parse(actualResponse.body);
      expect(body.errorCode).toEqual(
        OccupationGroupParentPUTAPISpecs.Enums.Status500.ErrorCodes.DB_FAILED_TO_UPDATE_OCCUPATION_GROUP_PARENT
      );
    });

    test("should respond with INTERNAL_SERVER_ERROR when a non-Error value is thrown in catch", async () => {
      const mockServiceRegistry = mockGetServiceRegistry();
      mockServiceRegistry.occupationGroup.setParent = jest.fn().mockRejectedValue("string error");

      const actualResponse = await new OccupationGroupParentPUTController().put(buildValidEvent());
      expect(actualResponse.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
    });
  });
});
