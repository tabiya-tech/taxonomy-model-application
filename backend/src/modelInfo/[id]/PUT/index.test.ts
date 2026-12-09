// silence chatty console
import "_test_utilities/consoleMock";

import * as authenticatorModule from "auth/authorizer";
import * as config from "server/config/config";
import { getRepositoryRegistry } from "server/repositoryRegistry/repositoryRegistry";
import { ModelPUTHandler } from "./index";
import ModelInfoAPISpecs from "api-specifications/modelInfo";
import LanguageAPISpecs from "api-specifications/language";
import LocaleAPISpecs from "api-specifications/locale";
import ErrorAPISpecs from "api-specifications/error";
import { HTTP_VERBS, StatusCodes } from "server/httpUtils";
import { APIGatewayProxyEvent } from "aws-lambda";
import { getMockStringId } from "_test_utilities/mockMongoId";
import { getIModelInfoMockData as getRawIModelInfoMockData } from "../../testDataHelper";
import { IModelInfo, IModelInfoReference, IUpdateModelInfoSpec } from "../../modelInfo.types";
import { usersRequestContext } from "_test_utilities/dataModel";
import { getTestString } from "_test_utilities/getMockRandomData";
import { randomUUID } from "crypto";
import { transform } from "modelInfo/transform";

const checkRole = jest.spyOn(authenticatorModule, "checkRole");

const givenModelId = getMockStringId(1);

function getIModelInfoMockData(): IModelInfo {
  const model = getRawIModelInfoMockData();
  return { ...model, UUIDHistory: [model.UUID] };
}

function getValidPutPayload(model: IModelInfo, overrides: Partial<IUpdateModelInfoSpec> = {}): IUpdateModelInfoSpec {
  return {
    name: getTestString(ModelInfoAPISpecs.Constants.NAME_MAX_LENGTH),
    description: getTestString(ModelInfoAPISpecs.Constants.DESCRIPTION_MAX_LENGTH),
    locale: {
      UUID: randomUUID(),
      name: getTestString(LocaleAPISpecs.Constants.NAME_MAX_LENGTH),
      shortCode: getTestString(LocaleAPISpecs.Constants.LOCALE_SHORTCODE_MAX_LENGTH),
    },
    availableLanguages: model.availableLanguages,
    license: getTestString(ModelInfoAPISpecs.Constants.LICENSE_MAX_LENGTH),
    UUIDHistory: model.UUIDHistory,
    ...overrides,
  };
}

function getEvent(options: { body?: string; modelId?: string | null; contentType?: string }): APIGatewayProxyEvent {
  const modelId = options.modelId === undefined ? givenModelId : options.modelId;
  const path = modelId === null ? "/models" : `/models/${modelId}`;
  return {
    httpMethod: HTTP_VERBS.PUT,
    path,
    body: options.body ?? "{}",
    headers: {
      "Content-Type": options.contentType ?? "application/json",
    },
    requestContext: usersRequestContext.MODEL_MANAGER,
  } as never;
}

function getModelInfoRepositoryMock() {
  return {
    Model: undefined as never,
    create: jest.fn(),
    getModelById: jest.fn(),
    getModelByUUID: jest.fn(),
    getModels: jest.fn(),
    getHistory: jest.fn(),
    getModelsByIds: jest.fn(),
    releaseModel: jest.fn(),
    replaceModelMetadata: jest.fn(),
    updateAvailableLanguages: jest.fn(),
  };
}

describe("Test the ModelPUTHandler", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    checkRole.mockResolvedValue(true);
  });

  test("should respond with FORBIDDEN if the user is not a model manager", async () => {
    // GIVEN the requester is not a model manager
    checkRole.mockResolvedValue(false);
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({}));

    // THEN expect a FORBIDDEN response
    expect(actualResponse.statusCode).toEqual(StatusCodes.FORBIDDEN);
    // AND expect the model not to be replaced
    expect(givenModelInfoRepositoryMock.replaceModelMetadata).not.toHaveBeenCalled();
  });

  test("should respond with OK and the complete transformed model when all six fields are replaced", async () => {
    // GIVEN an unreleased model and a valid replacement payload
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId, released: false };
    const givenPayload = getValidPutPayload(givenModel, {
      availableLanguages: LanguageAPISpecs.Constants.Languages.map((language) => language.shortCode),
    });
    const givenUpdatedModel: IModelInfo = {
      ...givenModel,
      ...givenPayload,
    };
    const givenUuidHistoryDetails: IModelInfoReference[] = [
      {
        id: givenModelId,
        UUID: givenModel.UUID,
        name: givenPayload.name,
        version: givenModel.version,
        localeShortCode: givenPayload.locale.shortCode,
      },
    ];
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById.mockResolvedValue(givenModel);
    givenModelInfoRepositoryMock.replaceModelMetadata.mockResolvedValue(givenUpdatedModel);
    givenModelInfoRepositoryMock.getHistory.mockResolvedValue(givenUuidHistoryDetails);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);
    const givenResourcesBaseUrl = "https://some/path/to/api/resources";
    jest.spyOn(config, "getResourcesBaseUrl").mockReturnValue(givenResourcesBaseUrl);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect the repository to receive the replacement fields and the model's current state
    expect(givenModelInfoRepositoryMock.replaceModelMetadata).toHaveBeenCalledWith(
      givenModelId,
      givenPayload,
      givenModel.availableLanguages,
      givenModel.updatedAt
    );
    // AND expect an OK response with the complete transformed model
    expect(actualResponse.statusCode).toEqual(StatusCodes.OK);
    expect(JSON.parse(actualResponse.body)).toEqual(
      transform(givenUpdatedModel, givenResourcesBaseUrl, givenUuidHistoryDetails)
    );
  });

  test("should respond with OK when availableLanguages adds a language", async () => {
    // GIVEN an unreleased model and a payload that adds available languages
    const givenFallbackShortCode = LanguageAPISpecs.Constants.FALLBACK_LANGUAGE.shortCode;
    const givenAllRegisteredShortCodes = LanguageAPISpecs.Constants.Languages.map((language) => language.shortCode);
    const givenModel: IModelInfo = {
      ...getIModelInfoMockData(),
      id: givenModelId,
      released: false,
      availableLanguages: [givenFallbackShortCode],
    };
    const givenPayload = getValidPutPayload(givenModel, { availableLanguages: givenAllRegisteredShortCodes });
    const givenUpdatedModel: IModelInfo = { ...givenModel, ...givenPayload };
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById.mockResolvedValue(givenModel);
    givenModelInfoRepositoryMock.replaceModelMetadata.mockResolvedValue(givenUpdatedModel);
    givenModelInfoRepositoryMock.getHistory.mockResolvedValue([]);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect an OK response containing the added languages
    expect(actualResponse.statusCode).toEqual(StatusCodes.OK);
    expect(JSON.parse(actualResponse.body).availableLanguages).toEqual(givenAllRegisteredShortCodes);
  });

  test("should respond with NOT_FOUND when the model does not exist", async () => {
    // GIVEN no model exists for the requested ID
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
    const givenPayload = getValidPutPayload(givenModel);
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById.mockResolvedValue(null);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a NOT_FOUND response
    expect(actualResponse.statusCode).toEqual(StatusCodes.NOT_FOUND);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status404.ErrorCodes.MODEL_NOT_FOUND_BY_ID
    );
    // AND expect the model not to be replaced
    expect(givenModelInfoRepositoryMock.replaceModelMetadata).not.toHaveBeenCalled();
  });

  test("should respond with NOT_FOUND when the modelId in the path is not a valid ObjectId", async () => {
    // GIVEN a request with an invalid model ID
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
    const givenPayload = getValidPutPayload(givenModel);
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(
      getEvent({ body: JSON.stringify(givenPayload), modelId: "not-a-valid-object-id" })
    );

    // THEN expect a NOT_FOUND response
    expect(actualResponse.statusCode).toEqual(StatusCodes.NOT_FOUND);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status404.ErrorCodes.MODEL_NOT_FOUND_BY_ID
    );
    // AND expect the repository not to be queried
    expect(givenModelInfoRepositoryMock.getModelById).not.toHaveBeenCalled();
  });

  test("should respond with CONFLICT when the model is released", async () => {
    // GIVEN the model has already been released
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId, released: true };
    const givenPayload = getValidPutPayload(givenModel);
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById.mockResolvedValue(givenModel);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a CONFLICT response
    expect(actualResponse.statusCode).toEqual(StatusCodes.CONFLICT);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status409.ErrorCodes.MODEL_IS_RELEASED
    );
    // AND expect the model not to be replaced
    expect(givenModelInfoRepositoryMock.replaceModelMetadata).not.toHaveBeenCalled();
  });

  test("should respond with CONFLICT when the model becomes released between the read and the update", async () => {
    // GIVEN the model is released after it is read but before the replacement
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId, released: false };
    const givenReleasedModel: IModelInfo = { ...givenModel, released: true };
    const givenPayload = getValidPutPayload(givenModel);
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById
      .mockResolvedValueOnce(givenModel)
      .mockResolvedValueOnce(givenReleasedModel);
    givenModelInfoRepositoryMock.replaceModelMetadata.mockResolvedValue(null);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a CONFLICT response because released models cannot be changed
    expect(actualResponse.statusCode).toEqual(StatusCodes.CONFLICT);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status409.ErrorCodes.MODEL_IS_RELEASED
    );
  });

  test("should reject an update that would drop a language added concurrently", async () => {
    // GIVEN a language is added after the model is read and the request would omit it
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId, released: false };
    const concurrentLanguage = LanguageAPISpecs.Constants.Languages.find(
      (language) => !givenModel.availableLanguages.includes(language.shortCode)
    )?.shortCode;
    if (concurrentLanguage === undefined) {
      throw new Error("Expected at least one registered language not present in the model");
    }
    const givenUpdatedModel: IModelInfo = {
      ...givenModel,
      availableLanguages: [...givenModel.availableLanguages, concurrentLanguage],
    };
    const givenPayload = getValidPutPayload(givenModel);
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById
      .mockResolvedValueOnce(givenModel)
      .mockResolvedValueOnce(givenUpdatedModel);
    givenModelInfoRepositoryMock.replaceModelMetadata.mockResolvedValue(null);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a BAD_REQUEST response explaining that languages cannot be removed
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status400.ErrorCodes.AVAILABLE_LANGUAGES_REMOVAL_NOT_SUPPORTED
    );
    expect(givenModelInfoRepositoryMock.replaceModelMetadata).toHaveBeenCalledWith(
      givenModelId,
      expect.objectContaining({ availableLanguages: givenPayload.availableLanguages }),
      givenModel.availableLanguages,
      givenModel.updatedAt
    );
  });

  test("should respond with CONFLICT when a compatible concurrent model update occurred", async () => {
    // GIVEN the model changes after it is read, but the request still keeps all current languages
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId, released: false };
    const concurrentlyAddedLanguage = LanguageAPISpecs.Constants.Languages.find(
      (language) => !givenModel.availableLanguages.includes(language.shortCode)
    )?.shortCode;
    if (concurrentlyAddedLanguage === undefined) {
      throw new Error("Expected at least one registered language not present in the model");
    }
    const givenUpdatedModel: IModelInfo = {
      ...givenModel,
      availableLanguages: [...givenModel.availableLanguages, concurrentlyAddedLanguage],
    };
    const givenPayload = getValidPutPayload(givenModel, {
      availableLanguages: givenUpdatedModel.availableLanguages,
    });
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById
      .mockResolvedValueOnce(givenModel)
      .mockResolvedValueOnce(givenUpdatedModel);
    givenModelInfoRepositoryMock.replaceModelMetadata.mockResolvedValue(null);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a CONFLICT response because the model changed during the request
    expect(actualResponse.statusCode).toEqual(StatusCodes.CONFLICT);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status409.ErrorCodes.MODEL_CHANGED_CONCURRENTLY
    );
  });

  test("should respond with NOT_FOUND when the model is deleted between the read and the update", async () => {
    // GIVEN the model is deleted after it is read and before the replacement
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId, released: false };
    const givenPayload = getValidPutPayload(givenModel);
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById.mockResolvedValueOnce(givenModel).mockResolvedValueOnce(null);
    givenModelInfoRepositoryMock.replaceModelMetadata.mockResolvedValue(null);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a NOT_FOUND response
    expect(actualResponse.statusCode).toEqual(StatusCodes.NOT_FOUND);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status404.ErrorCodes.MODEL_NOT_FOUND_BY_ID
    );
  });

  test("should respond with BAD_REQUEST when the modelId is missing in the path", async () => {
    // GIVEN a request whose path does not contain a model ID
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
    const givenPayload = getValidPutPayload(givenModel);
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(
      getEvent({ body: JSON.stringify(givenPayload), modelId: null })
    );

    // THEN expect a BAD_REQUEST response
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
    // AND expect the model not to be replaced
    expect(givenModelInfoRepositoryMock.replaceModelMetadata).not.toHaveBeenCalled();
  });

  test("should respond with UNSUPPORTED_MEDIA_TYPE when the content type is not json", async () => {
    // GIVEN a request with a non-JSON content type
    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ contentType: "text/html" }));

    // THEN expect an UNSUPPORTED_MEDIA_TYPE response
    expect(actualResponse.statusCode).toEqual(StatusCodes.UNSUPPORTED_MEDIA_TYPE);
  });

  test("should respond with TOO_LARGE_PAYLOAD when the payload is too large", async () => {
    // GIVEN a request body larger than the allowed payload size
    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(
      getEvent({
        body: "a".repeat(ModelInfoAPISpecs.ModelInfo.PUT.Constants.MAX_PUT_PAYLOAD_LENGTH + 1),
      })
    );

    // THEN expect a TOO_LARGE_PAYLOAD response
    expect(actualResponse.statusCode).toEqual(StatusCodes.TOO_LARGE_PAYLOAD);
  });

  test("should respond with BAD_REQUEST when the body is malformed", async () => {
    // GIVEN a request with malformed JSON
    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: "{ not json" }));

    // THEN expect a BAD_REQUEST response with the malformed-body error
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.MALFORMED_BODY);
  });

  test.each([
    ["the payload asks for nothing", {}],
    ["there is an unknown property", { foo: "bar" }],
    ["released is present", { released: true }],
  ])("should respond with BAD_REQUEST when %s", async (_description, givenBody) => {
    // GIVEN a payload that does not match the PUT request schema
    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenBody) }));

    // THEN expect a BAD_REQUEST response with the schema validation error
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
  });

  test.each(["name", "description", "locale", "availableLanguages", "license", "UUIDHistory"] as const)(
    "should respond with BAD_REQUEST when %s is missing",
    async (missingField) => {
      // GIVEN a valid PUT payload with only the required field omitted
      const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
      const givenBody: Partial<IUpdateModelInfoSpec> = getValidPutPayload(givenModel);
      delete givenBody[missingField];

      // WHEN the model is replaced
      const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenBody) }));

      // THEN expect a BAD_REQUEST response with the schema validation error
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
    }
  );

  test("should respond with BAD_REQUEST when UUIDHistory is empty", async () => {
    // GIVEN a payload with an empty UUID history
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
    const givenPayload = getValidPutPayload(givenModel, { UUIDHistory: [] });

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a BAD_REQUEST response with the schema validation error
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
  });

  test("should respond with BAD_REQUEST when UUIDHistory contains duplicate UUIDs", async () => {
    // GIVEN a payload with a duplicate UUID in its history
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
    const givenPayload = getValidPutPayload(givenModel, { UUIDHistory: [givenModel.UUID, givenModel.UUID] });

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a BAD_REQUEST response with the schema validation error
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
  });

  test("should respond with BAD_REQUEST when UUIDHistory contains invalid UUIDs", async () => {
    // GIVEN a payload with a malformed UUID in its history
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
    const givenPayload = getValidPutPayload(givenModel, { UUIDHistory: ["not-a-uuid"] });

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a BAD_REQUEST response with the schema validation error
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
  });

  test("should respond with BAD_REQUEST when UUIDHistory does not contain the current model UUID", async () => {
    // GIVEN the request's UUID history omits the model's current UUID
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId, released: false };
    const givenPayload = getValidPutPayload(givenModel, { UUIDHistory: [randomUUID()] });
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById.mockResolvedValue(givenModel);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a BAD_REQUEST response with the missing-current-UUID error
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status400.ErrorCodes.UUID_HISTORY_MISSING_CURRENT_UUID
    );
    expect(givenModelInfoRepositoryMock.replaceModelMetadata).not.toHaveBeenCalled();
  });

  test.each(["moves the current UUID from the first position", "drops stored UUIDs", "adds an unknown UUID"])(
    "should respond with BAD_REQUEST when UUIDHistory %s",
    async (change) => {
      // GIVEN a request that reorders, removes, or adds an entry to the stored UUID history
      const currentUUID = randomUUID();
      const olderUUIDs = [randomUUID(), randomUUID()];
      const givenModel: IModelInfo = {
        ...getIModelInfoMockData(),
        id: givenModelId,
        UUID: currentUUID,
        UUIDHistory: [currentUUID, ...olderUUIDs],
      };
      const UUIDHistory =
        change === "moves the current UUID from the first position"
          ? [olderUUIDs[0], currentUUID, olderUUIDs[1]]
          : change === "drops stored UUIDs"
          ? [currentUUID]
          : [...givenModel.UUIDHistory, randomUUID()];
      const givenPayload = getValidPutPayload(givenModel, { UUIDHistory });
      const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
      givenModelInfoRepositoryMock.getModelById.mockResolvedValue(givenModel);
      jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

      // WHEN the model is replaced
      const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

      // THEN expect a BAD_REQUEST response because the history does not match the stored history
      expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
      expect(JSON.parse(actualResponse.body).errorCode).toEqual(
        ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status400.ErrorCodes.UUID_HISTORY_DOES_NOT_MATCH_STORED_HISTORY
      );
      expect(givenModelInfoRepositoryMock.replaceModelMetadata).not.toHaveBeenCalled();
    }
  );

  test("should respond with BAD_REQUEST when availableLanguages is empty", async () => {
    // GIVEN a payload with no available languages
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
    const givenPayload = getValidPutPayload(givenModel, { availableLanguages: [] });

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a BAD_REQUEST response with the schema validation error
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
  });

  test("should respond with BAD_REQUEST when availableLanguages contains an unsupported language", async () => {
    // GIVEN a payload with an unsupported available language
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
    const givenPayload = getValidPutPayload(givenModel, { availableLanguages: ["not-a-registered-language"] });

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a BAD_REQUEST response with the schema validation error
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
  });

  test("should respond with BAD_REQUEST when availableLanguages contains duplicates", async () => {
    // GIVEN a payload with the same available language more than once
    const givenFallbackShortCode = LanguageAPISpecs.Constants.FALLBACK_LANGUAGE.shortCode;
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId };
    const givenPayload = getValidPutPayload(givenModel, {
      availableLanguages: [givenFallbackShortCode, givenFallbackShortCode],
    });

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a BAD_REQUEST response with the schema validation error
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(ErrorAPISpecs.Constants.ErrorCodes.INVALID_JSON_SCHEMA);
  });

  test("should respond with BAD_REQUEST when availableLanguages removes an existing language", async () => {
    // GIVEN the model carries multiple languages and the payload removes one
    const givenAllRegisteredShortCodes = LanguageAPISpecs.Constants.Languages.map((language) => language.shortCode);
    const givenFallbackShortCode = LanguageAPISpecs.Constants.FALLBACK_LANGUAGE.shortCode;
    const givenModel: IModelInfo = {
      ...getIModelInfoMockData(),
      id: givenModelId,
      released: false,
      availableLanguages: givenAllRegisteredShortCodes,
    };
    const givenPayload = getValidPutPayload(givenModel, { availableLanguages: [givenFallbackShortCode] });
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById.mockResolvedValue(givenModel);
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect a BAD_REQUEST response because languages cannot be removed
    expect(actualResponse.statusCode).toEqual(StatusCodes.BAD_REQUEST);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status400.ErrorCodes.AVAILABLE_LANGUAGES_REMOVAL_NOT_SUPPORTED
    );
    expect(givenModelInfoRepositoryMock.replaceModelMetadata).not.toHaveBeenCalled();
  });

  test("should respond with INTERNAL_SERVER_ERROR when replaceModelMetadata fails unexpectedly", async () => {
    // GIVEN the model repository fails while replacing the model
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId, released: false };
    const givenPayload = getValidPutPayload(givenModel);
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById.mockResolvedValue(givenModel);
    givenModelInfoRepositoryMock.replaceModelMetadata.mockRejectedValue(new Error("DB failure"));
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect an INTERNAL_SERVER_ERROR response without database details
    expect(actualResponse.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status500.ErrorCodes.DB_FAILED_TO_UPDATE_MODEL
    );
    expect(JSON.parse(actualResponse.body).details).toEqual("");
  });

  test("should respond with INTERNAL_SERVER_ERROR when getHistory fails after a successful replace", async () => {
    // GIVEN the model is replaced but its UUID history cannot be retrieved
    const givenModel: IModelInfo = { ...getIModelInfoMockData(), id: givenModelId, released: false };
    const givenPayload = getValidPutPayload(givenModel);
    const givenUpdatedModel: IModelInfo = { ...givenModel, ...givenPayload };
    const givenModelInfoRepositoryMock = getModelInfoRepositoryMock();
    givenModelInfoRepositoryMock.getModelById.mockResolvedValue(givenModel);
    givenModelInfoRepositoryMock.replaceModelMetadata.mockResolvedValue(givenUpdatedModel);
    givenModelInfoRepositoryMock.getHistory.mockRejectedValue(new Error("DB failure"));
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);

    // WHEN the model is replaced
    const actualResponse = await new ModelPUTHandler().handle(getEvent({ body: JSON.stringify(givenPayload) }));

    // THEN expect an INTERNAL_SERVER_ERROR response without database details
    expect(actualResponse.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
    expect(JSON.parse(actualResponse.body).errorCode).toEqual(
      ModelInfoAPISpecs.ModelInfo.PUT.Enums.Response.Status500.ErrorCodes.DB_FAILED_TO_UPDATE_MODEL
    );
  });
});
