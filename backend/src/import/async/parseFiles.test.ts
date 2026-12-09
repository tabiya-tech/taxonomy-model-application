//mute console.log
import "_test_utilities/consoleMock";

// Mock the configuration
jest.mock("server/config/config", () => {
  const mockConfiguration = {
    dbURI: "mongodb://username@password:server:port/database",
    resourcesBaseUrl: "https://path/to/resource",
    uploadBucketName: "bucket name",
    uploadBucketRegion: "bucket region",
    asyncLambdaFunctionRegion: "async function region",
    asyncLambdaFunctionArn: "function arn",
  };
  return {
    getUploadBucketName: jest.fn().mockImplementation(() => {
      return mockConfiguration.uploadBucketName;
    }),
    getUploadBucketRegion: jest.fn().mockImplementation(() => {
      return mockConfiguration.uploadBucketRegion;
    }),
  };
});

// Mock the S3PresignerService
const mockS3PresignerServiceInstance = {
  getPresignedGet: jest.fn().mockImplementation((filePath: string) => {
    return Promise.resolve(`presigned url for ${filePath}`);
  }),
};

jest.mock("./S3PresignerService", () => {
  return {
    S3PresignerService: jest.fn().mockReturnValue(mockS3PresignerServiceInstance),
  };
});

//

// Mock the OccupationGroupsParser
const givenISCGOGroupsStats: RowsProcessedStats = {
  rowsProcessed: 100,
  rowsSuccess: 100,
  rowsFailed: 0,
};
jest.mock("import/esco/OccupationGroups/OccupationGroupsParser", () => {
  return {
    parseOccupationGroupsFromUrl: jest
      .fn<Promise<RowsProcessedStats>, never>()
      .mockResolvedValue(givenISCGOGroupsStats),
  };
});
// Mock the ESCOSkillGroupsParser
const givenESCOSkillGroupsStats: RowsProcessedStats = {
  rowsProcessed: 200,
  rowsSuccess: 200,
  rowsFailed: 0,
};
jest.mock("import/esco/skillGroups/skillGroupsParser.ts", () => {
  return {
    parseSkillGroupsFromUrl: jest.fn<Promise<RowsProcessedStats>, never>().mockResolvedValue(givenESCOSkillGroupsStats),
  };
});

// Mock the ESCOSkillParser
const givenESCOSkillsStats: RowsProcessedStats = {
  rowsProcessed: 300,
  rowsSuccess: 300,
  rowsFailed: 0,
};
jest.mock("import/esco/skills/skillsParser.ts", () => {
  return {
    parseSkillsFromUrl: jest.fn<Promise<RowsProcessedStats>, never>().mockResolvedValue(givenESCOSkillsStats),
  };
});

// Mock the OccupationsParser
const givenOccupationsStats: RowsProcessedStats = {
  rowsProcessed: 200,
  rowsSuccess: 200,
  rowsFailed: 0,
};
jest.mock("import/esco/occupations/occupationsParser.ts", () => {
  return {
    parseOccupationsFromUrl: jest.fn<Promise<RowsProcessedStats>, never>().mockResolvedValue(givenOccupationsStats),
  };
});

// Mock the OccupationHierarchyParser
const givenOccupationHierarchyStats: RowsProcessedStats = {
  // 10 are the to level occupation groups that to not have a parent and are not in the hierarchy
  rowsProcessed: givenISCGOGroupsStats.rowsProcessed + givenOccupationsStats.rowsProcessed - (10 + 3),
  rowsSuccess: givenISCGOGroupsStats.rowsSuccess + givenOccupationsStats.rowsSuccess - (10 + 3),
  rowsFailed: 0,
};
jest.mock("import/esco/occupationHierarchy/occupationHierarchyParser.ts", () => {
  return {
    parseOccupationHierarchyFromUrl: jest
      .fn<Promise<RowsProcessedStats>, never>()
      .mockResolvedValue(givenOccupationHierarchyStats),
  };
});

// Mock the SkillHierarchyParser
const givenSkillHierarchyStats: RowsProcessedStats = {
  rowsProcessed: 600,
  rowsSuccess: 600,
  rowsFailed: 0,
};
jest.mock("import/esco/skillHierarchy/skillHierarchyParser.ts", () => {
  return {
    parseSkillHierarchyFromUrl: jest
      .fn<Promise<RowsProcessedStats>, never>()
      .mockResolvedValue(givenSkillHierarchyStats),
  };
});

// Mock the SkillToSkillRelationParser
const givenSkillToSkillRelationStats: RowsProcessedStats = {
  rowsProcessed: 500,
  rowsSuccess: 500,
  rowsFailed: 0,
};
jest.mock("import/esco/skillToSkillRelation/skillToSkillRelationParser.ts", () => {
  return {
    parseSkillToSkillRelationFromUrl: jest
      .fn<Promise<RowsProcessedStats>, never>()
      .mockResolvedValue(givenSkillToSkillRelationStats),
  };
});
// Mock the OccupationToSkillRelationParser
const givenOccupationToSkillRelationStats: RowsProcessedStats = {
  rowsProcessed: 10000,
  rowsSuccess: 10000,
  rowsFailed: 0,
};
jest.mock("import/esco/occupationToSkillRelation/occupationToSkillRelationParser.ts", () => {
  return {
    parseOccupationToSkillRelationFromUrl: jest
      .fn<Promise<RowsProcessedStats>, never>()
      .mockResolvedValue(givenOccupationToSkillRelationStats),
  };
});
// Mock the validation of the import languages
jest.mock("import/languages/validateImportLanguages", () => {
  return {
    validateImportLanguages: jest.fn().mockResolvedValue({}),
  };
});
// ##############
import { parseFiles } from "./parseFiles";
import ImportAPISpecs from "api-specifications/import";
import { getMockStringId } from "_test_utilities/mockMongoId";
import { parseOccupationGroupsFromUrl } from "import/esco/OccupationGroups/OccupationGroupsParser";
import { getUploadBucketName, getUploadBucketRegion } from "server/config/config";
import { S3PresignerService } from "./S3PresignerService";
import { parseSkillGroupsFromUrl } from "import/esco/skillGroups/skillGroupsParser";
import { parseSkillsFromUrl } from "import/esco/skills/skillsParser";
import { parseOccupationsFromUrl } from "import/esco/occupations/occupationsParser";
import { parseOccupationHierarchyFromUrl } from "import/esco/occupationHierarchy/occupationHierarchyParser";
import { RowsProcessedStats } from "import/rowsProcessedStats.types";
import { getRepositoryRegistry } from "server/repositoryRegistry/repositoryRegistry";
import ImportProcessStateAPISpec from "api-specifications/importProcessState";
import errorLogger from "common/errorLogger/errorLogger";
import { parseSkillHierarchyFromUrl } from "import/esco/skillHierarchy/skillHierarchyParser";
import { parseSkillToSkillRelationFromUrl } from "import/esco/skillToSkillRelation/skillToSkillRelationParser";
import { parseOccupationToSkillRelationFromUrl } from "import/esco/occupationToSkillRelation/occupationToSkillRelationParser";
import { RemoveGeneratedUUID } from "import/removeGeneratedUUID/removeGeneratedUUID";
import { validateImportLanguages } from "import/languages/validateImportLanguages";

// ##############

describe("Test the main async handler", () => {
  beforeAll(() => {
    jest.spyOn(errorLogger, "logError");
    jest.spyOn(errorLogger, "logWarning");
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("should successfully parse all files", async () => {
    // GIVEN some configuration
    const givenUploadBucketRegion = getUploadBucketRegion();
    const givenUploadBucketName = getUploadBucketName();
    // AND the model to import into with a given modelId and a given importProcessStateId
    const givenModelId = getMockStringId(1);
    const givenImportProcessStateId = getMockStringId(2);
    // AND the model declares the languages it carries data in
    const givenAvailableLanguages = ["en", "fr"];
    const givenModelInfoRepositoryMock = {
      Model: undefined as never,
      create: jest.fn().mockResolvedValue(null),
      getModelById: jest.fn().mockResolvedValue({
        id: givenModelId,
        importProcessState: {
          id: givenImportProcessStateId,
        },
        availableLanguages: givenAvailableLanguages,
      }),
      getModelByUUID: jest.fn().mockResolvedValue(null),
      getModels: jest.fn().mockResolvedValue([]),
      getHistory: jest.fn().mockResolvedValue([]),
      getModelsByIds: jest.fn(),
      releaseModel: jest.fn(),
      replaceModelMetadata: jest.fn(),
      updateAvailableLanguages: jest.fn(),
    };
    jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);
    // AND the importProcessState will be successfully created with an id that doesn't already exist in the db
    // AND the importProcessState will be successfully updated
    const givenImportProcessStateRepositoryMock = {
      Model: undefined as never,
      create: jest.fn().mockResolvedValue(null),
      update: jest.fn().mockResolvedValue(null),
      upsert: jest.fn().mockResolvedValue(null),
    };
    jest
      .spyOn(getRepositoryRegistry(), "importProcessState", "get")
      .mockReturnValue(givenImportProcessStateRepositoryMock);
    // AND an Import event
    const givenEvent: ImportAPISpecs.Types.POST.Request.Payload = {
      filePaths: {
        [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_GROUPS]: "path/to/OCCUPATION_GROUPS.csv",
        [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATIONS]: "path/to/OCCUPATIONS.csv",
        [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_GROUPS]: "path/to/ESCO_SKILL_GROUPS.csv",
        [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILLS]: "path/to/ESCO_SKILLS.csv",
        [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_HIERARCHY]: "path/to/OCCUPATION_HIERARCHY.csv",
        [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_HIERARCHY]: "path/to/ESCO_SKILL_HIERARCHY.csv",
        [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_SKILL_RELATIONS]: "path/to/ESCO_SKILL_SKILL_RELATIONS.csv",
        [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_SKILL_RELATIONS]: "path/to/OCCUPATION_SKILL_RELATIONS.csv",
        // ADD additional file types here
      },
      modelId: givenModelId,
      isOriginalESCOModel: false,
    };

    // WHEN the handler is invoked with the given event param
    await parseFiles(givenEvent);

    // THEN expect the S3PresignerService to have been instantiated with the correct region and bucket name
    expect(S3PresignerService).toHaveBeenCalledWith(givenUploadBucketRegion, givenUploadBucketName);
    // AND expect the importProcessState to have been created with a status of RUNNING
    expect(getRepositoryRegistry().importProcessState.create).toHaveBeenCalledWith({
      id: givenImportProcessStateId,
      modelId: givenModelId,
      status: ImportProcessStateAPISpec.Enums.Status.RUNNING,
      result: {
        errored: false,
        parsingErrors: false,
        parsingWarnings: false,
      },
    });
    // AND expect the languages of the files to have been validated against the languages the model declares,
    // with the presigned URLs of the files, before any file is parsed
    const expectedDownloadUrls = Object.fromEntries(
      await Promise.all(
        Object.entries(givenEvent.filePaths).map(async ([fileType, filePath]) => [
          fileType,
          await mockS3PresignerServiceInstance.getPresignedGet(filePath as string),
        ])
      )
    );
    expect(validateImportLanguages).toHaveBeenCalledWith(givenAvailableLanguages, expectedDownloadUrls);
    expect((validateImportLanguages as jest.Mock).mock.invocationCallOrder[0]).toBeLessThan(
      (parseOccupationGroupsFromUrl as jest.Mock).mock.invocationCallOrder[0]
    );
    // AND for each of the givenEvent.filePaths to call the correct processing function with the giveModelId and the presigned URL for the file path
    for (const entry of Object.entries(givenEvent.filePaths)) {
      const expectedFileType = entry[0];
      const expectedPresignedUrl = await mockS3PresignerServiceInstance.getPresignedGet(entry[1]);
      switch (expectedFileType) {
        case ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_GROUPS:
          expect(parseOccupationGroupsFromUrl).toHaveBeenCalledWith(
            givenEvent.modelId,
            expectedPresignedUrl,
            expect.any(Map),
            expect.any(Array)
          );
          break;
        case ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_GROUPS:
          expect(parseSkillGroupsFromUrl).toHaveBeenCalledWith(
            givenEvent.modelId,
            expectedPresignedUrl,
            expect.any(Map),
            expect.any(Array)
          );
          break;
        case ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILLS:
          expect(parseSkillsFromUrl).toHaveBeenCalledWith(
            givenEvent.modelId,
            expectedPresignedUrl,
            expect.any(Map),
            expect.any(Array)
          );
          break;
        case ImportAPISpecs.Constants.ImportFileTypes.OCCUPATIONS:
          expect(parseOccupationsFromUrl).toHaveBeenCalledWith(
            givenEvent.modelId,
            expectedPresignedUrl,
            expect.any(Map),
            expect.any(Array)
          );
          break;
        case ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_HIERARCHY:
          expect(parseOccupationHierarchyFromUrl).toHaveBeenCalledWith(
            givenEvent.modelId,
            expectedPresignedUrl,
            expect.any(Map)
          );
          break;
        case ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_HIERARCHY:
          expect(parseSkillHierarchyFromUrl).toHaveBeenCalledWith(
            givenEvent.modelId,
            expectedPresignedUrl,
            expect.any(Map)
          );
          break;
        case ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_SKILL_RELATIONS:
          expect(parseSkillToSkillRelationFromUrl).toHaveBeenCalledWith(
            givenEvent.modelId,
            expectedPresignedUrl,
            expect.any(Map)
          );
          break;
        case ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_SKILL_RELATIONS:
          expect(parseOccupationToSkillRelationFromUrl).toHaveBeenCalledWith(
            givenEvent.modelId,
            expectedPresignedUrl,
            expect.any(Map)
          );
          break;
        // ADD additional file types here
      }
      // AND expect the importProcessState to have been updated with a status of COMPLETED
      expect(getRepositoryRegistry().importProcessState.update).toHaveBeenLastCalledWith(givenImportProcessStateId, {
        status: ImportProcessStateAPISpec.Enums.Status.COMPLETED,
        result: {
          errored: false,
          parsingErrors: false,
          parsingWarnings: false,
        },
      });
    }
  });

  describe("should report parsing errors and parsing warning", () => {
    test.each([
      [
        "not report parsingWarnings or parsingErrors when the importLogger has not logged neither errors nor warnings",
        () => {
          jest.spyOn(errorLogger, "errorCount", "get").mockReturnValueOnce(0);
          jest.spyOn(errorLogger, "warningCount", "get").mockReturnValueOnce(0);
        },
        {
          errored: false,
          parsingErrors: false,
          parsingWarnings: false,
        },
      ],
      [
        "report parsingWarnings when the importLogger has logged a warning",
        () => {
          jest.spyOn(errorLogger, "errorCount", "get").mockReturnValueOnce(0);
          jest.spyOn(errorLogger, "warningCount", "get").mockReturnValueOnce(1);
        },
        {
          errored: false,
          parsingErrors: false,
          parsingWarnings: true,
        },
      ],
      [
        "report parsingErrors when the importLogger has logged an error",
        () => {
          jest.spyOn(errorLogger, "errorCount", "get").mockReturnValueOnce(1);
          jest.spyOn(errorLogger, "warningCount", "get").mockReturnValueOnce(0);
        },
        {
          errored: false,
          parsingErrors: true,
          parsingWarnings: false,
        },
      ],
      [
        "report parsingErrors and parsingWarnings when the importLogger has logged an error and a warning",
        () => {
          jest.spyOn(errorLogger, "errorCount", "get").mockReturnValueOnce(1);
          jest.spyOn(errorLogger, "warningCount", "get").mockReturnValueOnce(1);
        },
        {
          errored: false,
          parsingErrors: true,
          parsingWarnings: true,
        },
      ],
      [
        "report parsingWarnings when the occupations hierarchy has more or less rows than expected",
        () => {
          (parseOccupationHierarchyFromUrl as jest.Mock).mockResolvedValueOnce({
            // see the mock implementation of parseOccupationGroupsFromUrl and parseOccupationsFromUrl
            rowsProcessed: 1, //<------- should have been 100 + 200  + 300 - 10
            rowsSuccess: 1, //<------- should have been 100 + 200  + 300 - 10
            rowsFailed: 0,
          } as RowsProcessedStats);
        },
        {
          errored: false,
          parsingErrors: false,
          parsingWarnings: true,
        },
      ],
    ])("should %s", async (desc, setupTestcaseCallBack, expectedResult) => {
      // GIVEN the model to import into with a given modelId and a given importProcessStateId
      const givenModelId = getMockStringId(1);
      const givenImportProcessStateId = getMockStringId(2);
      const givenModelInfoRepositoryMock = {
        Model: undefined as never,
        create: jest.fn().mockResolvedValue(null),
        getModelById: jest.fn().mockResolvedValue({
          id: givenModelId,
          importProcessState: {
            id: givenImportProcessStateId,
          },
        }),
        getModelByUUID: jest.fn().mockResolvedValue(null),
        getModels: jest.fn().mockResolvedValue([]),
        getHistory: jest.fn().mockResolvedValue(null),
        getModelsByIds: jest.fn(),
        releaseModel: jest.fn(),
        replaceModelMetadata: jest.fn(),
        updateAvailableLanguages: jest.fn(),
      };
      jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);
      // AND the importProcessState will be successfully created with an id that doesn't already exist in the db
      // AND the importProcessState will be successfully updated
      const givenImportProcessStateRepositoryMock = {
        Model: undefined as never,
        create: jest.fn().mockResolvedValue(null),
        update: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue(null),
      };
      jest
        .spyOn(getRepositoryRegistry(), "importProcessState", "get")
        .mockReturnValue(givenImportProcessStateRepositoryMock);
      // AND an Import event
      const givenEvent: ImportAPISpecs.Types.POST.Request.Payload = {
        filePaths: {
          [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_GROUPS]: "path/to/OCCUPATION_GROUPS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATIONS]: "path/to/OCCUPATIONS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_GROUPS]: "path/to/ESCO_SKILL_GROUPS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILLS]: "path/to/ESCO_SKILLS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_HIERARCHY]: "path/to/OCCUPATION_HIERARCHY.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_HIERARCHY]: "path/to/ESCO_SKILL_HIERARCHY.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_SKILL_RELATIONS]:
            "path/to/ESCO_SKILL_SKILL_RELATIONS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_SKILL_RELATIONS]:
            "path/to/OCCUPATION_SKILL_RELATIONS.csv",
          // ADD additional file types here
        },
        modelId: givenModelId,
        isOriginalESCOModel: false,
      };
      // AND the parser will cause the importLogger to log an error or a warning
      setupTestcaseCallBack();

      // WHEN the handler is invoked with the given event param
      await parseFiles(givenEvent);

      // THEN expect the importProcessState to have been updated with a status of COMPLETED
      expect(getRepositoryRegistry().importProcessState.update).toHaveBeenCalledWith(givenImportProcessStateId, {
        status: ImportProcessStateAPISpec.Enums.Status.COMPLETED,
        // AND expect the importProcessState to have been updated with the expected import result
        result: expectedResult,
      });
    });
    test("should call the removeGeneratedUUID function when the model is an original ESCO model", async () => {
      // GIVEN the model to import into with a given modelId and a given importProcessStateId
      const givenModelId = getMockStringId(1);
      const givenImportProcessStateId = getMockStringId(2);
      const givenModel = {
        id: givenModelId,
        importProcessState: {
          id: givenImportProcessStateId,
        },
        UUIDHistory: ["uuid1", "uuid2"],
      };
      const givenModelInfoRepositoryMock = {
        Model: undefined as never,
        create: jest.fn().mockResolvedValue(null),
        getModelById: jest.fn().mockResolvedValue(givenModel),
        getModelByUUID: jest.fn().mockResolvedValue(null),
        getModels: jest.fn().mockResolvedValue([]),
        getHistory: jest.fn().mockResolvedValue(null),
        getModelsByIds: jest.fn(),
        releaseModel: jest.fn(),
        replaceModelMetadata: jest.fn(),
        updateAvailableLanguages: jest.fn(),
      };
      jest.spyOn(getRepositoryRegistry(), "modelInfo", "get").mockReturnValue(givenModelInfoRepositoryMock);
      // AND an occupation repository
      const givenOccupationRepositoryMock = {
        Model: undefined as never,
        updateMany: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
        createMany: jest.fn(),
        findById: jest.fn(),
        findAll: jest.fn(),
        findAllWithTranslations: jest.fn(),
        bulkSetTranslatedFields: jest.fn(),
        findPaginated: jest.fn(),
        encodeCursor: jest.fn(),
        decodeCursor: jest.fn(),
        getOccupationByUUID: jest.fn(),
        findHistoryReferencesByUUIDs: jest.fn(),
        findParent: jest.fn(),
        findChildren: jest.fn(),
        findSkillsForOccupation: jest.fn(),
        update: jest.fn(),
        patch: jest.fn(),
        delete: jest.fn(),
        setEntityEmbeddingStatus: jest.fn().mockResolvedValue(undefined),
        setModelEntitiesEmbeddingStatus: jest.fn().mockResolvedValue(undefined),
        findByIds: jest.fn().mockResolvedValue([]),
        createManyLocalized: jest.fn().mockResolvedValue([]),
      };
      jest.spyOn(getRepositoryRegistry(), "occupation", "get").mockReturnValue(givenOccupationRepositoryMock);
      // AND a skill repository
      const givenSkillRepositoryMock = {
        Model: undefined as never,
        updateMany: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
        createMany: jest.fn(),
        findById: jest.fn(),
        findAll: jest.fn(),
        findAllWithTranslations: jest.fn(),
        bulkSetTranslatedFields: jest.fn(),
        findPaginated: jest.fn(),
        findByIds: jest.fn(),
        findParents: jest.fn(),
        findChildren: jest.fn(),
        findOccupationsForSkill: jest.fn(),
        findRelatedSkills: jest.fn(),
        findHistoryReferencesByUUIDs: jest.fn(),
        update: jest.fn(),
        patch: jest.fn(),
        setEntityEmbeddingStatus: jest.fn().mockResolvedValue(undefined),
        setModelEntitiesEmbeddingStatus: jest.fn().mockResolvedValue(undefined),
        createManyLocalized: jest.fn().mockResolvedValue([]),
      };
      jest.spyOn(getRepositoryRegistry(), "skill", "get").mockReturnValue(givenSkillRepositoryMock);

      // AND a skillGroup repository
      const givenSkillGroupRepositoryMock = {
        Model: undefined as never,
        hierarchyModel: undefined as never,
        updateMany: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
        createMany: jest.fn(),
        findById: jest.fn(),
        findPaginated: jest.fn(),
        findAll: jest.fn(),
        findAllWithTranslations: jest.fn(),
        bulkSetTranslatedFields: jest.fn(),
        findParents: jest.fn().mockResolvedValue([]),
        findChildren: jest.fn().mockResolvedValue([]),
        findHistoryReferencesByUUIDs: jest.fn(),
        update: jest.fn(),
        patch: jest.fn(),
        setEntityEmbeddingStatus: jest.fn().mockResolvedValue(undefined),
        setModelEntitiesEmbeddingStatus: jest.fn().mockResolvedValue(undefined),
        findByIds: jest.fn().mockResolvedValue([]),
        createManyLocalized: jest.fn().mockResolvedValue([]),
      };
      jest.spyOn(getRepositoryRegistry(), "skillGroup", "get").mockReturnValue(givenSkillGroupRepositoryMock);

      // AND an occupationGroup repository
      const givenOccupationGroupRepositoryMock = {
        Model: undefined as never,
        hierarchyModel: undefined as never,
        updateMany: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
        createMany: jest.fn(),
        findById: jest.fn(),
        findAll: jest.fn(),
        findAllWithTranslations: jest.fn(),
        bulkSetTranslatedFields: jest.fn(),
        findPaginated: jest.fn(),
        encodeCursor: jest.fn(),
        decodeCursor: jest.fn(),
        getOccupationGroupByUUID: jest.fn(),
        getHistory: jest.fn(),
        getModelsByIds: jest.fn(),
        releaseModel: jest.fn(),
        replaceModelMetadata: jest.fn(),
        updateAvailableLanguages: jest.fn(),
        findHistoryReferencesByUUIDs: jest.fn(),
        findParent: jest.fn(),
        findChildren: jest.fn().mockResolvedValue([]),
        setParent: jest.fn().mockResolvedValue(undefined),
        setEntityEmbeddingStatus: jest.fn().mockResolvedValue(undefined),
        setModelEntitiesEmbeddingStatus: jest.fn().mockResolvedValue(undefined),
        findByIds: jest.fn().mockResolvedValue([]),
        update: jest.fn(),
        patch: jest.fn(),
        createManyLocalized: jest.fn().mockResolvedValue([]),
      };
      jest.spyOn(getRepositoryRegistry(), "OccupationGroup", "get").mockReturnValue(givenOccupationGroupRepositoryMock);

      // AND the importProcessState will be successfully created with an id that doesn't already exist in the db
      // AND the importProcessState will be successfully updated
      const givenImportProcessStateRepositoryMock = {
        Model: undefined as never,
        create: jest.fn().mockResolvedValue(null),
        update: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue(null),
      };
      jest
        .spyOn(getRepositoryRegistry(), "importProcessState", "get")
        .mockReturnValue(givenImportProcessStateRepositoryMock);
      // AND an Import event
      const givenEvent: ImportAPISpecs.Types.POST.Request.Payload = {
        filePaths: {
          [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_GROUPS]: "path/to/OCCUPATION_GROUPS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATIONS]: "path/to/OCCUPATIONS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_GROUPS]: "path/to/ESCO_SKILL_GROUPS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILLS]: "path/to/ESCO_SKILLS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_HIERARCHY]: "path/to/OCCUPATION_HIERARCHY.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_HIERARCHY]: "path/to/ESCO_SKILL_HIERARCHY.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.ESCO_SKILL_SKILL_RELATIONS]:
            "path/to/ESCO_SKILL_SKILL_RELATIONS.csv",
          [ImportAPISpecs.Constants.ImportFileTypes.OCCUPATION_SKILL_RELATIONS]:
            "path/to/OCCUPATION_SKILL_RELATIONS.csv",
          // ADD additional file types here
        },
        modelId: givenModelId,
        isOriginalESCOModel: true,
      };
      // AND the parser will cause the importLogger to log an error or a warning
      jest.spyOn(errorLogger, "errorCount", "get").mockReturnValueOnce(0);
      jest.spyOn(errorLogger, "warningCount", "get").mockReturnValueOnce(0);
      // AND the removeGeneratedUUID function
      jest
        .spyOn(RemoveGeneratedUUID.prototype, "removeUUIDFromHistory")
        .mockImplementationOnce(() => Promise.resolve());
      // WHEN the handler is invoked with the given event param
      await parseFiles(givenEvent);
      // THEN expect the removeGeneratedUUID function to have been called
      expect(RemoveGeneratedUUID.prototype.removeUUIDFromHistory).toHaveBeenCalledWith(givenModelId);
    });
  });
});
