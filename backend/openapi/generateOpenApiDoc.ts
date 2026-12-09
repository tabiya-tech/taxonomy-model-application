import swaggerJsdoc = require("swagger-jsdoc");
import * as fs from "fs";
import * as path from "node:path";
import Presigned from "api-specifications/presigned";
import ModelInfo from "api-specifications/modelInfo";
import Locale from "api-specifications/locale";
import Import from "api-specifications/import";
import APIError from "api-specifications/error";
import Info from "api-specifications/info";
import Export from "api-specifications/export";
import Auth from "api-specifications/auth";
import OccupationGroup from "api-specifications/esco/occupationGroup";
import Occupation from "api-specifications/esco/occupation";
import SkillGroup from "api-specifications/esco/skillGroup";
import Skill from "api-specifications/esco/skill";
/**
 *  In ajv the $ref is relative to the root of the schema, while in openapi the $ref is relative to the root of the document.
 *  Due to the different way that ajv and openapi handle $ref, we need to fix the $ref in the schema.
 */
ModelInfo.Schemas.POST.Response.Payload.properties.locale.$ref =
  "#" + ModelInfo.Schemas.POST.Response.Payload.properties.locale.$ref;
ModelInfo.Schemas.POST.Request.Payload.properties.locale.$ref =
  "#" + ModelInfo.Schemas.POST.Request.Payload.properties.locale.$ref;
ModelInfo.Schemas.GET.Response.Payload.items.properties.locale.$ref =
  "#" + ModelInfo.Schemas.GET.Response.Payload.items.properties.locale.$ref;
ModelInfo.ModelInfo.PATCH.Schemas.Response.Payload.properties.locale.$ref =
  "#" + ModelInfo.ModelInfo.PATCH.Schemas.Response.Payload.properties.locale.$ref;
ModelInfo.ModelInfo.PUT.Schemas.Request.Payload.properties.locale.$ref =
  "#" + ModelInfo.ModelInfo.PUT.Schemas.Request.Payload.properties.locale.$ref;
ModelInfo.ModelInfo.PUT.Schemas.Response.Payload.properties.locale.$ref =
  "#" + ModelInfo.ModelInfo.PUT.Schemas.Response.Payload.properties.locale.$ref;
ModelInfo.ModelInfo.GET.Schemas.Response.Payload.properties.locale.$ref =
  "#" + ModelInfo.ModelInfo.GET.Schemas.Response.Payload.properties.locale.$ref
OccupationGroup.OccupationGroup.History.GET.Schemas.Response.Payload.items.properties.model.$ref =
  "#" + OccupationGroup.OccupationGroup.History.GET.Schemas.Response.Payload.items.properties.model.$ref;
Occupation.Occupation.History.GET.Schemas.Response.Payload.items.properties.model.$ref =
  "#" + Occupation.Occupation.History.GET.Schemas.Response.Payload.items.properties.model.$ref;
SkillGroup.SkillGroup.History.GET.Schemas.Response.Payload.items.properties.model.$ref =
  "#" + SkillGroup.SkillGroup.History.GET.Schemas.Response.Payload.items.properties.model.$ref;
Skill.Skill.History.GET.Schemas.Response.Payload.items.properties.model.$ref =
  "#" + Skill.Skill.History.GET.Schemas.Response.Payload.items.properties.model.$ref;

/**
 * Remove the $id from the schemas as Swagger does not like them.
 * It does not resolve $ref from within the components sections e.g. it will not resolve "$ref": "#/components/schemas/Schema" from ModelInfoResponseSchema
 */
delete ModelInfo.Schemas.Reference.$id;
delete ModelInfo.Schemas.POST.Response.Payload.$id;
delete ModelInfo.Schemas.POST.Request.Payload.$id;
delete ModelInfo.Schemas.GET.Response.Payload.$id;
delete ModelInfo.ModelInfo.EmbeddingProcessStates.POST.Schemas.Request.Payload.$id;
delete ModelInfo.ModelInfo.EmbeddingProcessStates.POST.Schemas.Response.Payload.$id;
delete ModelInfo.ModelInfo.GET.Schemas.Response.Payload.$id
delete ModelInfo.ModelInfo.PATCH.Schemas.Request.Payload.$id;
delete ModelInfo.ModelInfo.PATCH.Schemas.Response.Payload.$id;
delete ModelInfo.ModelInfo.PUT.Schemas.Request.Payload.$id;
delete ModelInfo.ModelInfo.PUT.Schemas.Response.Payload.$id;
delete Locale.Schemas.Payload.$id;
delete Presigned.Schemas.GET.Response.Payload.$id;
delete Import.Schemas.POST.Request.Payload.$id;
delete Info.Schemas.GET.Response.Payload.$id;
delete APIError.Schemas.Payload.$id;
delete APIError.Schemas.POST.Payload.$id;
delete APIError.Schemas.GET.Payload.$id;
delete APIError.Schemas.PATCH.Payload.$id;
delete APIError.Schemas.PUT.Payload.$id;
delete Export.Schemas.POST.Request.Payload.$id;
delete OccupationGroup.POST.Schemas.Request.Payload.$id;
delete OccupationGroup.POST.Schemas.Response.Payload.$id;
delete OccupationGroup.GET.Schemas.Response.Payload.$id;
delete OccupationGroup.GET.Schemas.Request.Param.Payload.$id;
delete OccupationGroup.GET.Schemas.Request.Query.Payload.$id;
delete OccupationGroup.OccupationGroup.Schemas.Request.Param.Payload.$id;
delete OccupationGroup.OccupationGroup.GET.Schemas.Response.Payload.$id;
delete OccupationGroup.OccupationGroup.Children.GET.Schemas.Response.Child.Payload.$id;
delete OccupationGroup.OccupationGroup.Children.GET.Schemas.Response.Children.Payload.$id;
delete OccupationGroup.OccupationGroup.History.GET.Schemas.Response.Payload.$id;
delete OccupationGroup.OccupationGroup.PUT.Schemas.Request.Payload.$id;
delete OccupationGroup.OccupationGroup.PUT.Schemas.Response.Payload.$id;
delete OccupationGroup.OccupationGroup.PATCH.Schemas.Request.Payload.$id;
delete OccupationGroup.OccupationGroup.PATCH.Schemas.Response.Payload.$id;
delete OccupationGroup.OccupationGroup.Parent.POST.Schemas.Request.Payload.$id;
delete OccupationGroup.OccupationGroup.Parent.POST.Schemas.Response.Payload.$id;
delete OccupationGroup.OccupationGroup.Parent.PUT.Schemas.Request.Payload.$id;
delete OccupationGroup.OccupationGroup.Parent.PUT.Schemas.Response.Payload.$id;
delete Occupation.POST.Schemas.Request.Payload.$id;
delete Occupation.POST.Schemas.Response.Payload.$id;
delete Occupation.GET.Schemas.Response.Payload.$id;
delete Occupation.GET.Schemas.Request.Param.Payload.$id;
delete Occupation.GET.Schemas.Request.Query.Payload.$id;
delete Occupation.Occupation.GET.Schemas.Request.Param.Payload.$id;
delete Occupation.Occupation.Parent.GET.Schemas.Response.Payload.$id;
delete Occupation.Occupation.Parent.POST.Schemas.Request.Payload.$id;
delete Occupation.Occupation.Parent.POST.Schemas.Response.Payload.$id;
delete Occupation.Occupation.Children.GET.Schemas.Response.Payload.$id;
delete Occupation.Occupation.Children.GET.Schemas.Request.Query.Payload.$id;
delete Occupation.Occupation.Skills.GET.Schemas.Response.Payload.$id;
delete Occupation.Occupation.Skills.POST.Schemas.Request.Payload.$id;
delete Occupation.Occupation.Skills.GET.Schemas.Request.Query.Payload.$id;
delete Occupation.Occupation.PUT.Schemas.Request.Payload.$id;
delete Occupation.Occupation.PUT.Schemas.Response.Payload.$id;
delete Occupation.Occupation.PATCH.Schemas.Request.Payload.$id;
delete Occupation.Occupation.PATCH.Schemas.Response.Payload.$id;
delete Occupation.Occupation.History.GET.Schemas.Response.Payload.$id;
delete SkillGroup.POST.Schemas.Request.Param.Payload.$id;
delete SkillGroup.POST.Schemas.Request.Payload.$id;
delete SkillGroup.POST.Schemas.Response.Payload.$id;
delete SkillGroup.GET.Schemas.Request.Param.Payload.$id;
delete SkillGroup.GET.Schemas.Request.Query.Payload.$id;
delete SkillGroup.GET.Schemas.Response.Payload.$id;
delete SkillGroup.SkillGroup.PATCH.Schemas.Request.Payload.$id;
delete SkillGroup.SkillGroup.PATCH.Schemas.Response.Payload.$id;
delete SkillGroup.SkillGroup.PUT.Schemas.Request.Payload.$id;
delete SkillGroup.SkillGroup.PUT.Schemas.Response.Payload.$id;
delete SkillGroup.SkillGroup.GET.Schemas.Response.Payload.$id;
delete SkillGroup.SkillGroup.Schemas.Request.Param.Payload.$id;
delete SkillGroup.SkillGroup.Parent.GET.Schemas.Request.Query.Payload.$id;
delete SkillGroup.SkillGroup.Parent.GET.Schemas.Response.Payload.$id;
delete SkillGroup.SkillGroup.Parent.GET.Schemas.Response.Parents.Payload.$id;
delete SkillGroup.SkillGroup.Parent.POST.Schemas.Request.Payload.$id;
delete SkillGroup.SkillGroup.Parent.POST.Schemas.Response.Payload.$id;
delete SkillGroup.SkillGroup.Children.GET.Schemas.Request.Query.Payload.$id;
delete SkillGroup.SkillGroup.Children.GET.Schemas.Response.Child.Payload.$id;
delete SkillGroup.SkillGroup.Children.GET.Schemas.Response.Children.Payload.$id;
delete SkillGroup.SkillGroup.History.GET.Schemas.Response.Payload.$id;
delete Skill.POST.Schemas.Request.Payload.$id;
delete Skill.POST.Schemas.Request.Param.Payload.$id;
delete Skill.POST.Schemas.Response.Payload.$id;
delete Skill.GET.Schemas.Response.Payload.$id;
delete Skill.Skill.GET.Schemas.Response.Payload.$id;
delete Skill.GET.Schemas.Request.Param.Payload.$id;
delete Skill.GET.Schemas.Request.Query.Payload.$id;
delete Skill.Skill.GET.Schemas.Request.Param.Payload.$id;
delete Skill.Skill.Parents.GET.Schemas.Response.Payload.$id;
delete Skill.Skill.Parents.GET.Schemas.Request.Query.Payload.$id;
delete Skill.Skill.Parents.POST.Schemas.Request.Payload.$id;
delete Skill.Skill.Parents.POST.Schemas.Response.Payload.$id;
delete Skill.Skill.Children.GET.Schemas.Response.Payload.$id;
delete Skill.Skill.Children.GET.Schemas.Request.Query.Payload.$id;
delete Skill.Skill.Occupations.GET.Schemas.Response.Payload.$id;
delete Skill.Skill.Occupations.GET.Schemas.Request.Query.Payload.$id;
delete Skill.Skill.Occupations.POST.Schemas.Request.Payload.$id;
delete Skill.Skill.Occupations.POST.Schemas.Response.Payload.$id;
delete Skill.Skill.RelatedSkills.GET.Schemas.Response.Payload.$id;
delete Skill.Skill.RelatedSkills.GET.Schemas.Request.Query.Payload.$id;
delete Skill.Skill.RelatedSkills.POST.Schemas.Request.Payload.$id;
delete Skill.Skill.RelatedSkills.POST.Schemas.Response.Payload.$id;
delete Skill.Skill.RelatedSkills.PATCH.Schemas.Request.Payload.$id;
delete Skill.Skill.RelatedSkills.PATCH.Schemas.Response.Payload.$id;
delete Skill.Skill.Parents.PATCH.Schemas.Request.Payload.$id;
delete Skill.Skill.Parents.PATCH.Schemas.Response.Payload.$id;
delete Skill.Skill.Occupations.PATCH.Schemas.Request.Payload.$id;
delete Skill.Skill.Occupations.PATCH.Schemas.Response.Payload.$id;
delete Skill.Skill.History.GET.Schemas.Response.Payload.$id;
delete Skill.Skill.PUT.Schemas.Request.Payload.$id;
delete Skill.Skill.PUT.Schemas.Response.Payload.$id;
delete Skill.Skill.PATCH.Schemas.Request.Payload.$id;
delete Skill.Skill.PATCH.Schemas.Response.Payload.$id;
//--------------------------------------------------------------------------------------------------
// Generate the openapi specification and store it in the build folder.
//--------------------------------------------------------------------------------------------------
// @ts-ignore
import version = require("../src/applicationInfo/version.json");
const specs = getOpenAPISpecification(
  `${version.version} build:${version.buildNumber} sha:${version.sha}`,
  ["./src/**/index.ts"],
  false
);

//--------------------------------------------------------------------------------------------------
// Store the openapi specification in the build folder.
//--------------------------------------------------------------------------------------------------
const outputDirName = path.resolve("./build/openapi");
fs.mkdirSync(outputDirName, { recursive: true }); // make sure the directory exists

const filename = path.join(outputDirName, `tabiya-api.json`);
fs.writeFileSync(filename, JSON.stringify(specs, undefined, 2));

/**
 * Function to generate the openapi specification.
 * @param version The version of the api.
 * @param apiPaths Where to find api definitions.
 * @param failOnErrors If true the generation will fail on errors.
 */
function getOpenAPISpecification(
  version: string,
  apiPaths: string[] = ["./src/**/index.ts"],
  failOnErrors: boolean = false
) {
  const options = {
    failOnErrors: failOnErrors,
    definition: {
      openapi: "3.1.0",
      info: {
        version: version,
        title: "Taxonomy Model API",
        description: `Taxonomy Model API Documentation`,
        license: {
          name: "MIT",
          url: "https://github.com/tabiya-tech/taxonomy-model-application/blob/main/LICENSE",
        },
      },

      components: {
        responses: {
          AcceptOnlyJSONResponse: {
            description: "Only 'application/json' is supported as request payload.",
            content: {
              "application /json": {
                schema: {
                  $ref: "#/components/schemas/ErrorSchema",
                },
              },
            },
          },
          InternalServerErrorResponse: {
            description: "The server encountered an unexpected condition.",
            content: {
              "application /json": {
                schema: {
                  $ref: "#/components/schemas/ErrorSchema",
                },
              },
            },
          },
          UnAuthorizedResponse: {
            description:
              "The request failed because it lacks valid authentication credentials for the target resource.",
            content: {
              "application /json": {
                schema: {
                  type: "object",
                  properties: {
                    message: {
                      type: "string",
                      example: "Unauthorized",
                    },
                  },
                },
              },
            },
          },
          ForbiddenResponse: {
            description:
              "The request has not been applied because you don't have the right permissions to access this resource.",
            content: {
              "application /json": {
                schema: {
                  $ref: "#/components/schemas/ErrorSchema",
                },
              },
            },
          },
        },
        schemas: {
          // Add here all schemas that are used in the api
          // Shared, cross-endpoint error schemas
          AllForbidden401ResponseSchema: APIError.Schemas.getPayload("ALL", "Unauthorized", 401, [
            APIError.Constants.Common.ErrorCodes.FORBIDDEN,
          ]),
          AllForbidden403ResponseSchema: APIError.Schemas.getPayload("ALL", "Forbidden", 403, [
            APIError.Constants.Common.ErrorCodes.FORBIDDEN,
          ]),
          AllContentType415ResponseSchema: APIError.Schemas.getPayload("ALL", "ContentType", 415, [
            APIError.Constants.POST.ErrorCodes.MALFORMED_BODY,
          ]),
          All500ResponseSchema: APIError.Schemas.getPayload("POST", "All", 500, [
            APIError.Constants.Common.ErrorCodes.INTERNAL_SERVER_ERROR,
          ]),
          AllNotFound404ResponseSchema: APIError.Schemas.getPayload("ALL", "NotFound", 404, [
            APIError.Constants.Common.ErrorCodes.NOT_FOUND,
          ]),
          // Generic error schemas
          ErrorSchema: APIError.Schemas.Payload,
          ErrorSchemaPOST: APIError.Schemas.POST.Payload,
          ErrorSchemaGET: APIError.Schemas.GET.Payload,
          ErrorSchemaPATCH: APIError.Schemas.PATCH.Payload,
          ErrorSchemaPUT: APIError.Schemas.PUT.Payload,
          // OccupationGroup-specific error schemas
          POSTOccupationGroup400ErrorSchema: APIError.Schemas.getPayload(
            "POST",
            "OccupationGroup",
            400,
            Object.values(OccupationGroup.POST.Enums.Response.Status400.ErrorCodes)
          ),
          GETOccupationGroup400ErrorSchema: APIError.Schemas.getPayload("GET", "OccupationGroup", 400, [
            ...Object.values(OccupationGroup.GET.Enums.Response.Status400.ErrorCodes),
          ]),
          GETOccupationGroupParent404ErrorSchema: APIError.Schemas.getPayload("GET", "OccupationGroupParent", 404, [
            OccupationGroup.OccupationGroup.Parent.GET.Enums.Response.Status404.ErrorCodes.MODEL_NOT_FOUND,
            OccupationGroup.OccupationGroup.Parent.GET.Enums.Response.Status404.ErrorCodes
              .OCCUPATION_GROUP_PARENT_NOT_FOUND,
            OccupationGroup.OccupationGroup.Parent.GET.Enums.Response.Status404.ErrorCodes
              .OCCUPATION_GROUP_PARENT_NOT_FOUND,
          ]),
          GETOccupationGroupChildren404ErrorSchema: APIError.Schemas.getPayload("GET", "OccupationGroupChildren", 404, [
            OccupationGroup.OccupationGroup.Children.GET.Enums.Response.Status404.ErrorCodes.MODEL_NOT_FOUND,
          ]),
          GETOccupationGroup404ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "OccupationGroup",
            404,
            Object.values(OccupationGroup.GET.Enums.Response.Status404.ErrorCodes)
          ),
          GETOccupationGroups404ErrorSchema: APIError.Schemas.getPayload("GET", "OccupationGroups", 404, [
            OccupationGroup.GET.Enums.Response.Status404.ErrorCodes.MODEL_NOT_FOUND,
          ]),
          PATCHOccupationGroup400ErrorSchema: APIError.Schemas.getPayload("PATCH", "OccupationGroup", 400, [
            OccupationGroup.OccupationGroup.PATCH.Errors.Response.Status400.ErrorCodes.INVALID_MODEL_ID,
            OccupationGroup.OccupationGroup.PATCH.Errors.Response.Status400.ErrorCodes
              .OCCUPATION_GROUP_COULD_NOT_VALIDATE,
            OccupationGroup.OccupationGroup.PATCH.Errors.Response.Status400.ErrorCodes.UNABLE_TO_ALTER_RELEASED_MODEL,
          ]),
          PUTOccupationGroup400ErrorSchema: APIError.Schemas.getPayload("PUT", "OccupationGroup", 400, [
            OccupationGroup.OccupationGroup.PUT.Errors.Response.Status400.ErrorCodes.INVALID_MODEL_ID,
            OccupationGroup.OccupationGroup.PUT.Errors.Response.Status400.ErrorCodes
              .OCCUPATION_GROUP_COULD_NOT_VALIDATE,
            OccupationGroup.OccupationGroup.PUT.Errors.Response.Status400.ErrorCodes.UNABLE_TO_ALTER_RELEASED_MODEL,
          ]),
          PUTOccupationGroupParent400ErrorSchema: APIError.Schemas.getPayload("PUT", "OccupationGroupParent", 400, [
            APIError.Constants.ErrorCodes.MALFORMED_BODY,
            APIError.Constants.ErrorCodes.INVALID_JSON_SCHEMA,
            OccupationGroup.OccupationGroup.Parent.PUT.Enums.Status400.ErrorCodes.INVALID_OCCUPATION_GROUP_ID,
            OccupationGroup.OccupationGroup.Parent.PUT.Enums.Status400.ErrorCodes.INVALID_PARENT_ID,
            OccupationGroup.OccupationGroup.Parent.PUT.Enums.Status400.ErrorCodes.INVALID_PARENT_TYPE,
            OccupationGroup.OccupationGroup.Parent.PUT.Enums.Status400.ErrorCodes.PARENT_CHILD_CODE_INCONSISTENT,
            OccupationGroup.OccupationGroup.Parent.PUT.Enums.Status400.ErrorCodes.MODEL_IS_RELEASED,
          ]),
          PUTOccupationGroupParent404ErrorSchema: APIError.Schemas.getPayload("PUT", "OccupationGroupParent", 404, [
            OccupationGroup.OccupationGroup.Parent.PUT.Enums.Status404.ErrorCodes.OCCUPATION_GROUP_NOT_FOUND,
            OccupationGroup.OccupationGroup.Parent.PUT.Enums.Status404.ErrorCodes.PARENT_NOT_FOUND,
            OccupationGroup.OccupationGroup.Parent.PUT.Enums.Status404.ErrorCodes.MODEL_NOT_FOUND,
          ]),
          PUTOccupationGroupParent413ErrorSchema: APIError.Schemas.getPayload("PUT", "OccupationGroupParent", 413, [
            APIError.Constants.ErrorCodes.TOO_LARGE_PAYLOAD,
          ]),
          PUTOccupationGroupParent415ErrorSchema: APIError.Schemas.getPayload("PUT", "OccupationGroupParent", 415, [
            APIError.Constants.ErrorCodes.UNSUPPORTED_MEDIA_TYPE,
          ]),
          PUTOccupationGroupParent500ErrorSchema: APIError.Schemas.getPayload("PUT", "OccupationGroupParent", 500, [
            OccupationGroup.OccupationGroup.Parent.PUT.Enums.Status500.ErrorCodes
              .DB_FAILED_TO_UPDATE_OCCUPATION_GROUP_PARENT,
          ]),
          // Occupation-specific error schemas
          POSTOccupation400ErrorSchema: APIError.Schemas.getPayload(
            "POST",
            "Occupation",
            400,
            Object.values(Occupation.POST.Errors.Status400.ErrorCodes)
          ),
          GETOccupation400ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "Occupation",
            400,
            Object.values(Occupation.GET.Errors.Status400.ErrorCodes)
          ),
          GETOccupation404ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "Occupation",
            404,
            Object.values(Occupation.GET.Errors.Status404.ErrorCodes)
          ),
          GETOccupations404ErrorSchema: APIError.Schemas.getPayload("GET", "Occupations", 404, [
            Occupation.GET.Errors.Status404.ErrorCodes.MODEL_NOT_FOUND,
          ]),
          GETOccupationParent404ErrorSchema: APIError.Schemas.getPayload("GET", "OccupationParent", 404, [
            ...(new Set([
              ...Object.values(Occupation.GET.Errors.Status404.ErrorCodes),
              ...Object.values(Occupation.Occupation.Parent.GET.Errors.Status404.ErrorCodes),
            ]) as unknown as string[]),
          ]),
          GETOccupationChildren404ErrorSchema: APIError.Schemas.getPayload("GET", "OccupationChildren", 404, [
            ...(new Set([
              ...Object.values(Occupation.GET.Errors.Status404.ErrorCodes),
              ...Object.values(Occupation.Occupation.Skills.GET.Errors.Status404.ErrorCodes),
            ]) as unknown as string[]),
          ]),
          GETOccupationSkills404ErrorSchema: APIError.Schemas.getPayload("GET", "OccupationSkills", 404, [
            ...(new Set([
              ...Object.values(Occupation.GET.Errors.Status404.ErrorCodes),
              ...Object.values(Occupation.Occupation.Skills.GET.Errors.Status404.ErrorCodes),
            ]) as unknown as string[]),
          ]),
          // PUT/PATCH Occupation-specific error schemas
          PUTOccupation400ErrorSchema: APIError.Schemas.getPayload(
            "PUT",
            "Occupation",
            400,
            Object.values(Occupation.Occupation.PUT.Errors.Status400.ErrorCodes)
          ),
          PUTOccupation404ErrorSchema: APIError.Schemas.getPayload(
            "PUT",
            "Occupation",
            404,
            Object.values(Occupation.Occupation.PUT.Errors.Status404.ErrorCodes)
          ),
          PATCHOccupation400ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "Occupation",
            400,
            Object.values(Occupation.Occupation.PATCH.Errors.Status400.ErrorCodes)
          ),
          PATCHOccupation404ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "Occupation",
            404,
            Object.values(Occupation.Occupation.PATCH.Errors.Status404.ErrorCodes)
          ),
          DELETEOccupation400ErrorSchema: APIError.Schemas.getPayload(
            "DELETE",
            "Occupation",
            400,
            Object.values(Occupation.Occupation.DELETE.Errors.Status400.ErrorCodes)
          ),
          DELETEOccupation404ErrorSchema: APIError.Schemas.getPayload(
            "DELETE",
            "Occupation",
            404,
            Object.values(Occupation.Occupation.DELETE.Errors.Status404.ErrorCodes)
          ),
          DELETEOccupation409ErrorSchema: APIError.Schemas.getPayload(
            "DELETE",
            "Occupation",
            409,
            Object.values(Occupation.Occupation.DELETE.Errors.Status409.ErrorCodes)
          ),
          GETSkillGroup400ErrorSchema: APIError.Schemas.getPayload("GET", "SkillGroup", 400, [
            ...(new Set([
              ...Object.values(SkillGroup.GET.Enums.Response.Status400.ErrorCodes),
              ...Object.values(SkillGroup.SkillGroup.GET.Enums.Response.Status400.ErrorCodes),
              ...Object.values(SkillGroup.SkillGroup.Parent.GET.Enums.Response.Status400.ErrorCodes),
              ...Object.values(SkillGroup.SkillGroup.Children.GET.Enums.Response.Status400.ErrorCodes),
            ]) as unknown as string[]),
          ]),
          GETSkillGroup404ErrorSchema: APIError.Schemas.getPayload("GET", "SkillGroup", 404, [
            ...(new Set([
              ...Object.values(SkillGroup.SkillGroup.GET.Enums.Response.Status404.ErrorCodes),
            ]) as unknown as string[]),
          ]),
          GETSkillGroups404ErrorSchema: APIError.Schemas.getPayload("GET", "SkillGroups", 404, [
            ...(new Set([
              ...Object.values(SkillGroup.GET.Enums.Response.Status404.ErrorCodes),
              ...Object.values(SkillGroup.SkillGroup.GET.Enums.Response.Status404.ErrorCodes),
              ...Object.values(SkillGroup.SkillGroup.Parent.GET.Enums.Response.Status404.ErrorCodes),
              ...Object.values(SkillGroup.SkillGroup.Children.GET.Enums.Response.Status404.ErrorCodes),
            ]) as unknown as string[]),
          ]),
          GETSkillGroupParents404ErrorSchema: APIError.Schemas.getPayload("GET", "SkillGroupParent", 404, [
            ...(new Set([
              ...Object.values(SkillGroup.SkillGroup.Parent.GET.Enums.Response.Status404.ErrorCodes),
            ]) as unknown as string[]),
          ]),
          GETSkillGroupChildren404ErrorSchema: APIError.Schemas.getPayload("GET", "SkillGroupChildren", 404, [
            ...(new Set([
              ...Object.values(SkillGroup.SkillGroup.Children.GET.Enums.Response.Status404.ErrorCodes),
            ]) as unknown as string[]),
          ]),
          POSTSkillGroup400ErrorSchema: APIError.Schemas.getPayload(
            "POST",
            "SkillGroup",
            400,
            Object.values(SkillGroup.POST.Enums.Response.Status400.ErrorCodes)
          ),
          PATCHSkillGroup400ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "SkillGroup",
            400,
            Object.values(SkillGroup.SkillGroup.PATCH.Errors.Response.Status400.ErrorCodes)
          ),
          PUTSkillGroup400ErrorSchema: APIError.Schemas.getPayload(
            "PUT",
            "SkillGroup",
            400,
            Object.values(SkillGroup.SkillGroup.PUT.Errors.Response.Status400.ErrorCodes)
          ),
          // Skill-specific error schemas
          POSTSkill400ErrorSchema: APIError.Schemas.getPayload(
            "POST",
            "Skill",
            400,
            Object.values(Skill.POST.Errors.Status400.ErrorCodes)
          ),
          GETSkill400ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "Skill",
            400,
            Object.values(Skill.GET.Errors.Status400.ErrorCodes)
          ),
          GETSkill404ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "Skill",
            404,
            Object.values(Skill.GET.Errors.Status404.ErrorCodes)
          ),
          GETSkills404ErrorSchema: APIError.Schemas.getPayload("GET", "Skills", 404, [
            Skill.GET.Errors.Status404.ErrorCodes.MODEL_NOT_FOUND,
          ]),
          // Skill relation error schemas
          GETSkillParents400ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "SkillParents",
            400,
            Object.values(Skill.GET.Errors.Status400.Parents.ErrorCodes)
          ),
          GETSkillParents404ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "SkillParents",
            404,
            Object.values(Skill.GET.Errors.Status404.Parents.ErrorCodes)
          ),
          GETSkillChildren400ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "SkillChildren",
            400,
            Object.values(Skill.GET.Errors.Status400.Children.ErrorCodes)
          ),
          GETSkillChildren404ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "SkillChildren",
            404,
            Object.values(Skill.GET.Errors.Status404.Children.ErrorCodes)
          ),
          GETSkillOccupations400ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "SkillOccupations",
            400,
            Object.values(Skill.GET.Errors.Status400.Occupations.ErrorCodes)
          ),
          GETSkillOccupations404ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "SkillOccupations",
            404,
            Object.values(Skill.GET.Errors.Status404.Occupations.ErrorCodes)
          ),
          GETSkillRelated400ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "SkillRelated",
            400,
            Object.values(Skill.GET.Errors.Status400.RelatedSkills.ErrorCodes)
          ),
          GETSkillRelated404ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "SkillRelated",
            404,
            Object.values(Skill.GET.Errors.Status404.RelatedSkills.ErrorCodes)
          ),
          // PATCH Skill relation error schemas
          PATCHSkillParents400ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "SkillParents",
            400,
            Object.values(Skill.Skill.Parents.PATCH.Errors.Status400.ErrorCodes)
          ),
          PATCHSkillParents404ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "SkillParents",
            404,
            Object.values(Skill.Skill.Parents.PATCH.Errors.Status404.ErrorCodes)
          ),
          PATCHSkillOccupations400ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "SkillOccupations",
            400,
            Object.values(Skill.Skill.Occupations.PATCH.Errors.Status400.ErrorCodes)
          ),
          PATCHSkillOccupations404ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "SkillOccupations",
            404,
            Object.values(Skill.Skill.Occupations.PATCH.Errors.Status404.ErrorCodes)
          ),
          PATCHSkillRelated400ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "SkillRelated",
            400,
            Object.values(Skill.Skill.RelatedSkills.PATCH.Errors.Status400.ErrorCodes)
          ),
          PATCHSkillRelated404ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "SkillRelated",
            404,
            Object.values(Skill.Skill.RelatedSkills.PATCH.Errors.Status404.ErrorCodes)
          ),
          // PUT/PATCH Skill-specific error schemas
          PUTSkill400ErrorSchema: APIError.Schemas.getPayload(
            "PUT",
            "Skill",
            400,
            Object.values(Skill.Skill.PUT.Errors.Status400.ErrorCodes)
          ),
          PUTSkill404ErrorSchema: APIError.Schemas.getPayload(
            "PUT",
            "Skill",
            404,
            Object.values(Skill.Skill.PUT.Errors.Status404.ErrorCodes)
          ),
          PATCHSkill400ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "Skill",
            400,
            Object.values(Skill.Skill.PATCH.Errors.Status400.ErrorCodes)
          ),
          PATCHSkill404ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "Skill",
            404,
            Object.values(Skill.Skill.PATCH.Errors.Status404.ErrorCodes)
          ),
          // EmbeddingProcess-specific error schemas
          POSTEmbeddingProcess400ErrorSchema: APIError.Schemas.getPayload(
            "POST",
            "EmbeddingProcess",
            400,
            Object.values(ModelInfo.ModelInfo.EmbeddingProcessStates.POST.Enums.Response.Status400.ErrorCodes)
          ),
          POSTEmbeddingProcess404ErrorSchema: APIError.Schemas.getPayload(
            "POST",
            "EmbeddingProcess",
            404,
            Object.values(ModelInfo.ModelInfo.EmbeddingProcessStates.POST.Enums.Response.Status404.ErrorCodes)
          ),
          POSTEmbeddingProcess409ErrorSchema: APIError.Schemas.getPayload(
            "POST",
            "EmbeddingProcess",
            409,
            Object.values(ModelInfo.ModelInfo.EmbeddingProcessStates.POST.Enums.Response.Status409.ErrorCodes)
          ),
          // Model get (GET) error schemas
          GETModel404ErrorSchema: APIError.Schemas.getPayload(
            "GET",
            "Model",
            404,
            Object.values(ModelInfo.ModelInfo.GET.Enums.Response.Status404.ErrorCodes)),
          // Model patch (PATCH) error schemas
          PATCHModel400ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "Model",
            400,
            Object.values(ModelInfo.ModelInfo.PATCH.Enums.Response.Status400.ErrorCodes)
          ),
          PATCHModel404ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "Model",
            404,
            Object.values(ModelInfo.ModelInfo.PATCH.Enums.Response.Status404.ErrorCodes)
          ),
          PATCHModel409ErrorSchema: APIError.Schemas.getPayload(
            "PATCH",
            "Model",
            409,
            Object.values(ModelInfo.ModelInfo.PATCH.Enums.Response.Status409.ErrorCodes)
          ),
          PUTModel400ErrorSchema: APIError.Schemas.getPayload(
            "PUT",
            "Model",
            400,
            [
              ...Object.values(ModelInfo.ModelInfo.PUT.Enums.Response.Status400.ErrorCodes),
              APIError.Constants.PUT.ErrorCodes.MALFORMED_BODY,
              APIError.Constants.PUT.ErrorCodes.INVALID_JSON_SCHEMA,
            ]
          ),
          PUTModel404ErrorSchema: APIError.Schemas.getPayload(
            "PUT",
            "Model",
            404,
            Object.values(ModelInfo.ModelInfo.PUT.Enums.Response.Status404.ErrorCodes)
          ),
          PUTModel409ErrorSchema: APIError.Schemas.getPayload(
            "PUT",
            "Model",
            409,
            Object.values(ModelInfo.ModelInfo.PUT.Enums.Response.Status409.ErrorCodes)
          ),
          PresignedSchema: Presigned.Schemas.GET.Response.Payload,
          ModelInfoResponseSchemaPOST: ModelInfo.Schemas.POST.Response.Payload,
          ModelInfoRequestSchemaPOST: ModelInfo.Schemas.POST.Request.Payload,
          ModelInfoResponseSchemaGET: ModelInfo.Schemas.GET.Response.Payload,
          ModelInfoResponseSchemaGETById:ModelInfo.ModelInfo.GET.Schemas.Response.Payload,
          ModelInfoReferenceSchema: ModelInfo.Schemas.Reference,
          EmbeddingsRequestSchemaPOST: ModelInfo.ModelInfo.EmbeddingProcessStates.POST.Schemas.Request.Payload,
          EmbeddingsResponseSchemaPOST: ModelInfo.ModelInfo.EmbeddingProcessStates.POST.Schemas.Response.Payload,
          ModelInfoRequestSchemaPATCH: ModelInfo.ModelInfo.PATCH.Schemas.Request.Payload,
          ModelInfoResponseSchemaPATCH: ModelInfo.ModelInfo.PATCH.Schemas.Response.Payload,
          ModelInfoRequestSchemaPUT: ModelInfo.ModelInfo.PUT.Schemas.Request.Payload,
          ModelInfoResponseSchemaPUT: ModelInfo.ModelInfo.PUT.Schemas.Response.Payload,
          LocaleSchema: Locale.Schemas.Payload,
          ImportSchema: Import.Schemas.POST.Request.Payload,
          ExportSchema: Export.Schemas.POST.Request.Payload,
          InfoSchema: Info.Schemas.GET.Response.Payload,
          AuthContextSchema: Auth.Schemas.Request.Context,
          OccupationGroupRequestSchemaPOST: OccupationGroup.POST.Schemas.Request.Payload,
          OccupationGroupResponseSchemaPOST: OccupationGroup.POST.Schemas.Response.Payload,
          OccupationGroupParentResponseSchemaGET: OccupationGroup.OccupationGroup.Parent.GET.Schemas.Response.Payload,
          OccupationGroupChildrenResponseSchemaGET:
            OccupationGroup.OccupationGroup.Children.GET.Schemas.Response.Children.Payload,
          OccupationGroupRequestParamSchemaGET: OccupationGroup.GET.Schemas.Request.Param.Payload,
          OccupationGroupRequestQueryParamSchemaGET: OccupationGroup.GET.Schemas.Request.Query.Payload,
          OccupationGroupResponseSchemaGET: OccupationGroup.GET.Schemas.Response.Payload,
          OccupationGroupRequestByIdParamSchemaGET: OccupationGroup.OccupationGroup.Schemas.Request.Param.Payload,
          OccupationGroupParentRequestSchemaPOST: OccupationGroup.OccupationGroup.Parent.POST.Schemas.Request.Payload,
          OccupationGroupParentRequestSchemaPUT: OccupationGroup.OccupationGroup.Parent.PUT.Schemas.Request.Payload,
          OccupationGroupParentResponseSchemaPUT: OccupationGroup.OccupationGroup.Parent.PUT.Schemas.Response.Payload,
          OccupationRequestSchemaPOST: Occupation.POST.Schemas.Request.Payload,
          OccupationGroupRequestSchemaPUT: OccupationGroup.OccupationGroup.PUT.Schemas.Request.Payload,
          OccupationGroupResponseSchemaPUT: OccupationGroup.OccupationGroup.PUT.Schemas.Response.Payload,
          OccupationGroupRequestSchemaPATCH: OccupationGroup.OccupationGroup.PATCH.Schemas.Request.Payload,
          OccupationGroupResponseSchemaPATCH: OccupationGroup.OccupationGroup.PATCH.Schemas.Response.Payload,
          OccupationResponseSchemaPOST: Occupation.POST.Schemas.Response.Payload,
          OccupationRequestParamSchemaGET: Occupation.GET.Schemas.Request.Param.Payload,
          OccupationRequestByIdParamSchemaGET: Occupation.Occupation.GET.Schemas.Request.Param.Payload,
          OccupationRequestQueryParamSchemaGET: Occupation.GET.Schemas.Request.Query.Payload,
          OccupationResponseSchemaGET: Occupation.GET.Schemas.Response.Payload,
          OccupationResponseSchemaGETParent: Occupation.Occupation.Parent.GET.Schemas.Response.Payload,
          OccupationParentRequestSchemaPOST: Occupation.Occupation.Parent.POST.Schemas.Request.Payload,
          OccupationParentResponseSchemaPOST: Occupation.Occupation.Parent.POST.Schemas.Response.Payload,
          OccupationParentRequestSchemaPATCH: Occupation.Occupation.Parent.PATCH.Schemas.Request.Payload,
          OccupationParentResponseSchemaPATCH: Occupation.Occupation.Parent.PATCH.Schemas.Response.Payload,
          OccupationResponseSchemaGETChildren: Occupation.Occupation.Children.GET.Schemas.Response.Payload,
          OccupationChildrenRequestQueryParamSchemaGET:
            Occupation.Occupation.Children.GET.Schemas.Request.Query.Payload,
          OccupationResponseSchemaGETSkills: Occupation.Occupation.Skills.GET.Schemas.Response.Payload,
          OccupationSkillsRequestSchemaPOST: Occupation.Occupation.Skills.POST.Schemas.Request.Payload,
          OccupationSkillsRequestSchemaPATCH: Occupation.Occupation.Skills.PATCH.Schemas.Request.Payload,
          OccupationSkillItemResponseSchemaPATCH: Occupation.Occupation.Skills.PATCH.Schemas.Response.Payload,
          OccupationSkillsRequestQueryParamSchemaGET: Occupation.Occupation.Skills.GET.Schemas.Request.Query.Payload,
          OccupationRequestSchemaPUT: Occupation.Occupation.PUT.Schemas.Request.Payload,
          OccupationResponseSchemaPUT: Occupation.Occupation.PUT.Schemas.Response.Payload,
          OccupationRequestSchemaPATCH: Occupation.Occupation.PATCH.Schemas.Request.Payload,
          OccupationResponseSchemaPATCH: Occupation.Occupation.PATCH.Schemas.Response.Payload,
          SkillGroupRequestSchemaPOST: SkillGroup.POST.Schemas.Request.Payload,
          SkillGroupResponseSchemaPOST: SkillGroup.POST.Schemas.Response.Payload,
          SkillGroupParentRequestSchemaPOST: SkillGroup.SkillGroup.Parent.POST.Schemas.Request.Payload,
          SkillGroupParentResponseSchemaPOST: SkillGroup.SkillGroup.Parent.POST.Schemas.Response.Payload,
          SkillGroupResponseSchemaGETById: SkillGroup.SkillGroup.GET.Schemas.Response.Payload,
          SkillGroupParentsResponseSchemaGET: SkillGroup.SkillGroup.Parent.GET.Schemas.Response.Parents.Payload,
          SkillGroupParentsRequestQueryParamSchemaGET: SkillGroup.SkillGroup.Parent.GET.Schemas.Request.Query.Payload,
          SkillGroupRequestSchemaPATCH: SkillGroup.SkillGroup.PATCH.Schemas.Request.Payload,
          SkillGroupResponseSchemaPATCH: SkillGroup.SkillGroup.PATCH.Schemas.Response.Payload,
          SkillGroupRequestSchemaPUT: SkillGroup.SkillGroup.PUT.Schemas.Request.Payload,
          SkillGroupResponseSchemaPUT: SkillGroup.SkillGroup.PUT.Schemas.Response.Payload,
          SkillGroupChildrenResponseSchemaGET: SkillGroup.SkillGroup.Children.GET.Schemas.Response.Children.Payload,
          SkillGroupChildrenRequestQueryParamSchemaGET:
            SkillGroup.SkillGroup.Children.GET.Schemas.Request.Query.Payload,
          SkillGroupRequestParamSchemaGET: SkillGroup.SkillGroup.Schemas.Request.Param.Payload,
          SkillGroupRequestQueryParamSchemaGET: SkillGroup.GET.Schemas.Request.Query.Payload,
          SkillGroupResponseSchemaGET: SkillGroup.GET.Schemas.Response.Payload,
          SkillGroupRequestByIdParamSchemaGET: SkillGroup.SkillGroup.Schemas.Request.Param.Payload,
          SkillRequestSchemaPOST: Skill.POST.Schemas.Request.Payload,
          SkillRequestSchemaPUT: Skill.Skill.PUT.Schemas.Request.Payload,
          SkillRequestSchemaPATCH: Skill.Skill.PATCH.Schemas.Request.Payload,
          SkillRequestParamSchemaPOST: Skill.POST.Schemas.Request.Param.Payload,
          SkillResponseSchemaPOST: Skill.POST.Schemas.Response.Payload,
          SkillResponseSchemaPUT: Skill.Skill.PUT.Schemas.Response.Payload,
          SkillResponseSchemaPATCH: Skill.Skill.PATCH.Schemas.Response.Payload,
          SkillResponseSchemaGETById: Skill.Skill.GET.Schemas.Response.Payload,
          SkillRequestParamSchemaGET: Skill.GET.Schemas.Request.Param.Payload,
          SkillRequestQueryParamSchemaGET: Skill.GET.Schemas.Request.Query.Payload,
          SkillResponseSchemaGET: Skill.GET.Schemas.Response.Payload,
          SkillRequestByIdParamSchemaGET: Skill.Skill.GET.Schemas.Request.Param.Payload,
          SkillParentsResponseSchemaGET: Skill.Skill.Parents.GET.Schemas.Response.Payload,
          SkillParentsRequestSchemaPOST: Skill.Skill.Parents.POST.Schemas.Request.Payload,
          SkillParentsResponseSchemaPOST: Skill.Skill.Parents.POST.Schemas.Response.Payload,
          SkillParentsRequestSchemaPATCH: Skill.Skill.Parents.PATCH.Schemas.Request.Payload,
          SkillParentsResponseSchemaPATCH: Skill.Skill.Parents.PATCH.Schemas.Response.Payload,
          SkillParentsRequestQueryParamSchemaGET: Skill.Skill.Parents.GET.Schemas.Request.Query.Payload,
          SkillChildrenResponseSchemaGET: Skill.Skill.Children.GET.Schemas.Response.Payload,
          SkillChildrenRequestQueryParamSchemaGET: Skill.Skill.Children.GET.Schemas.Request.Query.Payload,
          SkillOccupationsResponseSchemaGET: Skill.Skill.Occupations.GET.Schemas.Response.Payload,
          SkillOccupationsResponseSchemaPOST: Skill.Skill.Occupations.POST.Schemas.Response.Payload,
          SkillOccupationsRequestSchemaPOST: Skill.Skill.Occupations.POST.Schemas.Request.Payload,
          SkillOccupationsRequestSchemaPATCH: Skill.Skill.Occupations.PATCH.Schemas.Request.Payload,
          SkillOccupationsResponseSchemaPATCH: Skill.Skill.Occupations.PATCH.Schemas.Response.Payload,
          SkillOccupationsRequestQueryParamSchemaGET: Skill.Skill.Occupations.GET.Schemas.Request.Query.Payload,
          SkillRelatedResponseSchemaGET: Skill.Skill.RelatedSkills.GET.Schemas.Response.Payload,
          SkillRelatedRequestSchemaPOST: Skill.Skill.RelatedSkills.POST.Schemas.Request.Payload,
          SkillRelatedResponseSchemaPOST: Skill.Skill.RelatedSkills.POST.Schemas.Response.Payload,
          SkillRelatedRequestSchemaPATCH: Skill.Skill.RelatedSkills.PATCH.Schemas.Request.Payload,
          SkillRelatedResponseSchemaPATCH: Skill.Skill.RelatedSkills.PATCH.Schemas.Response.Payload,
          SkillRelatedRequestQueryParamSchemaGET: Skill.Skill.RelatedSkills.GET.Schemas.Request.Query.Payload,
          OccupationGroupResponseSchemaGETHistory: OccupationGroup.OccupationGroup.History.GET.Schemas.Response.Payload,
          OccupationResponseSchemaGETHistory: Occupation.Occupation.History.GET.Schemas.Response.Payload,
          SkillGroupResponseSchemaGETHistory: SkillGroup.SkillGroup.History.GET.Schemas.Response.Payload,
          SkillResponseSchemaGETHistory: Skill.Skill.History.GET.Schemas.Response.Payload,
        },
        securitySchemes: {
          jwt_auth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
            description:
              "OAuth2.0 JWT Based authentication. " +
              "We support two kinds. Human in the loop and Machine to Machine tokens",
          },
          api_key: {
            type: "apiKey",
            in: "header",
            name: "X-API-Key",
            description: "AWS API Akey. Contact administrators in order to get an API key.",
          },
        },
      },
      servers: [
        {
          url: "/api/app",
          description: "Internal Tools",
        },
        {
          url: "/api/partner",
          description: "Partner Integration",
        },
      ],
      security: [
        {
          api_key: [],
        },
        {
          jwt_auth: [],
        },
      ],
    }, //format: '.yml',

    apis: apiPaths, // files containing annotations as above
  };
  return swaggerJsdoc(options);
}
